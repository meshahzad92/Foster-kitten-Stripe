/**
 * File: useSubscriptionStatus.ts
 * Path: src/features/subscriptions/hooks
 */

// src/features/subscription/hooks/useSubscriptionStatus.ts
import { useState, useEffect } from 'react';
import { auth } from '@/config/firebase';

interface SubscriptionStatusResponse {
  status: string;
  planId?: string;
  isAdmin: boolean;
  email: string;
  emailVerified: boolean;
  environment?: string;
  currentPeriodEnd?: string;
  subscriptionId?: string;
  active: boolean;
  message: string;
}

interface SubscriptionStatusHook {
  isActive: boolean;
  isAdmin: boolean;
  status: string | null;
  planId: string | null;
  environment: string | null;
  currentPeriodEnd: Date | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const useSubscriptionStatus = (): SubscriptionStatusHook => {
  const [status, setStatus] = useState<SubscriptionStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch the subscription status
  const fetchSubscriptionStatus = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Make sure we have a user and can get a token
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const token = await user.getIdToken(true);
      
      // For local development, return a mock response without making the network call
      // This prevents the error and speeds up local development
      // if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      //   // Return mock data for local development to prevent connection errors
      //   console.log('Using mock subscription data for local development');
        
      //   // Simulate a successful API response
      //   setStatus({
      //     status: 'active',
      //     planId: 'test_plan',
      //     isAdmin: true,
      //     email: user.email || '',
      //     emailVerified: user.emailVerified,
      //     environment: 'development',
      //     currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      //     subscriptionId: 'mock_sub_id',
      //     active: true,
      //     message: 'Mock subscription data for local development'
      //   });
      //   return;
      // }
      
      // Only make actual API call in production
      const apiUrl = 'https://us-central1-foster-kitten-tracker.cloudfunctions.net/getSubscriptionStatus';
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      setStatus(data);
    } catch (err) {
      console.error('Error fetching subscription status:', err);
      
      // In local development, don't treat connection errors as fatal
      // Instead, proceed with mock data when the connection fails
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const user = auth.currentUser;
        if (user) {
          console.log('Using fallback mock data after connection error in development');
          setStatus({
            status: 'active',
            planId: 'fallback_plan',
            isAdmin: true,
            email: user.email || '',
            emailVerified: user.emailVerified,
            environment: 'development',
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            subscriptionId: 'fallback_sub_id',
            active: true,
            message: 'Fallback mock data after connection error'
          });
        }
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch status on component mount
  useEffect(() => {
    fetchSubscriptionStatus();
  }, []);
  
  // Parse date from string if present
  const currentPeriodEnd = status?.currentPeriodEnd 
    ? new Date(status.currentPeriodEnd) 
    : null;
  
  return {
    isActive: status?.active || false,
    isAdmin: status?.isAdmin || false,
    status: status?.status || null,
    planId: status?.planId || null,
    environment: status?.environment || null,
    currentPeriodEnd,
    loading,
    error,
    refetch: fetchSubscriptionStatus
  };
};

export default useSubscriptionStatus;