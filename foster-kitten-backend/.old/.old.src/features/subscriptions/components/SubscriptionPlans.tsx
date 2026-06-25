/**
 * File: SubscriptionPlans.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscription/components/SubscriptionPlans.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  stripePriceId: string;
  features: string[];
}

export interface SubscriptionPlansProps {
  onSubscribe?: (planId: string) => Promise<void>;
  showLoginPrompt?: boolean;
  isCompact?: boolean;
}

// Define plans outside the component to avoid recreation on each render
export const SUBSCRIPTION_PLANS: Plan[] = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Complete kitten health monitoring tools',
    price: 3.00,
    stripePriceId: window.location.hostname === 'localhost'
  ? 'price_1R09KYJtxnu3EVtUYMHXqcOW' // Your test price ID
  : 'price_1QyhyKJtxnu3EVtU6E95pVHC', // Your live price ID
    features: [
      'Weight tracking',
      'Stool tracking',
      'Smart health notifications',
      'Data visualization',
      '1,000 weight and stool entries'
    ]
  }
];

const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({ 
  onSubscribe, 
  showLoginPrompt = false,
  isCompact = false 
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const handlePlanClick = async (plan: Plan) => {
    if (!currentUser && showLoginPrompt) {
      // Save selected plan to localStorage to persist through redirects
      localStorage.setItem('selectedSubscriptionPlan', plan.id);
      
      // Navigate to auth signup tab with state (for immediate access)
      navigate('/auth?tab=signup', { state: { returnTo: '/subscription', selectedPlan: plan.id, fromSubscription: true } });
      return;
    }
    
    if (onSubscribe) {
      await onSubscribe(plan.id);
    }
  };
  
  return (
    <div className={`grid ${isCompact ? 'md:grid-cols-1' : 'md:grid-cols-1 max-w-lg mx-auto'} gap-8`}>
      {SUBSCRIPTION_PLANS.map((plan) => (
        <div key={plan.id} className="bg-white p-8 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900">{plan.name} Plan</h2>
            <p className="text-gray-600 mb-2">{plan.description}</p>
            <p className="text-3xl font-bold text-pink-600">${plan.price.toFixed(2)}<span className="text-base text-gray-500">/month</span></p>
          </div>
          
          <ul className="mb-6 space-y-2">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <svg className="h-5 w-5 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>
          
          <button
            onClick={() => handlePlanClick(plan)}
            className="w-full py-2 px-4 rounded-md text-white font-medium transition-colors bg-pink-500 hover:bg-pink-600"
          >
            {!currentUser && showLoginPrompt ? 'Subscribe' : 'Choose Plan'}
          </button>
        </div>
      ))}
    </div>
  );
};

export default SubscriptionPlans;