/**
 * File: AuthContext.tsx
 * Path: src/features/auth/context
 */

// src/features/auth/context/AuthContext.tsx

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateEmail as firebaseUpdateEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { AuthContextType, AuthProps, ExtendedUser, UserData } from '../types';

// Create the auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create a hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: AuthProps) {
  const [currentUser, setCurrentUser] = useState<ExtendedUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize Firebase auth listener
    const unsubscribe = onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
      if (user) {
        try {
          // Create a user document if it doesn't exist yet
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);

          if (!userDoc.exists()) {
            // If the user document doesn't exist, create it
            await setDoc(userDocRef, {
              email: user.email,
              role: 'user',
              createdAt: new Date().toISOString()
            });
          }

          const userData = userDoc.exists()
            ? userDoc.data() as UserData
            : { email: user.email, role: 'user', createdAt: new Date().toISOString() };

          const extendedUser: ExtendedUser = {
            ...user,
            ...(userData || {}),
            toJSON: () => ({
              uid: user.uid,
              email: user.email,
              emailVerified: user.emailVerified,
              displayName: user.displayName,
              isAnonymous: user.isAnonymous,
              providerData: user.providerData,
              stsTokenManager: {
                refreshToken: (user as any).stsTokenManager.refreshToken,
                accessToken: (user as any).stsTokenManager.accessToken,
                expirationTime: (user as any).stsTokenManager.expirationTime,
              },
              createdAt: userData?.createdAt || user.metadata.creationTime || '',
              lastLoginAt: user.metadata.lastSignInTime || '',
              apiKey: (user as any).apiKey || '',
              appName: (user as any).appName || '',
              role: userData?.role || 'user',
              subscription: userData?.subscription || null,
              stripeCustomerId: userData?.stripeCustomerId || null
            })
          };

          setCurrentUser(extendedUser);
        } catch (error) {
          console.error("Error loading user data:", error);
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email: string, password: string) => {
    // Create the user with Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    // Send email verification
    try {
      await sendEmailVerification(userCredential.user);
    } catch (error) {
      console.error('Error sending email verification:', error);
    }

    // Create user document in Firestore
    const userDocRef = doc(db, 'users', userCredential.user.uid);
    try {
      await setDoc(userDocRef, {
        email,
        role: 'user',
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error creating user document:', error);
    }

    await signOut(auth); // Log out the user immediately after signup
    return userCredential.user;
  };

  const login = async (email: string, password: string) => {
    // Sign in with Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Check if the email is verified
    if(!userCredential.user.emailVerified){
      await signOut(auth);
      throw new Error('Email not verified');
    }

    // If the user is logged in, reload the user to get the latest data
    if (userCredential.user) {
      await userCredential.user.reload();
    }

    return userCredential.user;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return true;
    }
    return false;
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
    return true;
  };

  const updateEmail = async (currentPassword: string, newEmail: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No authenticated user');
    }

    try {
      // Step 1: Re-authenticate the user
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Step 2: Update email in Firebase Auth
      await firebaseUpdateEmail(auth.currentUser, newEmail);

      // Step 3: Update email in Firestore
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userDocRef, { email: newEmail });

      // Step 4: Send verification email for new address
      await sendEmailVerification(auth.currentUser);

      return true;
    } catch (error) {
      console.error('Error updating email:', error);
      throw error;
    }
  };

  const value = useMemo(() => ({
    currentUser,
    signup,
    login,
    logout,
    sendVerificationEmail,
    resetPassword,
    updateEmail,
    loading
  }), [currentUser, loading]);

  return (
    <AuthContext.Provider value={value}>
      {!loading ? children : (
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin h-8 w-8 border-4 border-pink-500 border-t-transparent rounded-full mb-2"></div>
            <div className="text-lg text-gray-600">Loading...</div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}