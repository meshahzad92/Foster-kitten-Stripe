/**
 * File: safeSubscription.ts
 * Path: src/api/adapters/storage/firestore/utils
 */

import type { IStorageAdapter } from '@/api/interfaces/storage/IStorageAdapter';
import type { PatientId } from '@/domain/patient';

/**
 * Creates a subscription that safely handles adapter initialization
 * This ensures the adapter is properly initialized before setting up Firestore listeners
 * 
 * @param adapter The storage adapter instance
 * @param userId User ID for the query 
 * @param patientId Patient ID for the query
 * @param subscribeFunction The original subscription function to call after initialization
 * @param callback Function to call with the data updates
 * @param onError Optional error handler
 * @returns Unsubscribe function
 */
export function createInitializedSubscription<T, A extends IStorageAdapter>(
  adapter: A,
  userId: string,
  patientId: PatientId | string,
  subscribeFunction: (
    userId: string,
    patientId: PatientId | string,
    callback: (entries: T[]) => void,
    onError?: (error: Error) => void
  ) => () => void,
  callback: (entries: T[]) => void,
  onError?: (error: Error) => void
): () => void {
  // First, create a wrapper to handle errors during initialization
  const handleError = (error: unknown) => {
    if (onError) {
      onError(error instanceof Error ? error : new Error(`Subscription error: ${String(error)}`));
    }
  };

  // Set up state for the subscription
  let unsubscribe: (() => void) | null = null;
  let hasErrored = false;
  let initializing = false;

  // Create a function to clean up the subscription
  const cleanup = () => {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };

  // Create a function to set up the subscription after initialization
  const setupSubscription = () => {
    if (hasErrored) return;

    try {
      // Set up the real subscription now that we're initialized
      unsubscribe = subscribeFunction(
        userId,
        patientId,
        callback,
        handleError
      );
    } catch (error) {
      hasErrored = true;
      handleError(error);
    }
  };

  // Start the initialization process
  if (!adapter.isInitialized?.() && !initializing) {
    initializing = true;
    
    // Handle adapter initialization with proper error handling
    if ('initialize' in adapter && typeof adapter.initialize === 'function') {
      adapter.initialize()
        .then(() => {
          initializing = false;
          setupSubscription();
        })
        .catch(error => {
          initializing = false;
          hasErrored = true;
          handleError(error);
        });
    } else {
      // If there's no initialize method, assume it's already initialized
      initializing = false;
      setupSubscription();
    }
  } else {
    // If already initialized, set up subscription right away
    setupSubscription();
  }

  // Return a function to unsubscribe
  return () => {
    cleanup();
  };
}