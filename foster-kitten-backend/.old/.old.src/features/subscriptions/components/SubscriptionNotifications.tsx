/**
 * File: SubscriptionNotifications.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscription/components/SubscriptionNotifications.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import useSubscription from '../hooks/useSubscription';

interface SubscriptionNotificationsProps {
  className?: string;
}

const SubscriptionNotifications: React.FC<SubscriptionNotificationsProps> = ({ className = '' }) => {
  const { status, currentPeriodEnd, loading } = useSubscription();
  const [showNotification, setShowNotification] = useState(false);
  
  useEffect(() => {
    // Show notifications for specific subscription states
    if (!loading) {
      if (status === 'past_due') {
        setShowNotification(true);
      } else if (status === 'active' && currentPeriodEnd) {
        // Check if subscription is expiring within 7 days
        const expiryDate = new Date(currentPeriodEnd);
        const now = new Date();
        const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry <= 7) {
          setShowNotification(true);
        }
      }
    }
  }, [loading, status, currentPeriodEnd]);

  if (loading || !showNotification) {
    return null;
  }

  // Past due notification
  if (status === 'past_due') {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-3 ${className}`}>
        <div className="flex items-center">
          <svg className="h-5 w-5 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-sm text-red-700">
            Your subscription payment has failed. Please update your payment method.
          </span>
          <Link
            to={ROUTES.ACCOUNT}
            className="ml-auto text-sm font-medium text-red-600 hover:text-red-800"
          >
            Update Payment
          </Link>
        </div>
      </div>
    );
  }

  // Expiring soon notification
  if (status === 'active' && currentPeriodEnd) {
    const expiryDate = new Date(currentPeriodEnd);
    return (
      <div className={`bg-yellow-50 border border-yellow-200 rounded-lg p-3 ${className}`}>
        <div className="flex items-center">
          <svg className="h-5 w-5 text-yellow-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-yellow-700">
            Your subscription will renew on {expiryDate.toLocaleDateString()}.
          </span>
          <Link
            to={ROUTES.ACCOUNT}
            className="ml-auto text-sm font-medium text-yellow-600 hover:text-yellow-800"
          >
            Manage
          </Link>
        </div>
      </div>
    );
  }

  return null;
};

export default SubscriptionNotifications;