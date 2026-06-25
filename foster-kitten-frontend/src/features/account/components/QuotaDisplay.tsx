/**
 * File: QuotaDisplay.tsx
 * Path: src/features/account/components
 */

// src/features/account/components/QuotaDisplay.tsx

import React, { useEffect, useState } from 'react';
import { httpsCallable, getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { functions } from '@/config/firebase';
import { repairQuota } from '@/api/services/quota/syncEntryCount';

let functionsInstance = functions;
interface QuotaDisplayProps {
  userId: string;
}

const QuotaDisplay: React.FC<QuotaDisplayProps> = ({ userId }) => {
  const [quota, setQuota] = useState<{ count: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [hasAutoSynced, setHasAutoSynced] = useState(false);

  const [useFallbackMethod, setUseFallbackMethod] = useState(true);

  // Fallback quota count for development
  const getLocalQuotaEstimate = async (userId: string) => {
    try {
      console.log("Using local quota estimate");
      // Try to use the local repairQuota function directly
      const result = await repairQuota(userId);
      return result;
    } catch (localError) {
      console.warn("Local quota estimate failed:", localError);
      // Default fallback values
      return { count: 0, limit: 1000 };
    }
  };

  // Safely call cloud function with error handling
  const callCloudFunction = async () => {
    try {
      const getUserQuotaCount = httpsCallable(functionsInstance, 'getUserQuotaCount');
      const result = await getUserQuotaCount({});
      return result.data as { count: number; limit: number };
    } catch (cloudError) {
      console.warn('Cloud function error:', cloudError);
      throw cloudError;
    }
  };

  useEffect(() => {
    const fetchQuota = async () => {
      if (!userId) return;

      try {
        setLoading(true);

        if (useFallbackMethod) {
          // Use direct Firestore approach instead of Cloud Function
          const localEstimate = await getLocalQuotaEstimate(userId);
          setQuota(localEstimate);
          setError(null);
          return;
        }

        // Try to use the Cloud Function
        try {
          const quotaResult = await callCloudFunction();
          setQuota(quotaResult);
          setError(null);

          // If count is 0 and we haven't auto-synced yet, do an auto-sync
          if (quotaResult.count === 0 && !hasAutoSynced && !syncing) {
            console.log('Count is 0, running auto-sync');
            handleSyncQuota(true);
          }
        } catch (cloudError) {
          // If cloud function fails, fall back to local estimate
          console.log("Falling back to local quota estimate");
          const localEstimate = await getLocalQuotaEstimate(userId);
          setQuota(localEstimate);
          setUseFallbackMethod(true);
        }
      } catch (err) {
        console.error('Error fetching quota:', err);
        setError('Failed to load quota information. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuota();
  }, [userId, syncing, hasAutoSynced, useFallbackMethod]);

  const handleSyncQuota = async (isAutoSync = false) => {
    if (!userId || syncing) return;

    try {
      setSyncing(true);
      if (isAutoSync) {
        setHasAutoSynced(true);
      }

      console.log('Syncing quota data...');
        // Only try cloud function in production
        try {
          const quotaResult = await callCloudFunction();
          console.log('Sync complete:', quotaResult);
          setQuota(quotaResult);
        } catch (cloudError) {
          console.error('Cloud function sync failed:', cloudError);

          // Fall back to local method
          const localEstimate = await getLocalQuotaEstimate(userId);
          setQuota(localEstimate);
          setUseFallbackMethod(true);
          console.log('Sync complete using fallback method:', localEstimate);
        }
      // }

      setError(null);
    } catch (err) {
      console.error('Failed to sync quota:', err);
      setError('Failed to sync quota information');
    } finally {
      setSyncing(false);
    }
  };

  const toggleFetchMethod = () => {
    // this doesnt actually do any thing /
      setUseFallbackMethod(!useFallbackMethod);
  };

  if (loading && !hasAutoSynced) return <div className="text-gray-500 text-sm">Loading quota info...</div>;
  if (error) return (
    <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded">
      {error}
      <div className="mt-2 flex space-x-4">
        <button
          onClick={() => handleSyncQuota(false)}
          className="underline text-[var(--color-primary-600)] hover:text-[var(--color-primary-800)]"
          disabled={syncing}
        >
          {syncing ? 'Syncing...' : 'Try Again'}
        </button>
        {false && (
          <button
            onClick={toggleFetchMethod}
            className="underline text-blue-500 hover:text-blue-700"
          >
            {useFallbackMethod ? 'Try Cloud Function' : 'Use Local Method'}
          </button>
        )}
      </div>
    </div>
  );
  if (!quota) return null;

  const percentUsed = Math.round((quota.count / quota.limit) * 100);
  const isNearLimit = percentUsed > 90;

  return (
    <div>
      <div className="flex justify-between items-center pb-4 border-b border-gray-200">
        <h3 className="text-lg font-medium">Entry Quota Usage</h3>
        <div className="flex items-center space-x-4">
          {useFallbackMethod && (
            <button
              onClick={toggleFetchMethod}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              {useFallbackMethod ? 'Using Local Method' : 'Using Cloud Function'}
            </button>
          )}
          <button
            onClick={() => handleSyncQuota(false)}
            disabled={syncing}
            className="text-sm text-[var(--color-primary-600)] hover:text-[var(--color-primary-800)] disabled:opacity-50"
          >
            {syncing ? 'Syncing...' : 'Sync Quota'}
          </button>
        </div>
      </div>

      <div className="pt-4">
        <div className="p-4 bg-gray-50 rounded-lg border border-purple-200">
        <div className="flex justify-between text-sm mb-1">
          <span>Progress Entries</span>
          <span className={isNearLimit ? 'text-red-600 font-medium' : ''}>
            {syncing ? (
              <span className="inline-flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-[var(--color-primary-600)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Counting...
              </span>
            ) : (
              `${quota.count} / ${quota.limit} entries`
            )}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${
              isNearLimit ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(100, percentUsed)}%` }}
          ></div>
        </div>
        {isNearLimit && (
          <p className="text-red-600 text-xs mt-1">
            You are approaching your entry limit. Consider deleting old entries.
          </p>
        )}
        {quota.count === 0 && hasAutoSynced && (
          <p className="text-blue-600 text-xs mt-1">
            No entries found. Your entries may be stored in a different location.
          </p>
        )}
        <p className="text-gray-500 text-xs mt-2">
          This represents the total number of weight and stool entries across all patients.
          {useFallbackMethod && (
            <span className="ml-1 text-yellow-600">
              (Using local estimate in development mode)
            </span>
          )}
        </p>
        </div>
      </div>
    </div>
  );
};

export default QuotaDisplay;