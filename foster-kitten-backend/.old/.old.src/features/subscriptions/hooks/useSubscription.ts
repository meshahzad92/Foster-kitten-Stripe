/**
 * File: useSubscription.ts
 * Path: src/features/subscriptions/hooks
 */

// src/features/subscription/hooks/useSubscription.ts
import { useState, useEffect } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/features/auth/context/AuthContext';

export interface SubscriptionStatus {
  isSubscribed: boolean;
  status?: string | null;
  planId?: string;
  subscriptionId?: string;
  environment?: 'test' | 'live';
  currentPeriodEnd?: Date;
  loading: boolean;
  error: string | null;
  isAdmin?: boolean; // Added to track admin status
}

export const useSubscription = () => {
  // Initialize with loading: false to prevent loading visuals
  const [subscription, setSubscription] = useState<SubscriptionStatus>({
    isSubscribed: false,
    loading: false,
    error: null
  });
  
  const { currentUser } = useAuth();
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  useEffect(() => {
    if (!currentUser) {
      setSubscription({
        isSubscribed: false,
        loading: false,
        error: null
      });
      return;
    }

    // For troubleshooting - log the current user ID 
    console.log("useSubscription: Checking subscription for user", currentUser.uid);
    console.log("useSubscription: Current user email", currentUser.email);

    // Set up real-time listener for subscription changes
    const unsubscribe = onSnapshot(
      doc(db, 'users', currentUser.uid),
      async (userDoc) => {
        try {
          if (!userDoc.exists()) {
            console.log("useSubscription: User document not found");
            setSubscription({
              isSubscribed: false,
              loading: false,
              error: null
            });
            return;
          }
          
          const userData = userDoc.data();
          
          // Log the complete user data for debugging
          console.log("useSubscription: User data from Firestore:", userData);
          
          // Check for admin status
          const isAdminUser = 
            userData.isAdmin === true || 
            userData.role === 'admin' ||
            currentUser.email === 'danielodysseuswenger@gmail.com';
          
          console.log("useSubscription: Admin check result:", isAdminUser);
          
          // If user is admin, grant subscription access automatically
          if (isAdminUser) {
            console.log("useSubscription: Admin user detected - granting subscription access");
            setSubscription({
              isSubscribed: true,
              status: 'active',
              planId: 'admin_bypass',
              environment: isDevelopment ? 'test' : 'live',
              isAdmin: true,
              loading: false,
              error: null
            });
            return;
          }
          
          // Standard subscription check for non-admin users
          if (userData?.subscription) {
            const subscription = userData.subscription;
            const status = subscription.status || null;
            const planId = subscription.planId || null;
            const subscriptionId = subscription.subscriptionId || null;
            const currentPeriodEnd = subscription.currentPeriodEnd || null;
            const environment = subscription.environment || null;
            
            // Log the subscription info for debugging
            console.log("useSubscription: Subscription data:", {
              status, planId, subscriptionId, currentPeriodEnd, environment
            });
            
            // Consider subscriptions active if:
            // 1. Status is 'active' AND
            // 2. Either environment matches current environment OR no environment specified (backward compatibility)
            const isEnvironmentMatch = environment 
              ? (isDevelopment ? environment === 'test' : environment === 'live')
              : true; // For backward compatibility with existing subscriptions
            
            // In development mode, we'll be more lenient with subscription validation
            const isDevModeOverride = isDevelopment && status === 'active';
            
            const isSubscribed = (status === 'active' && isEnvironmentMatch) || isDevModeOverride;
            
            console.log(`useSubscription: User subscription status: ${isSubscribed ? 'Active' : 'Inactive'} (${status})`);
            console.log(`useSubscription: Environment match: ${isEnvironmentMatch}, Dev override: ${isDevModeOverride}`);
            
            setSubscription({
              isSubscribed,
              status,
              planId,
              subscriptionId,
              environment: environment as 'test' | 'live' | undefined,
              currentPeriodEnd: currentPeriodEnd?.toDate ? currentPeriodEnd.toDate() : currentPeriodEnd,
              loading: false,
              error: null,
              isAdmin: isAdminUser
            });
          } else {
            console.log("useSubscription: No subscription data found for user");
            
            // Special case for development - check if this is a test account
            if (isDevelopment && currentUser.email === 'portlandartensemble@gmail.com') {
              console.log("useSubscription: Test account detected in development - granting subscription access");
              setSubscription({
                isSubscribed: true,
                status: 'active',
                loading: false,
                error: null
              });
              return;
            }
            
            setSubscription({
              isSubscribed: false,
              status: null,
              loading: false,
              error: null,
              isAdmin: isAdminUser
            });
          }
        } catch (error) {
          console.error('Error in subscription processing:', error);
          setSubscription({
            isSubscribed: false,
            loading: false,
            error: 'Failed to process subscription information',
            isAdmin: false
          });
        }
      },
      (error) => {
        console.error('Error fetching subscription:', error);
        setSubscription({
          isSubscribed: false,
          loading: false,
          error: 'Failed to load subscription information',
          isAdmin: false
        });
      }
    );

    return () => unsubscribe();
  }, [currentUser, isDevelopment]);

  return subscription;
};

export default useSubscription;