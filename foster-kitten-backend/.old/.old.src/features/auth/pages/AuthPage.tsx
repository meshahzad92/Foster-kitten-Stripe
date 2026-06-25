/**
 * File: AuthPage.tsx
 * Path: src/features/auth/pages
 */

// src/features/auth/pages/AuthPage.tsx
import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AuthTabs from '../components/AuthTabs';
import type { AuthMode } from '../types';
import LandingPageLogo from '@/components/logos/LandingPageLogo';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Check for 'tab' query parameter
  const queryParams = new URLSearchParams(window.location.search);
  const defaultTab = queryParams.get('tab') as AuthMode || 'login';
  const [currentTab, setCurrentTab] = React.useState<AuthMode>(defaultTab);

  // Check for subscription plan from location state or localStorage
  const locationPlan = location.state?.selectedPlan;
  const storedPlan = localStorage.getItem('selectedSubscriptionPlan');
  const selectedPlan = locationPlan || storedPlan;
  
  // Check where the user came from (if from subscription page, remember this for the flow)
  const fromSubscriptionPage = location.state?.fromSubscription || false;
  
  // Save the plan to localStorage if it came from location state
  useEffect(() => {
    if (locationPlan && !storedPlan) {
      localStorage.setItem('selectedSubscriptionPlan', locationPlan);
    }
  }, [locationPlan, storedPlan]);

  const hasSubscriptionPlan = Boolean(selectedPlan);
  const returnTo = location.state?.returnTo || '/home';

  const handleAuthSuccess = () => {
    // If the user selected a subscription plan, navigate to the subscription page
    if (hasSubscriptionPlan) {
      navigate('/subscription', { 
        state: { selectedPlan },
        replace: true
      });
    } else {
      // Otherwise navigate to the default return path
      navigate(returnTo, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="flex flex-col items-center mb-4">
            <div className="w-20 h-20 mb-2">
              <LandingPageLogo />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Foster Kitten</h1>
          </div>
          <p className="text-gray-600">
            {currentTab === 'login' 
              ? 'Sign in to your Foster Kitten account' 
              : hasSubscriptionPlan 
                ? 'Create an account to complete your subscription' 
                : 'Create an account to get started'}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          {hasSubscriptionPlan && currentTab === 'signup' && fromSubscriptionPage && (
            <div className="mb-4 p-3 bg-pink-50 rounded-lg border border-pink-100">
              <p className="text-sm text-pink-700">
                You're one step away from subscribing to our Basic Plan.
              </p>
            </div>
          )}
          <AuthTabs 
            defaultTab={defaultTab} 
            onAuthSuccess={handleAuthSuccess} 
            onTabChange={setCurrentTab}
          />
        </div>
        <div className="mt-6 text-center">
          <button 
            onClick={() => navigate('/')}
            className="text-pink-600 hover:text-pink-700"
          >
            Return to homepage
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;