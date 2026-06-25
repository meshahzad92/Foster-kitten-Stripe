/**
 * File: SubscriptionStatusBadge.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscription/components/SubscriptionStatusBadge.tsx
import React from 'react';
import useSubscriptionStatus from '../hooks/useSubscriptionStatus';
import { CircularProgress } from '@mui/material';

interface SubscriptionStatusBadgeProps {
  showDetails?: boolean;
  className?: string;
}

/**
 * A small badge component that shows subscription status
 * Can be placed in headers, navbars, or other UI elements
 */
const SubscriptionStatusBadge: React.FC<SubscriptionStatusBadgeProps> = ({ 
  showDetails = false,
  className = ''
}) => {
  const { 
    isActive, 
    isAdmin, 
    status, 
    currentPeriodEnd, 
    loading, 
    error 
  } = useSubscriptionStatus();

  if (loading) {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>
        <CircularProgress size={12} sx={{ color: 'grey.500', mr: 0.5 }} />
        <span>Loading</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 ${className}`}>
        <span>Error</span>
      </div>
    );
  }

  // Admin badge
  if (isAdmin) {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 ${className}`}>
        <span>Admin</span>
        {showDetails && (
          <span className="ml-1 text-purple-600">(Full Access)</span>
        )}
      </div>
    );
  }

  // Subscription status badge
  if (isActive) {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 ${className}`}>
        <span>Active</span>
        {showDetails && currentPeriodEnd && (
          <span className="ml-1 text-green-600">
            (Until {currentPeriodEnd.toLocaleDateString()})
          </span>
        )}
      </div>
    );
  }

  if (status === 'canceled') {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 ${className}`}>
        <span>Canceled</span>
      </div>
    );
  }

  if (status === 'past_due') {
    return (
      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 ${className}`}>
        <span>Payment Issue</span>
      </div>
    );
  }

  // Default inactive badge
  return (
    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>
      <span>Inactive</span>
    </div>
  );
};

export default SubscriptionStatusBadge;