/**
 * File: Login.tsx
 * Path: src/features/auth/components
 */

// src/features/auth/components/Login.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { AuthMode } from '../types';
import { FirebaseError } from 'firebase/app';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';

interface LoginProps {
  onSwitchToSignup: () => void;
  setCurrentTab?: (tab: AuthMode) => void;
  onLoginSuccess?: () => void;
}

const Login: React.FC<LoginProps> = ({ onSwitchToSignup, setCurrentTab, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(''); 
  const [verificationSent, setVerificationSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginProcessed, setLoginProcessed] = useState(false);
  const [processingAuth, setProcessingAuth] = useState(false);
  const { login, currentUser, sendVerificationEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Add a timer reference to escape from loading state if stuck
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Set up emergency timeout - if login gets stuck for more than 10 seconds
  useEffect(() => {
    if (isLoading || processingAuth) {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Set new timeout to escape loading state after 10 seconds
      timeoutRef.current = setTimeout(() => {
        console.log("Login: Emergency timeout triggered - login process taking too long");
        setIsLoading(false);
        setProcessingAuth(false);
        setError("Login process timed out. Please try again or use the Force Logout button if you're already logged in.");
      }, 10000);
    } else {
      // Clear timeout when not loading
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
    
    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isLoading, processingAuth]);

  // Check for authenticated user and handle navigation
  useEffect(() => {
    if (!currentUser) {
      // Reset processed state when user logs out
      setLoginProcessed(false);
      setProcessingAuth(false);
      return;
    }
    
    // Skip if we've already processed this login or if we're not in a processing state
    if (loginProcessed || !processingAuth) {
      return;
    }

    const handleAuth = async () => {
      try {
        console.log("Login: User authenticated, checking verification status");
        
        // Force a token refresh to get the latest verification status
        try {
          // First reload the user object to get fresh data from the server
          await auth.currentUser?.reload();
          console.log("Login: User object reloaded from server");
          
          // This forces a refresh of the token
          await auth.currentUser?.getIdToken(true);
          
          // Re-fetch the user object after refresh operations
          const user = auth.currentUser;
          console.log("Login: User status after refresh - Email verified:", user?.emailVerified);
          
          // Check if email is verified before proceeding
          if (user && !user.emailVerified) {
            console.log("Login: Email not verified after refresh");
            setError('Please verify your email before proceeding. Check your inbox for a verification link, then log in again.');
            setIsLoading(false);
            setProcessingAuth(false);
            return;
          } else {
            console.log("Login: Email is verified, proceeding with login flow");
          }
        } catch (refreshError) {
          console.error("Login: Error refreshing user data:", refreshError);
          // Continue with verification check even if refresh fails
        }
        
        // Double-check verification status
        if (!currentUser.emailVerified) {
          console.log("Login: Email not verified after all refresh attempts");
          setError('Please verify your email before proceeding. Check your inbox for a verification link, then log in again.');
          setIsLoading(false);
          setProcessingAuth(false);
          return;
        }
        
        console.log("Login: User verified, proceeding with checks");
        
        // Call onLoginSuccess if provided
        if (onLoginSuccess) {
          console.log("Login: Calling onLoginSuccess callback");
          setLoginProcessed(true);
          onLoginSuccess();
          return;
        }
        
        // Special case for admin account
        if (currentUser.email === 'danielodysseuswenger@gmail.com') {
          console.log("Login: Direct admin email match, navigating to dashboard");
          setLoginProcessed(true);
          navigate(location.state?.returnTo || '/home', { replace: true });
          return;
        }
        
        // Direct check in Firestore for admin status
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log("Login: User data retrieved:", userData);
            
            // Check for admin status first
            const isAdmin = userData.isAdmin === true || 
                           userData.role === 'admin' || 
                           currentUser.email === 'danielodysseuswenger@gmail.com';
                           
            if (isAdmin) {
              console.log("Login: User is admin, navigating to dashboard");
              setLoginProcessed(true); // Mark as processed
              navigate(location.state?.returnTo || '/home', { replace: true });
              return;
            }
            
            // Check for active subscription
            const hasSubscription = userData.subscription && userData.subscription.status === 'active';
            
            if (hasSubscription) {
              console.log("Login: User has active subscription, navigating to dashboard");
              setLoginProcessed(true); // Mark as processed
              navigate(location.state?.returnTo || '/home', { replace: true });
              return;
            }
          }
          
          // If we get here, user needs a subscription
          console.log("Login: User needs subscription, navigating to subscription page");
          setLoginProcessed(true); // Mark as processed
          navigate('/subscription', {
            state: { returnTo: location.state?.returnTo || '/home' },
            replace: true
          });
          
        } catch (firestoreError) {
          console.error("Login: Error checking user status:", firestoreError);
          setError(`Error checking user status: ${firestoreError instanceof Error ? firestoreError.message : 'Unknown error'}`);
          setIsLoading(false);
          setProcessingAuth(false);
        }
      } catch (error) {
        console.error("Login: Error during auth processing:", error);
        setError(`Error processing login: ${error instanceof Error ? error.message : 'Unknown error'}`);
        setIsLoading(false);
        setProcessingAuth(false);
      }
    };
    
    // Small delay to ensure Firebase auth state is stable
    setTimeout(handleAuth, 500);
  }, [currentUser, loginProcessed, processingAuth, navigate, location, onLoginSuccess]);

  const handleResendVerification = async () => {
    try {
      setIsLoading(true);
      const sent = await sendVerificationEmail();
      if (sent) {
        setVerificationSent(true);
        setError('');
        setSuccess('Verification email sent! Please check your inbox, click the verification link, then return here to log in.');
      }
    } catch (err) {
      setError('Failed to send verification email. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      setVerificationSent(false);
      setIsLoading(true);
      setLoginProcessed(false);
      setProcessingAuth(false);
      
      // Attempt login
      console.log("Login: Attempting login with email", email);
      await login(email, password);
      console.log("Login: Login successful, checking verification status");
      
      // Enhanced token refresh sequence
      if (auth.currentUser) {
        try {
          // Step 1: First reload the user object completely
          console.log("Login: Reloading user data from Firebase servers");
          await auth.currentUser.reload();
          
          // Step 2: Force a new ID token with updated claims
          console.log("Login: Forcing new ID token generation");
          await auth.currentUser.getIdToken(true);
          
          // Step 3: Get the result with fresh claims
          const idTokenResult = await auth.currentUser.getIdTokenResult(true);
          console.log("Login: New token generated with email verified:", 
            auth.currentUser.emailVerified,
            "Token issue time:", new Date(idTokenResult.issuedAtTime).toISOString());
          
          // Check verification status again with refreshed user
          if (!auth.currentUser.emailVerified) {
            console.log("Login: Email not verified after token refresh");
            setError('Please verify your email before logging in. Check your inbox for a verification link, then try again.');
            setIsLoading(false);
            return;
          } else {
            console.log("Login: Email verified after token refresh");
          }
        } catch (refreshError) {
          console.error("Login: Error during token refresh sequence:", refreshError);
          // Continue even if refresh fails
        }
        
        // Optional - Add a delay to ensure Firebase has synchronized internally
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // One more verification check before proceeding
        if (auth.currentUser && !auth.currentUser.emailVerified) {
          console.log("Login: Final check - email still not verified");
          setError('Email verification status is inconsistent. Please try logging out and back in, or check your email for verification link.');
          setIsLoading(false);
          return;
        }
      }
      
      // If we get here, user is verified or doesn't need verification
      console.log("Login: User verified or verification not required");
      setProcessingAuth(true);
      
    } catch (error) {
      console.error("Login: Error during login:", error);
      
      if (error instanceof FirebaseError) {
        // Handle specific Firebase errors
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          setError('Invalid email or password. Please double-check your credentials or use the "Forgot Password" option to reset your password.');
        } else if (error.code === 'auth/too-many-requests') {
          setError('Too many failed login attempts. Please try again later or reset your password.');
        } else {
          setError(`Failed to sign in: ${error.message}`);
        }
      } else {
        setError(`Failed to sign in: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      setIsLoading(false);
    }
  };

  // Force navigate if we detect we're already logged in but somehow still on the login page
  useEffect(() => {
    if (currentUser && currentUser.emailVerified && !isLoading && !processingAuth) {
      const checkIfStuck = async () => {
        try {
          console.log("Login: Detected logged in state but still on login page, checking if we should redirect");
          
          // If we have an onLoginSuccess callback, use that instead of navigation
          if (onLoginSuccess) {
            console.log("Login: Using onLoginSuccess callback for stuck detection");
            onLoginSuccess();
            return;
          }
          
          // Check admin status directly
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            
            const isAdmin = userData.isAdmin === true || 
                            userData.role === 'admin' || 
                            currentUser.email === 'danielodysseuswenger@gmail.com';
                           
            if (isAdmin) {
              console.log("Login: Detected admin user, forcing navigation to dashboard");
              navigate(location.state?.returnTo || '/home', { replace: true });
              return;
            }
            
            const hasSubscription = userData.subscription && userData.subscription.status === 'active';
            
            if (hasSubscription) {
              console.log("Login: Detected user with subscription, forcing navigation to dashboard");
              navigate(location.state?.returnTo || '/home', { replace: true });
              return;
            }
          }
          
          // If no admin or subscription, go to subscription page
          console.log("Login: Detected user without subscription, forcing navigation to subscription page");
          navigate('/subscription', {
            state: { returnTo: location.state?.returnTo || '/home' },
            replace: true
          });
        } catch (error) {
          console.error("Login: Error in stuck detection check:", error);
        }
      };
      
      // Only run this check if we appear to be in a stuck state
      if (window.location.pathname.includes('/auth')) {
        checkIfStuck();
      }
    }
  }, [currentUser, isLoading, processingAuth, navigate, location, onLoginSuccess]);

  return (
    <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
      <h2 className="text-2xl font-bold mb-6">Login to Foster Kitten</h2>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 mb-4">
          <p>{error}</p>
          {currentUser && !currentUser.emailVerified && (
            <button
              onClick={handleResendVerification}
              disabled={verificationSent || isLoading}
              className="mt-2 text-pink-600 hover:text-pink-800 font-medium"
            >
              {verificationSent ? 'Verification email sent!' : 'Resend verification email'}
            </button>
          )}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 mb-4">
          <p>{success}</p>
        </div>
      )}
      
      {verificationSent && !error && !success && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 mb-4">
          <p>Verification email sent! Please check your inbox.</p>
          <p className="mt-2">After clicking the verification link in your email, return here to log in.</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-gray-700 text-sm font-bold">
              Password
            </label>
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-sm text-pink-500 hover:text-pink-600"
            >
              Forgot Password?
            </button>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || processingAuth}
          className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded w-full disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading || processingAuth ? (
            <>
              <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{processingAuth ? 'Processing login...' : 'Logging in...'}</span>
            </>
          ) : (
            'Log In'
          )}
        </button>
      </form>
      {/* 
      Sign up option removed - to restore sign-up functionality:
      1. Uncomment this div with the button 
      2. Make sure sign-up tab is also restored in AuthTabs.tsx
      <div className="mt-4 text-center">
        <button 
          type="button"
          onClick={() => setCurrentTab && setCurrentTab('signup')}
          className="text-pink-500 hover:text-pink-600 cursor-pointer"
        >
          Need an account? Sign Up
        </button>
      </div>
      */}
      <div className="mt-4 text-center">
        <p className="text-gray-600 text-sm">
          Contact <a href="mailto:hello@fosterkitten.app" className="text-pink-500 hover:text-pink-600">hello@fosterkitten.app</a> for access.
        </p>
      </div>
      
      {/* Emergency escape hatch for stuck logins */}
      {(isLoading || processingAuth) && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-100 rounded text-sm">
          <p className="text-yellow-800">If the login process seems stuck, you can:</p>
          <div className="flex justify-center mt-2">
            <button
              onClick={() => {
                setIsLoading(false);
                setProcessingAuth(false);
                if (timeoutRef.current) {
                  clearTimeout(timeoutRef.current);
                }
              }}
              className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 text-xs py-1 px-2 rounded mr-2"
            >
              Cancel Login
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 text-xs py-1 px-2 rounded"
            >
              Reload Page
            </button>
          </div>
        </div>
      )}
      
      {/* Add Debug button in development */}
      {process.env.NODE_ENV === 'development' && currentUser && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded text-sm">
          <p className="text-blue-800">Debug Info:</p>
          <p className="text-blue-700 text-xs mt-1">Email: {currentUser.email}</p>
          <p className="text-blue-700 text-xs">Verified: {currentUser.emailVerified ? 'Yes' : 'No'}</p>
          <button
            onClick={async () => {
              try {
                await auth.currentUser?.reload();
                console.log("User reloaded:", auth.currentUser?.emailVerified);
                setError(''); // Clear errors after reload
                setProcessingAuth(true); // Try processing again
              } catch (e) {
                console.error("Error reloading user:", e);
              }
            }}
            className="mt-2 text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 py-1 px-2 rounded"
          >
            Force Reload User
          </button>
        </div>
      )}
    </div>
  );
};

export default Login;