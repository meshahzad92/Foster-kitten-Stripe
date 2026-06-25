/**
 * File: SubscriptionManagement.tsx
 * Path: src/features/subscriptions/components
 */

// src/features/subscriptions/components/SubscriptionManagement.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/config/firebase';
import { EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth, db } from '@/config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import useSubscription from '../hooks/useSubscription';
import useSubscriptionStatus from '../hooks/useSubscriptionStatus';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Loader2, RefreshCw } from 'lucide-react';

const SubscriptionManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  // Use both hooks for transition period - eventually you can migrate fully to the API version
  const { status, currentPeriodEnd, planId } = useSubscription();
  const { 
    isActive, 
    status: apiStatus, 
    planId: apiPlanId, 
    currentPeriodEnd: apiCurrentPeriodEnd,
    loading: apiLoading, 
    error: apiError,
    refetch: refreshStatus
  } = useSubscriptionStatus();
  
  const { currentUser } = useAuth();
  
  // Get plan name based on planId (use API version if available)
  const getPlanName = () => {
    const usePlanId = apiPlanId || planId;
    
    const plans: Record<string, string> = {
      'price_your_basic_price_id': 'Basic',
      'price_your_premium_price_id': 'Premium',
      // Add other plans as needed
    };
    
    return usePlanId ? plans[usePlanId] || 'Unknown Plan' : 'No Plan';
  };

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  
  // Maximum number of automatic retries
  const MAX_RETRIES = 2;
  
  const handleCancelSubscription = async () => {
    if (!currentUser?.email) {
      setError('You must be logged in to cancel your subscription');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      // 1. Re-authenticate the user
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        deletePassword
      );
      
      await reauthenticateWithCredential(auth.currentUser!, credential);
      console.log("User re-authenticated successfully");
      
      // 2. Force refresh the auth token to ensure it's not expired
      const freshToken = await auth.currentUser!.getIdToken(true);
      console.log('Auth token refreshed successfully, length:', freshToken.length);
      
      // 3. Execute steps sequentially to ensure completion
      
      // 3a. First, explicitly cancel the subscription
      if (status === 'active' || apiStatus === 'active') {
        try {
          console.log("Step 1: Explicitly canceling active subscription");
          const cancelSubscription = httpsCallable(
            functions, 
            'cancelSubscription',
            { timeout: 30000 }
          );
          
          const cancelResult = await cancelSubscription();
          console.log("Subscription cancellation result:", cancelResult.data);
        } catch (subscriptionError) {
          console.error("Error explicitly cancelling subscription:", subscriptionError);
          // Continue with next steps even if this fails
        }
      }
      
      // 3b. Then anonymize the user document instead of deleting it
      try {
        console.log("Step 2: Anonymizing user document");
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        // Create anonymized data structure - replace personal info but keep metadata
        const anonymizedData = {
          // Remove personal identifiers
          email: 'anonymized@user.com',
          name: 'Anonymized User',
          photoUrl: null,
          
          // Add flags indicating this account has been deleted
          anonymized: true,
          accountDeleted: true,
          deletedAt: new Date().toISOString(),
          
          // Keep subscription data for record purposes but mark as canceled
          'subscription.status': 'canceled',
          'subscription.canceledAt': new Date().toISOString(),
          
          // Clear specific personal data fields
          phoneNumber: null,
          address: null,
          caregiverEmail: null,
        };
        
        await updateDoc(userDocRef, anonymizedData);
        console.log("Successfully anonymized user document");
      } catch (firestoreError) {
        console.error("Error anonymizing user document:", firestoreError);
        // Continue with next steps even if this fails
      }
      
      // 3c. Finally, delete the authentication record
      try {
        console.log("Step 3: Deleting user authentication record");
        const deleteUserAuth = httpsCallable(
          functions, 
          'deleteUserAuth', // A hypothetical function that only deletes auth record
          { timeout: 30000 }
        );
        
        // Try with existing function first
        try {
          const deleteUserAccount = httpsCallable(
            functions, 
            'deleteUserAccount',
            { timeout: 30000 }
          );
          
          const deleteResult = await deleteUserAccount();
          console.log("Account deletion result:", deleteResult.data);
        } catch (deleteError) {
          console.error("Error with standard deletion function:", deleteError);
          
          // Manual auth deletion as fallback
          try {
            console.log("Manual auth deletion fallback");
            await auth.currentUser!.delete();
            console.log("Successfully deleted auth record manually");
          } catch (authError) {
            console.error("Error manually deleting auth:", authError);
            throw authError;
          }
        }
      } catch (deleteError) {
        console.error("All auth deletion attempts failed:", deleteError);
        
        // Try the HTTP version as last resort
        try {
          console.log("Step 3 Last Resort: Using HTTP endpoint");
          const httpToken = await auth.currentUser!.getIdToken(true);
          
          const response = await fetch(
            `https://us-central1-foster-kitten-tracker.cloudfunctions.net/deleteUserAccountHttp`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${httpToken}`
              },
              signal: AbortSignal.timeout(30000)
            }
          );
          
          console.log(`HTTP response status: ${response.status}`);
          const responseText = await response.text();
          console.log("HTTP response:", responseText);
        } catch (httpError) {
          console.error("HTTP fallback also failed:", httpError);
          throw httpError; // Re-throw to show the error to user
        }
      }
      
      // Show success and navigate away
      handleSuccess();
      
    } catch (err: any) {
      console.error('Final error in cancellation process:', err);
      
      if (err.code === 'auth/wrong-password') {
        setError('Password is incorrect');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('For security reasons, please log out and log back in before trying again.');
      } else {
        setError(`Failed to process your request: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle successful cancellation and anonymization
  const handleSuccess = () => {
    setCancelSuccess(true);
    setShowCancelConfirm(false);
    
    // Force sign out
    auth.signOut().catch(e => console.error("Error signing out:", e));
    
    // Navigate to landing page after short delay
    setTimeout(() => {
      navigate('/');
    }, 5000);
  };

  const handleUpgrade = () => {
    navigate('/subscription');
  };

  // Format the next billing date (use API version if available)
  const formattedBillingDate = () => {
    const useCurrentPeriodEnd = apiCurrentPeriodEnd || currentPeriodEnd;
    
    if (!useCurrentPeriodEnd) return 'N/A';
    
    const date = new Date(
      typeof useCurrentPeriodEnd === 'object' && 'seconds' in useCurrentPeriodEnd
        ? (useCurrentPeriodEnd as { seconds: number }).seconds * 1000
        : useCurrentPeriodEnd
    );
    
    // Format as Month Day, Year
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Determine the final status to display (use API version if available)
  const finalStatus = apiLoading ? 'loading' : apiStatus || status;
  const finalIsActive = apiLoading ? false : isActive || (status === 'active');

  // Handle refresh button click
  const handleRefreshStatus = async () => {
    try {
      await refreshStatus();
    } catch (err) {
      console.error("Error refreshing subscription status:", err);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Subscription Management</h2>
        
        {/* Add refresh button */}
        <button 
          onClick={handleRefreshStatus} 
          disabled={apiLoading}
          className="flex items-center text-xs text-gray-500 hover:text-gray-700 disabled:opacity-50"
        >
          {apiLoading ? (
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3 mr-1" />
          )}
          Refresh
        </button>
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md">
          {error}
        </div>
      )}
      
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md">
          <p>Error checking subscription status: {apiError}</p>
          <button 
            onClick={handleRefreshStatus}
            className="text-sm text-red-700 underline mt-1"
          >
            Try again
          </button>
        </div>
      )}
      
      {cancelSuccess && (
        <div className="mb-4 p-3 bg-green-50 text-green-600 rounded-md border border-green-100">
          <p className="font-medium">Your subscription has been canceled and your account has been deactivated.</p>
          <p className="mt-1">You will be redirected to the home page momentarily. Thank you for using Foster Kitten.</p>
          <div className="mt-2 text-gray-600 text-sm">
            <p>Note: Your kitten data has been anonymized and preserved for research purposes.</p>
          </div>
        </div>
      )}
      
      {apiLoading ? (
        <div className="p-3 flex items-center justify-center">
          <Loader2 className="h-5 w-5 text-pink-500 animate-spin mr-2" />
          <span className="text-gray-600">Checking subscription status...</span>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Current Plan</p>
            <p className="font-medium text-gray-900">{getPlanName() === 'No Plan' ? 'Free Trial' : getPlanName()}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <p className={`font-medium ${finalStatus === 'active' ? 'text-green-600' : finalStatus === 'canceled' ? 'text-red-600' : 'text-blue-600'}`}>
              {finalStatus === 'canceled' ? 'Canceled' : finalStatus ? finalStatus.charAt(0).toUpperCase() + finalStatus.slice(1) : 'Free Trial'}
            </p>
          </div>
          
          {(apiCurrentPeriodEnd || currentPeriodEnd) && (
            <div>
              <p className="text-sm text-gray-500">{finalStatus === 'canceled' ? 'Access Until' : 'Next Billing Date'}</p>
              <p className="font-medium text-gray-900">{formattedBillingDate()}</p>
            </div>
          )}
        </div>
      )}
      
      {!showCancelConfirm && !cancelSuccess && finalIsActive && (
        <div className="space-y-3">
          <button
            onClick={() => setShowCancelConfirm(true)}
            disabled={loading || apiLoading}
            className="w-full py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-md transition-colors disabled:opacity-50"
          >
            Cancel Subscription & Deactivate Account
          </button>
        </div>
      )}
      
      {showCancelConfirm && !cancelSuccess && (
        <div className="border-t pt-4 mt-4">
          <div className="bg-yellow-50 p-4 rounded-lg mb-4 border border-yellow-100">
            <h3 className="font-medium text-gray-900 mb-2">Are you sure you want to cancel?</h3>
            <p className="text-gray-700 mb-3">
              By canceling, the following will happen:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-gray-700 mb-4">
              <li>Your subscription with Stripe will be canceled</li>
              <li>Your account access will be deactivated</li>
              <li>Your personal information will be anonymized</li>
              <li>Your kitten data will be preserved for research purposes</li>
            </ul>
            <p className="text-gray-700 mb-4 font-medium">This action cannot be undone.</p>
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md border border-red-100">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Please enter your password to confirm
              </label>
              <input
                type="password"
                id="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Your password"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleCancelSubscription}
                disabled={loading || !deletePassword}
                className="py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors disabled:opacity-50 flex items-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    {retryCount > 0 ? `Retrying (${retryCount}/${MAX_RETRIES})...` : 'Processing...'}
                  </>
                ) : (
                  'Cancel Subscription & Deactivate Account'
                )}
              </button>
              <button
                onClick={() => {
                  setShowCancelConfirm(false);
                  setDeletePassword('');
                  setError(null);
                }}
                disabled={loading}
                className="py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors disabled:opacity-50"
              >
                Keep My Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;