/**
 * File: SubscriptionDebugger.tsx
 * Path: src/components/debug
 */

// src/components/debug/SubscriptionDebugger.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/config/firebase';

interface SubscriptionDebuggerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const SubscriptionDebugger: React.FC<SubscriptionDebuggerProps> = ({ 
  position = 'top-left' // Changed default from 'bottom-left' to 'top-left'
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [environment, setEnvironment] = useState<'test'|'live'>('test');
  const { currentUser } = useAuth();
  
  // Determine if we're in development environment using multiple checks
  const isDevelopment = 
    process.env.NODE_ENV === 'development' || 
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1';
  
  useEffect(() => {
    // Only show in development environments
    setIsVisible(isDevelopment);
    
    if (currentUser && isDevelopment) {
      loadUserData();
    }
  }, [currentUser, isDevelopment]);
  
  const loadUserData = async () => {
    if (!currentUser) return;
    
    try {
      setIsLoading(true);
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to manually set subscription - using Firebase function now
  const activateSubscription = async () => {
    if (!currentUser) return;
    
    try {
      setIsLoading(true);
      
      // Call the cloud function
      const manuallyCreateSubscription = httpsCallable(functions, 'manuallyCreateSubscription');
      const result = await manuallyCreateSubscription({
        environment: environment,
        status: 'active',
        planId: 'price_your_basic_price_id' // Use your actual plan ID
      });
      
      console.log('Function result:', result.data);
      await loadUserData();
      alert(`${environment === 'test' ? 'Test' : 'Live'} subscription activated successfully!`);
    } catch (error) {
      console.error('Error activating subscription:', error);
      alert('Error activating subscription: ' + JSON.stringify(error));
    } finally {
      setIsLoading(false);
    }
  };
  
  // Fallback - direct database access (only for development)
  const activateSubscriptionDirect = async () => {
    if (!currentUser || !isDevelopment) return;
    
    try {
      setIsLoading(true);
      
      // Create an active subscription
      const now = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1); // One month from now
      
      const customerIdField = environment === 'test' ? 'stripeTestCustomerId' : 'stripeCustomerId';
      const customerId = `cus_manual_${Date.now()}`;
      
      const updateData: any = {
        subscription: {
          status: 'active',
          planId: 'price_your_basic_price_id', // Use the actual plan ID
          subscriptionId: `sub_manual_${Date.now()}`,
          environment: environment,
          currentPeriodEnd: endDate,
          manuallyCreated: true,
          createdAt: new Date()
        }
      };
      
      // Only set customer ID if it doesn't exist in user data
      if (!userData || !userData[customerIdField]) {
        updateData[customerIdField] = customerId;
      }
      
      await updateDoc(doc(db, 'users', currentUser.uid), updateData);
      
      await loadUserData();
      alert(`${environment === 'test' ? 'Test' : 'Live'} subscription activated directly!`);
    } catch (error) {
      console.error('Error activating subscription directly:', error);
      alert('Error activating subscription directly: ' + error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to remove subscription
  const removeSubscription = async () => {
    if (!currentUser) return;
    
    try {
      setIsLoading(true);
      
      await updateDoc(doc(db, 'users', currentUser.uid), {
        subscription: {
          status: 'canceled',
          environment: environment,
          canceledAt: new Date()
        }
      });
      
      await loadUserData();
      alert('Subscription removed!');
    } catch (error) {
      console.error('Error removing subscription:', error);
      alert('Error removing subscription: ' + error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to make the current user an admin
  const makeAdmin = async () => {
    if (!currentUser) return;
    
    try {
      setIsLoading(true);
      
      await updateDoc(doc(db, 'users', currentUser.uid), {
        role: 'admin',
        isAdmin: true
      });
      
      await loadUserData();
      alert('Admin status granted!');
    } catch (error) {
      console.error('Error granting admin status:', error);
      alert('Error granting admin status: ' + error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!isVisible || !currentUser) return null;
  
  // Determine position styles with additional bottom padding
  const positionStyles = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-20 right-4', // Added more bottom padding
    'bottom-left': 'bottom-20 left-4'    // Added more bottom padding
  }[position];
  
  return (
    <div className={`fixed ${positionStyles} z-50`}>
      <div className="bg-gray-800 text-white rounded-lg shadow-lg overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-4 py-2 flex items-center justify-between hover:bg-gray-700"
        >
          <span className="font-medium">Subscription Debugger</span>
          <svg
            className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        {isExpanded && (
          <div className="p-4 border-t border-gray-700">
            <div className="mb-4">
              <p className="text-sm text-gray-300 mb-1">Current User:</p>
              <div className="bg-gray-900 p-2 rounded text-xs mb-2">
                <div><span className="text-gray-400">UID:</span> {currentUser.uid}</div>
                <div><span className="text-gray-400">Email:</span> {currentUser.email}</div>
                <div>
                  <span className="text-gray-400">Role:</span> 
                  {userData?.role || 'user'}
                  {userData?.isAdmin && <span className="ml-1 text-green-400">(Admin)</span>}
                </div>
              </div>
              
              <p className="text-sm text-gray-300 mb-1">Subscription Status:</p>
              <div className="bg-gray-900 p-2 rounded text-xs">
                {userData?.subscription ? (
                  <div>
                    <div className={userData.subscription.status === 'active' ? 'text-green-400' : 'text-yellow-400'}>
                      Status: {userData.subscription.status || 'unknown'}
                    </div>
                    <div>Environment: {userData.subscription.environment || 'unknown'}</div>
                    {userData.subscription.planId && (
                      <div>Plan ID: {userData.subscription.planId}</div>
                    )}
                    {userData.subscription.currentPeriodEnd && (
                      <div>
                        Expires: {
                          userData.subscription.currentPeriodEnd instanceof Date 
                            ? userData.subscription.currentPeriodEnd.toLocaleDateString() 
                            : userData.subscription.currentPeriodEnd.toDate?.().toLocaleDateString() || 'unknown'
                        }
                      </div>
                    )}
                    {userData.subscription.manuallyCreated && (
                      <div className="text-orange-400">Manually Created</div>
                    )}
                  </div>
                ) : (
                  <div className="text-red-400">No subscription found</div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-300 mb-1">Environment:</p>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="environment"
                    checked={environment === 'test'}
                    onChange={() => setEnvironment('test')}
                    className="text-pink-500"
                  />
                  <span className="text-sm">Test</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="environment"
                    checked={environment === 'live'}
                    onChange={() => setEnvironment('live')}
                    className="text-pink-500"
                  />
                  <span className="text-sm">Live</span>
                </label>
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button
                onClick={loadUserData}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-3 rounded flex items-center justify-center"
                disabled={isLoading}
              >
                {isLoading ? (
                  <svg className="animate-spin h-4 w-4 mr-1" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                Refresh Data
              </button>
              
              <button
                onClick={activateSubscriptionDirect}
                className="bg-green-600 hover:bg-green-700 text-white text-sm py-1 px-3 rounded"
                disabled={isLoading}
              >
                Activate {environment} Subscription (Direct)
              </button>

              <button
                onClick={activateSubscription}
                className="bg-green-600 hover:bg-green-700 text-white text-sm py-1 px-3 rounded"
                disabled={isLoading}
              >
                Activate {environment} Subscription (Cloud Function)
              </button>
              
              <button
                onClick={removeSubscription}
                className="bg-red-600 hover:bg-red-700 text-white text-sm py-1 px-3 rounded"
                disabled={isLoading}
              >
                Remove Subscription
              </button>
              
              <button
                onClick={makeAdmin}
                className="bg-purple-600 hover:bg-purple-700 text-white text-sm py-1 px-3 rounded"
                disabled={isLoading}
              >
                Make Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionDebugger;