/**
 * File: SubscriptionGuard.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscription/components/SubscriptionGuard.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import useSubscription from '../hooks/useSubscription';
import { ROUTES } from '@/constants/routes';

interface SubscriptionGuardProps {
  children: React.ReactNode;
  requiredPlanIds?: string[]; // Optional array of required plan IDs
}

/**
 * A component that restricts access to premium features based on subscription status
 */
const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({ 
  children, 
  requiredPlanIds = [] 
}) => {
  const { isSubscribed, loading, planId, error } = useSubscription();

  if (loading) {
    // Show a loading spinner
    return (
      <div className="flex items-center justify-center min-h-screen">
        <svg className="animate-spin h-10 w-10 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  // If subscription is required and user is not subscribed
  if (!isSubscribed) {
    return <Navigate to={ROUTES.SUBSCRIPTION.MAIN} replace />;
  }

  // If specific plan is required and user doesn't have it
  if (requiredPlanIds.length > 0 && planId && !requiredPlanIds.includes(planId)) {
    return <Navigate to={ROUTES.SUBSCRIPTION.MAIN} replace />;
  }

  // If there's a subscription error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg max-w-md">
          <h3 className="font-bold mb-2">Subscription Error</h3>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default SubscriptionGuard;