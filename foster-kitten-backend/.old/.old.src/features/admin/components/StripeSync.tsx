/**
 * File: StripeSync.tsx
 * Path: src/features/admin/components
 */

// src/features/admin/components/StripeSync.tsx

import React, { useState } from 'react';
import { auth } from '@/config/firebase';
import { Loader2 } from 'lucide-react';

interface SyncResults {
  customersProcessed: number;
  subscriptionsFound: number;
  usersMatched: number;
  usersUpdated: number;
  errors: Array<any>;
  missingUsers: Array<any>;
  updatedUsers: Array<any>;
}

const StripeSync: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SyncResults | null>(null);
  const [isDryRun, setIsDryRun] = useState(true);

  const runSync = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    
    try {
      // Make sure we have a user and can get a token
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const token = await user.getIdToken(true);
      
      // Determine the API URL based on environment
      const apiUrl = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? `http://localhost:5001/foster-kitten-tracker/us-central1/syncStripeSubscriptions?dryRun=${isDryRun}`
        : `https://us-central1-foster-kitten-tracker.cloudfunctions.net/syncStripeSubscriptions?dryRun=${isDryRun}`;
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error('Error syncing Stripe subscriptions:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Stripe Subscription Sync
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">
          Synchronize Stripe subscription data with Firebase user documents
        </p>
      </div>
      
      <div className="px-4 py-5 sm:p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md">
            {error}
          </div>
        )}
        
        <div className="flex items-center mb-4">
          <input
            id="dryRunToggle"
            type="checkbox"
            checked={isDryRun}
            onChange={() => setIsDryRun(!isDryRun)}
            className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
          />
          <label htmlFor="dryRunToggle" className="ml-2 block text-sm text-gray-700">
            Dry Run (Preview changes without applying them)
          </label>
        </div>
        
        <button
          onClick={runSync}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
              Syncing...
            </>
          ) : (
            'Sync Stripe Subscriptions'
          )}
        </button>
        
        {results && (
          <div className="mt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              {isDryRun ? 'Sync Preview Results' : 'Sync Results'}
            </h4>
            
            <div className="bg-gray-50 p-4 rounded-md">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Customers Processed</dt>
                  <dd className="mt-1 text-sm text-gray-900">{results.customersProcessed}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Subscriptions Found</dt>
                  <dd className="mt-1 text-sm text-gray-900">{results.subscriptionsFound}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Users Matched</dt>
                  <dd className="mt-1 text-sm text-gray-900">{results.usersMatched}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Users Updated</dt>
                  <dd className="mt-1 text-sm text-gray-900">{results.usersUpdated}</dd>
                </div>
              </dl>
              
              {results.errors.length > 0 && (
                <div className="mt-6">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Errors</h5>
                  <div className="max-h-32 overflow-y-auto bg-white p-2 rounded border border-red-200">
                    <pre className="text-xs text-red-600 whitespace-pre-wrap">
                      {JSON.stringify(results.errors, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
              
              {results.updatedUsers.length > 0 && (
                <div className="mt-6">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">
                    Updated Users ({results.updatedUsers.length})
                  </h5>
                  <div className="max-h-64 overflow-y-auto bg-white p-2 rounded border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User ID
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Plan
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {results.updatedUsers.map((user, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.userId.slice(0, 10)}...
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.email}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.planId}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-xs">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {results.missingUsers.length > 0 && (
                <div className="mt-6">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">
                    Missing Users ({results.missingUsers.length})
                  </h5>
                  <div className="max-h-32 overflow-y-auto bg-white p-2 rounded border border-yellow-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer ID
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Subscriptions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {results.missingUsers.map((user, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.email}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.customerId}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                              {user.subscriptionCount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StripeSync;