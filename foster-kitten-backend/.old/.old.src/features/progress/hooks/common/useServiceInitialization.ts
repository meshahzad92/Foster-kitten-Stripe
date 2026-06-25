/**
 * File: useServiceInitialization.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/useServiceInitialization.ts

import { useState, useEffect, useCallback } from 'react';

/**
 * Interface for services that require initialization
 */
export interface InitializableService {
  initialize: () => Promise<void>;
}

/**
 * Custom hook for handling service initialization with retry functionality
 * 
 * @param service The service to initialize
 * @param options Optional configuration options
 * @returns Object containing initialization state, error, and retry function
 */
export function useServiceInitialization(
  service: InitializableService,
  options?: {
    autoInitialize?: boolean; // Whether to initialize on mount (default: true)
    maxRetries?: number;      // Maximum number of auto retries (default: 0)
    retryDelay?: number;      // Delay between retries in ms (default: 2000)
  }
) {
  const {
    autoInitialize = true,
    maxRetries = 0,
    retryDelay = 2000
  } = options || {};

  const [isInitializing, setIsInitializing] = useState<boolean>(autoInitialize);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [initError, setInitError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  // Initialization function that can be called manually or triggered by retry
  const initializeService = useCallback(async () => {
    try {
      setIsInitializing(true);
      setInitError(null);
      
      await service.initialize();
      
      setIsInitialized(true);
      setIsInitializing(false);
      setRetryCount(0); // Reset retry count on success
    } catch (error) {
      console.error(`Failed to initialize service:`, error);
      setInitError(error instanceof Error ? error : new Error('Service initialization failed'));
      setIsInitializing(false);
      
      // Handle auto-retry if enabled
      if (retryCount < maxRetries) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          setIsInitializing(true);
          initializeService();
        }, retryDelay);
      }
    }
  }, [service, maxRetries, retryDelay, retryCount]);

  // Function to manually retry initialization after failure
  const retry = useCallback(() => {
    if (!isInitializing && !isInitialized) {
      setRetryCount(0); // Reset retry count for manual retry
      initializeService();
    }
  }, [isInitializing, isInitialized, initializeService]);

  // Initialize service on mount if autoInitialize is true
  useEffect(() => {
    if (autoInitialize) {
      initializeService();
    }
    
    // No cleanup needed as services stay initialized for app lifecycle
  }, [autoInitialize, initializeService]);

  return { 
    isInitializing,       // Whether service is currently initializing
    isInitialized,        // Whether service has successfully initialized
    initError,            // Error if initialization failed
    retry,                // Function to manually retry initialization
    retryCount            // Current retry attempt count
  };
}