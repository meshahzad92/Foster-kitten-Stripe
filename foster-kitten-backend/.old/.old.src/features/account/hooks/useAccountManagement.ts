/**
 * File: useAccountManagement.ts
 * Path: src/features/account/hooks
 */

// src/features/account/hooks/useAccountManagement.ts
import { useState } from 'react';
import { 
  EmailAuthProvider, 
  reauthenticateWithCredential, 
  updatePassword 
} from 'firebase/auth';
import { httpsCallable, HttpsCallable } from 'firebase/functions';
import { useAuth } from '@/features/auth/context/AuthContext';
import { auth, functions } from '@/config/firebase';
import type { ExtendedUser } from '@/features/auth/types';

export interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface EmailChangeData {
  currentPassword: string;
  newEmail: string;
  confirmEmail: string;
}

// Define a type for callable errors to help TypeScript with error handling
interface FirebaseFunctionError {
  code?: string;
  message?: string;
}

export function useAccountManagement(
  user: ExtendedUser | null, 
  onDeleteComplete?: () => void
) {
  // Password change state
  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  
  // Email change state
  const [emailData, setEmailData] = useState<EmailChangeData>({
    currentPassword: '',
    newEmail: '',
    confirmEmail: ''
  });
  const [emailError, setEmailError] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');
  
  // Account deletion state
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { updateEmail } = useAuth();

  // Handle password change
  const handlePasswordChange = async (data: PasswordData) => {
    if (!user || !user.email) {
      setPasswordError('You must be logged in to change your password');
      return;
    }

    if (data.newPassword !== data.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    try {
      setPasswordError('');
      setPasswordSuccess('');

      // Create credential with current password
      const credential = EmailAuthProvider.credential(
        user.email,
        data.currentPassword
      );

      // Re-authenticate
      await reauthenticateWithCredential(auth.currentUser!, credential);

      // Update password
      await updatePassword(auth.currentUser!, data.newPassword);

      // Success
      setPasswordSuccess('Password updated successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      // Handle specific errors
      if ((error as any).code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect');
      } else {
        setPasswordError(`Failed to update password: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  // Handle email change
  const handleEmailChange = async (data: EmailChangeData) => {
    if (!user) {
      setEmailError('You must be logged in to change your email');
      return;
    }

    if (data.newEmail !== data.confirmEmail) {
      setEmailError('Email addresses do not match');
      return;
    }

    try {
      setEmailError('');
      setEmailSuccess('');

      // Use the updateEmail function from AuthContext
      await updateEmail(data.currentPassword, data.newEmail);

      // Success
      setEmailSuccess('Email updated successfully. Please check your new email address for a verification link.');
      setEmailData({
        currentPassword: '',
        newEmail: '',
        confirmEmail: ''
      });
    } catch (error) {
      // Handle specific errors
      if ((error as any).code === 'auth/wrong-password') {
        setEmailError('Current password is incorrect');
      } else if ((error as any).code === 'auth/email-already-in-use') {
        setEmailError('This email is already in use by another account');
      } else if ((error as any).code === 'auth/invalid-email') {
        setEmailError('The email address is not valid');
      } else if ((error as any).code === 'auth/requires-recent-login') {
        setEmailError('This operation requires recent authentication. Please log out and log back in before retrying.');
      } else {
        setEmailError(`Failed to update email: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  // Handle account deletion - updated with token refresh and improved error handling
  const handleDeleteAccount = async () => {
    if (!user || !user.email) {
      setDeleteError('You must be logged in to delete your account');
      return;
    }

    try {
      setDeleteError('');
      setIsDeleting(true);

      // 1. Re-authenticate user with the provided password
      const credential = EmailAuthProvider.credential(
        user.email,
        deletePassword
      );

      await reauthenticateWithCredential(auth.currentUser!, credential);
      
      // 2. Force refresh the auth token to ensure it's not expired
      const freshToken = await auth.currentUser!.getIdToken(true);
      console.log('Auth token refreshed successfully, length:', freshToken.length);
      
      // 3. Call the serverless function to handle full deletion process
      // Add runtime config with custom timeout
      const deleteUserAccountFn = httpsCallable(
        functions, 
        'deleteUserAccount',
        { timeout: 60000 } // 60 second timeout
      );
      
      // 4. Add timeout and retry logic for more resilience
      let attempts = 0;
      const maxAttempts = 3;
      let success = false;
      
      while (attempts < maxAttempts && !success) {
        try {
          attempts++;
          console.log(`Attempting to delete account (attempt ${attempts}/${maxAttempts})...`);
          
          // Create a fallback mechanism - try both callable and HTTP approach
          try {
            // First try the callable version
            console.log('Attempting account deletion via callable function');
            await deleteUserAccountFn();
          } catch (error) {
            // Cast the error to a more specific type to help TypeScript
            const callableError = error as HttpsCallable & FirebaseFunctionError;
            console.error('Callable function failed:', callableError);
            
            // If callable fails with unauthorized, try HTTP version as fallback
            if (callableError.code === 'functions/unauthenticated' || 
                callableError.code === 'functions/permission-denied' ||
                callableError.message?.includes('401')) {
              
              console.log('Trying HTTP fallback for account deletion');
              
              // Get a fresh token again
              const httpToken = await auth.currentUser!.getIdToken(true);
              
              // Use fetch API to call the HTTP function directly
              const response = await fetch(
                `https://us-central1-foster-kitten-tracker.cloudfunctions.net/deleteUserAccountHttp`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${httpToken}`
                  }
                }
              );
              
              if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP function failed: ${response.status} - ${errorText}`);
              }
              
              const result = await response.json();
              console.log('HTTP function succeeded:', result);
            } else {
              // If it's not an auth error, rethrow
              throw callableError;
            }
          }
          success = true;
          
          console.log('Account deletion completed successfully');
        } catch (error) {
          console.error(`Attempt ${attempts} failed:`, error);
          
          if (attempts < maxAttempts) {
            // Wait before retrying (exponential backoff)
            const delay = Math.pow(2, attempts) * 1000;
            console.log(`Retrying in ${delay/1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            
            // Refresh token again before retry
            await auth.currentUser!.getIdToken(true);
          } else {
            throw error; // Re-throw if all attempts failed
          }
        }
      }
      
      // 5. Run callback if provided
      if (onDeleteComplete) {
        onDeleteComplete();
      }
    } catch (error) {
      // Handle specific errors
      if ((error as any).code === 'auth/wrong-password') {
        setDeleteError('Password is incorrect');
      } else if ((error as any).code === 'auth/requires-recent-login') {
        setDeleteError('For security reasons, please log out and log back in before trying again.');
      } else if ((error as any).code === 'functions/unauthenticated' || 
                (error as any).code === 'functions/permission-denied') {
        setDeleteError('Authentication error. Please try logging out and back in.');
      } else {
        setDeleteError(`Failed to delete account: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      setIsDeleting(false);
    }
  };

  return {
    // Password change
    passwordData,
    setPasswordData,
    passwordError,
    passwordSuccess,
    handlePasswordChange,
    
    // Email change
    emailData,
    setEmailData,
    emailError,
    emailSuccess,
    handleEmailChange,
    
    // Account deletion
    deletePassword,
    setDeletePassword,
    deleteError,
    isDeleting,
    handleDeleteAccount
  };
}