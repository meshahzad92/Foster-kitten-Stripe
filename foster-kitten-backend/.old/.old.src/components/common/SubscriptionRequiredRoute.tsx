/**
 * File: SubscriptionRequiredRoute.tsx
 * Path: src/components/common
 */

// src/components/common/SubscriptionRequiredRoute.tsx

import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import useSubscription from '@/features/subscriptions/hooks/useSubscription';
import useSubscriptionStatus from '@/features/subscriptions/hooks/useSubscriptionStatus';
import { ROUTES } from '@/constants/routes';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { Loader2 } from 'lucide-react';

interface SubscriptionRequiredRouteProps {
  children: React.ReactElement;
}

export const SubscriptionRequiredRoute: React.FC<SubscriptionRequiredRouteProps> = ({ children }) => {
  const { currentUser, loading: authLoading } = useAuth();
  
  // Use both the legacy hook and the new API-based hook during transition
  const { 
    isSubscribed, 
    loading: subscriptionLoading, 
    isAdmin: firestoreIsAdmin 
  } = useSubscription();
  
  const {
    isActive: apiIsActive,
    isAdmin: apiIsAdmin,
    loading: apiLoading,
    error: apiError
  } = useSubscriptionStatus();
  
  const [directAdminCheck, setDirectAdminCheck] = useState<boolean>(false);
  const [directSubscriptionCheck, setDirectSubscriptionCheck] = useState<boolean>(false);
  const [adminChecked, setAdminChecked] = useState<boolean>(false);
  const [directCheckDone, setDirectCheckDone] = useState<boolean>(false);
  const [emailVerified, setEmailVerified] = useState<boolean | null>(null);
  const location = useLocation();
  
  // Determine if we're in development or production mode
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  console.log('SubscriptionRequiredRoute: Environment:', isDevelopment ? 'Development' : 'Production');
  
  // First check if email is verified (with fresh data from Firebase)
  useEffect(() => {
    const checkEmailVerification = async () => {
      if (!currentUser) {
        setEmailVerified(null);
        return;
      }
      
      try {
        // Force a reload of the user data to get the latest verification status
        if (auth.currentUser) {
          console.log('SubscriptionRequiredRoute: Reloading user to check latest email verification status');
          await auth.currentUser.reload();
          setEmailVerified(auth.currentUser.emailVerified);
          console.log('SubscriptionRequiredRoute: Email verified status after reload:', auth.currentUser.emailVerified);
        } else {
          setEmailVerified(currentUser.emailVerified);
        }
      } catch (error) {
        console.error('Error refreshing user data:', error);
        // Fallback to current value if reload fails
        setEmailVerified(currentUser.emailVerified);
      }
    };
    
    checkEmailVerification();
  }, [currentUser]);
  
  // Double-check user status directly from Firestore
  useEffect(() => {
    const directCheck = async () => {
      if (!currentUser) {
        setAdminChecked(true);
        setDirectCheckDone(true);
        return;
      }
      
      try {
        console.log('SubscriptionRequiredRoute: Starting direct Firestore check for:', currentUser.email);
        
        // FAST PATH: Check for admin email directly
        // This is the most reliable check and works in both development and production
        if (currentUser.email === 'danielodysseuswenger@gmail.com') {
          console.log('SubscriptionRequiredRoute: Direct admin email match for danielodysseuswenger@gmail.com');
          setDirectAdminCheck(true);
          setAdminChecked(true);
          setDirectCheckDone(true);
          return;
        }
        
        // Otherwise check Firestore
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          console.log('SubscriptionRequiredRoute: Got user data directly from Firestore:', userData);
          
          // Check admin status
          const isAdminUser = userData.isAdmin === true || userData.role === 'admin';
          setDirectAdminCheck(isAdminUser);
          
          // Enhanced subscription check - look for the subscription field and check its status
          if (userData.subscription) {
            console.log('SubscriptionRequiredRoute: Found subscription data in user document:', userData.subscription);
            
            const hasActiveSubscription = userData.subscription.status === 'active';
            setDirectSubscriptionCheck(hasActiveSubscription);
            
            console.log('SubscriptionRequiredRoute: Subscription status from Firestore:', userData.subscription.status);
            console.log('SubscriptionRequiredRoute: Is subscription active?', hasActiveSubscription);
          } else {
            console.log('SubscriptionRequiredRoute: No subscription field found in user data');
            setDirectSubscriptionCheck(false);
          }
        } else {
          console.log('SubscriptionRequiredRoute: User document not found in Firestore');
        }
      } catch (error) {
        console.error('Error in direct Firestore check:', error);
      } finally {
        setAdminChecked(true);
        setDirectCheckDone(true);
      }
    };
    
    directCheck();
  }, [currentUser]);
  
  // For debugging purposes
  useEffect(() => {
    if (directCheckDone) {
      console.log('SubscriptionRequiredRoute Debug Info:');
      console.log('- Environment:', isDevelopment ? 'Development' : 'Production');
      console.log('- Current User:', currentUser?.email);
      console.log('- Email Verified:', emailVerified);
      console.log('- Legacy Hook Admin Check:', firestoreIsAdmin);
      console.log('- API Admin Check:', apiIsAdmin);
      console.log('- Direct Admin Check:', directAdminCheck);
      console.log('- Legacy Hook Subscription Check:', isSubscribed);
      console.log('- API Subscription Check:', apiIsActive);
      console.log('- Direct Subscription Check:', directSubscriptionCheck);
      console.log('- Loading States:', { 
        authLoading, 
        subscriptionLoading,
        apiLoading,
        adminChecked, 
        directCheckDone 
      });
      console.log('- Path:', location.pathname);
    }
  }, [
    currentUser, 
    emailVerified,
    firestoreIsAdmin,
    apiIsAdmin,
    directAdminCheck,
    isSubscribed,
    apiIsActive,
    directSubscriptionCheck,
    authLoading, 
    subscriptionLoading,
    apiLoading,
    adminChecked,
    directCheckDone,
    location.pathname,
    isDevelopment
  ]);
  
  // Determine final admin status - prioritize API check, then fallback to others
  const isAdminUser = apiIsAdmin || firestoreIsAdmin || directAdminCheck || 
                     (currentUser?.email === 'danielodysseuswenger@gmail.com');
  
  // Determine final subscription status - prioritize API check, then fallback to others
  const hasActiveSubscription = apiIsActive || isSubscribed || directSubscriptionCheck;
  
  // Show loading while checks are in progress
  const showLoading = authLoading || 
                      (subscriptionLoading && apiLoading) || 
                      !adminChecked || 
                      !directCheckDone || 
                      emailVerified === null;
  
  if (showLoading) {
    // Commented out loading state visuals to reduce visual clutter
    // while preserving the loading check functionality
    /*
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 text-pink-500 animate-spin mb-2" />
          <div className="text-lg text-gray-600">Loading...</div>
          <div className="text-sm text-gray-500 mt-1">
            {authLoading ? 'Checking auth...' : ''}
            {emailVerified === null ? 'Verifying email status...' : ''}
            {subscriptionLoading && apiLoading ? 'Checking subscription...' : ''}
            {!adminChecked ? 'Checking admin status...' : ''}
            {!directCheckDone ? 'Performing direct checks...' : ''}
          </div>
        </div>
      </div>
    );
    */
    
    // Return null while loading
    return null;
  }
  
  // Redirect to auth if not authenticated
  if (!currentUser) {
    console.log('SubscriptionRequiredRoute: User not authenticated, redirecting to login');
    return <Navigate to={ROUTES.AUTH} state={{ from: location }} replace />;
  }
  
  // If authenticated but email not verified, redirect to verification page
  // Use our refreshed emailVerified state rather than the possibly stale one from currentUser
  if (emailVerified === false) {
    console.log('SubscriptionRequiredRoute: Email not verified, redirecting to verification page');
    return <Navigate to={ROUTES.AUTH} state={{ needVerification: true, from: location }} replace />;
  }
  
  // If user is an admin, allow access
  if (isAdminUser) {
    console.log('SubscriptionRequiredRoute: Admin user detected, allowing access');
    return children;
  }
  
  // If authenticated and email verified but no active subscription, redirect to subscription page
  if (emailVerified && !hasActiveSubscription) {
    console.log("SubscriptionRequiredRoute: User needs subscription, redirecting to subscription page");
    return <Navigate to={ROUTES.SUBSCRIPTION.MAIN} state={{ from: location }} replace />;
  }
  
  // If all conditions are met (authenticated, email verified, subscribed), render the protected component
  console.log("SubscriptionRequiredRoute: All checks passed, allowing access");
  return children;
};

export default SubscriptionRequiredRoute;