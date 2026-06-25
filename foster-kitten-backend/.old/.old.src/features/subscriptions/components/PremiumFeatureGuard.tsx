/**
 * File: PremiumFeatureGuard.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscription/components/PremiumFeatureGuard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import useSubscription from '../hooks/useSubscription';

interface PremiumFeatureGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * A component that restricts access to premium features based on subscription status
 * Use this for individual premium features rather than entire routes
 */
const PremiumFeatureGuard: React.FC<PremiumFeatureGuardProps> = ({ 
  children, 
  fallback 
}) => {
  const { isSubscribed, loading } = useSubscription();

  if (loading) {
    // Show a loading spinner
    return (
      <div className="flex items-center justify-center p-6">
        <div className="animate-spin h-6 w-6 text-pink-500 mr-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <span>Loading...</span>
      </div>
    );
  }

  // If subscription is required and user is not subscribed
  if (!isSubscribed) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <div className="bg-pink-50 border border-pink-100 rounded-lg p-4 text-center">
        <h3 className="text-lg font-medium text-pink-800 mb-2">Premium Feature</h3>
        <p className="text-sm text-pink-700 mb-4">
          This feature is only available with a premium subscription.
        </p>
        <Link 
          to={ROUTES.SUBSCRIPTION.MAIN}
          className="inline-block px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-md transition-colors"
        >
          Get Premium
        </Link>
      </div>
    );
  }

  // User has a valid subscription
  return <>{children}</>;
};

export default PremiumFeatureGuard;