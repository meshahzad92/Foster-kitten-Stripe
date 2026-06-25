/**
 * File: SubscriptionSuccess.tsx
 * Path: src/features/subscriptions/pages
 */

// src/features/subscription/pages/SubscriptionSuccess.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import LandingPageLogo from '@/components/logos/LandingPageLogo';

const SubscriptionSuccess: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  
  // Extract the session_id from URL query parameters
  const queryParams = new URLSearchParams(location.search);
  const sessionId = queryParams.get('session_id');

  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      if (!currentUser) {
        navigate('/auth');
        return;
      }
      
      try {
        // We don't need to verify the session on the client
        // The webhook will have updated the subscription in Firestore
        
        // Fetch the latest subscription info
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        const userData = userDoc.data();
        
        if (userData?.subscription) {
          setSubscription(userData.subscription);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching subscription:', error);
        setLoading(false);
      }
    };
    
    // Short delay to ensure webhook has processed
    const timer = setTimeout(() => {
      fetchSubscriptionStatus();
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [currentUser, navigate, sessionId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 flex flex-col items-center">
          <div className="w-24 h-24 mb-4">
            <LandingPageLogo />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Foster Kitten</h1>
        </div>
        
        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          {loading ? (
            <div className="text-center py-8">
              <svg className="animate-spin h-10 w-10 text-pink-500 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600">Processing your subscription...</p>
            </div>
          ) : (
            <>
              <div className="flex justify-center mb-6">
                <div className="rounded-full bg-green-100 p-3">
                  <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank You!</h2>
              
              <p className="text-gray-700 mb-6">
                Your subscription was processed successfully. You now have access to all the features included in your plan.
              </p>
              
              {subscription && (
                <div className="bg-pink-50 p-4 rounded-lg mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Subscription Details</h3>
                  <p className="text-gray-700">
                    <span className="font-medium">Status:</span>{' '}
                    <span className="text-green-600">
                      {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                    </span>
                  </p>
                  {subscription.currentPeriodEnd && (
                    <p className="text-gray-700">
                      <span className="font-medium">Next billing date:</span>{' '}
                      {new Date(subscription.currentPeriodEnd.seconds * 1000).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}
              
              <button
                onClick={() => navigate('/progress')}
                className="w-full py-2 px-4 rounded-lg text-white font-medium bg-pink-500 hover:bg-pink-600 transition-colors"
              >
                Go to Dashboard
              </button>
            </>
          )}
        </div>
        
        <p className="text-gray-600 text-sm">
          If you have any questions about your subscription, please contact our support team.
        </p>
      </div>
    </div>
  );
};

export default SubscriptionSuccess;