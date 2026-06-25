/**
 * File: authUtils.ts
 * Path: src/features/auth/utils
 */

// src/features/auth/utils/authUtils.ts

/**
 * Helper functions for authentication related operations
 */

/**
 * Determines if a user can proceed with navigation based on email verification
 * 
 * @param user The authenticated user or null
 * @returns Boolean indicating if the user can proceed (verified or no user)
 */
export const canUserProceed = (user: any | null): boolean => {
    // If no user, or user is verified, allow proceeding
    return !user || (user && user.emailVerified);
  };
  
  /**
   * Gets appropriate navigation path after successful authentication
   * 
   * @param locationState The location state from useLocation
   * @param defaultPath Default path to navigate to
   * @returns The path to navigate to
   */
  export const getNavigationPath = (locationState: any, defaultPath: string = '/home'): string => {
    // Check for from path in location state
    if (locationState && locationState.from && locationState.from.pathname) {
      return locationState.from.pathname;
    }
    
    // Check for returnTo in location state
    if (locationState && locationState.returnTo) {
      return locationState.returnTo;
    }
    
    // Default path
    return defaultPath;
  };
  
  /**
   * Formats an error message from Firebase errors
   * 
   * @param error The error object
   * @returns Formatted error message
   */
  export const formatAuthError = (error: any): string => {
    if (error && error.code) {
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          return 'Invalid email or password. Please double-check your credentials or use the "Forgot Password" option to reset your password.';
        case 'auth/email-already-in-use':
          return 'This email is already in use. Please try a different email or log in.';
        case 'auth/weak-password':
          return 'Password is too weak. Please use a stronger password.';
        case 'auth/too-many-requests':
          return 'Too many failed attempts. Please try again later or reset your password.';
        case 'auth/invalid-email':
          return 'The email address is not valid.';
        default:
          return `Authentication error: ${error.message}`;
      }
    }
    
    return error instanceof Error 
      ? error.message 
      : 'An unknown error occurred';
  };