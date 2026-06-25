/**
 * File: SubscriptionPlanPage.tsx
 * Path: src/features/subscriptions/pages
 */

// src/features/subscriptions/pages/SubscriptionPlanPage.tsx
import React from 'react';
import SubscriptionPlans from '../components/SubscriptionPlans';
import LandingPageLogo from '@/components/logos/LandingPageLogo';
import { useNavigate } from 'react-router-dom';

const SubscriptionPlanPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white pt-8 pb-12">
      {/* Header with Login Button */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <div className="w-12 h-12">
            <LandingPageLogo />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Foster Kitten</h1>
        </div>
        <button 
          onClick={() => navigate('/auth?tab=login')}
          className="text-pink-600 hover:text-pink-700 font-medium px-4 py-2 rounded-md border border-pink-200 hover:border-pink-300 transition-colors"
        >
          Login
        </button>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Foster Kitten Subscription</h1>
        </div>

        <SubscriptionPlans showLoginPrompt={true} />
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100 max-w-lg mx-auto">
          <h3 className="font-medium text-blue-800 mb-2 text-lg">About Entry Limits</h3>
          <p className="text-gray-700 mb-2">
            The subscription includes a total of 1,000 weight and stool entries combined. This is sufficient for tracking:
          </p>
          <ul className="list-disc ml-5 text-gray-700 space-y-1">
            <li>Up to 10 kittens with daily measurements for over 3 months each</li>
            <li>Regular monitoring of weight and stool data for your foster kittens</li>
          </ul>
          <p className="text-gray-700 mt-2">
            You can check usage in Account Management anytime.
          </p>
        </div>

        <div className="text-center mt-8">
          <button 
            onClick={() => navigate('/')}
            className="text-pink-600 hover:text-pink-700"
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPlanPage;