/**
 * File: SubscriptionStatusPage.tsx
 * Path: src/features/subscriptions/pages
 */

// src/features/subscription/pages/SubscriptionStatusPage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import useSubscriptionStatus from '../hooks/useSubscriptionStatus';
import { ROUTES } from '@/constants/routes';

const SubscriptionStatusPage: React.FC = () => {
  const { 
    isActive, 
    isAdmin, 
    status, 
    planId, 
    environment,
    currentPeriodEnd, 
    loading, 
    error,
    refetch
  } = useSubscriptionStatus();
  
  const navigate = useNavigate();

  // Helper function to get plan name
  const getPlanName = () => {
    const plans: Record<string, string> = {
      'price_your_basic_price_id': 'Basic',
      'price_your_premium_price_id': 'Premium',
      // Add other plans as needed
    };
    
    return planId ? plans[planId] || 'Unknown Plan' : 'No Plan';
  };

  // Format date for display
  const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Subscription Status
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              View your current subscription information.
            </p>
          </div>
          
          {/* Content */}
          <div className="px-6 py-5">
            {loading ? (
              <div className="flex justify-center py-8">
                <svg className="animate-spin h-10 w-10 text-pink-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error loading subscription</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => refetch()}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Status */}
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Subscription Status</dt>
                    <dd className="mt-1 flex items-center">
                      {isAdmin ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                          Admin (Full Access)
                        </span>
                      ) : isActive ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      ) : status === 'canceled' ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Canceled
                        </span>
                      ) : status === 'past_due' ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Payment Issue
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Inactive
                        </span>
                      )}
                    </dd>
                  </div>
                  
                  {/* Plan name */}
                  {(isActive || status === 'canceled') && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Plan</dt>
                      <dd className="mt-1 text-sm text-gray-900">{getPlanName()}</dd>
                    </div>
                  )}
                  
                  {/* Renewal/expiry date */}
                  {currentPeriodEnd && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">
                        {status === 'active' ? 'Next Billing Date' : 'Access Until'}
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">{formatDate(currentPeriodEnd)}</dd>
                    </div>
                  )}
                  
                  {/* Environment info - only show in development */}
                  {window.location.hostname === 'localhost' && environment && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Environment</dt>
                      <dd className="mt-1 text-sm text-gray-900 capitalize">{environment}</dd>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-8 flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
                  {isActive ? (
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.ACCOUNT)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
                    >
                      Manage Subscription
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.SUBSCRIPTION.MAIN)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
                    >
                      Get a Subscription
                    </button>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
                  >
                    Refresh Status
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionStatusPage;