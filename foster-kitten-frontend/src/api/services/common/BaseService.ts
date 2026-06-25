/**
 * File: BaseService.ts
 * Path: src/api/services/common
 */

// src/api/services/common/BaseService.ts

import type { ISO8601Date } from '@/domain/shared/DateType';
import { createISO8601Date } from '@/domain/shared/DateType';
import { auth } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';

/**
 * Interface for service response objects
 */
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: ServiceError;
  timestamp: ISO8601Date;
}

/**
 * Interface for service error information
 */
export interface ServiceError {
  code: string;
  message: string;
  timestamp: ISO8601Date;
}

/**
 * Base class for all service implementations
 * Provides common functionality for initialization, auth state management,
 * error handling, and response formatting.
 */
export abstract class BaseService {
  protected initialized = false;
  private initPromise: Promise<void> | null = null;
  private authStateUnsubscribe: (() => void) | null = null;
 
  /**
   * Create a new service instance
   * @param serviceName Name of the service for logging purposes
   */
  protected constructor(protected readonly serviceName: string) {
    // Set up auth state change listener
    this.authStateUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in, try initializing if not already
        if (!this.initialized) {
          this.initialize().catch(error => {
            console.warn(`${this.serviceName} failed to initialize after auth state changed:`, error);
          });
        }
      } else {
        // User is signed out, mark as uninitialized
        this.initialized = false;
      }
    });
  }

  /**
   * Initialize the service with promise caching to prevent multiple concurrent initializations
   */
  public async initialize(): Promise<void> {
    // Return existing promise if already initializing
    if (this.initPromise) {
      return this.initPromise;
    }
    
    // Already initialized
    if (this.initialized) {
      return Promise.resolve();
    }
    
    // Create and store the initialization promise
    this.initPromise = (async () => {
      try {
        // Check authentication status before initializing
        if (!auth.currentUser) {
          console.info(`${this.serviceName} initialization deferred - authentication required`);
          return;
        }
       
        await this.initializeService();
        this.initialized = true;
        console.debug(`${this.serviceName} initialized successfully`);
      } catch (error) {
        console.error(`${this.serviceName} initialization failed:`, error);
        
        // Don't rethrow authentication errors, just defer initialization
        if (this.isAuthError(error)) {
          console.info(`${this.serviceName} initialization deferred - authentication required`);
          return;
        }
        
        throw this.handleError(error);
      } finally {
        this.initPromise = null; // Reset so it can be retried
      }
    })();
    
    return this.initPromise;
  }

  /**
   * Check if the service is initialized
   */
  public isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Check the health of the service
   * @returns Promise resolving to true if the service is healthy, false otherwise
   */
  public abstract healthCheck(): Promise<boolean>;
 
  /**
   * Initialize the service
   * This method should be implemented by subclasses
   */
  protected abstract initializeService(): Promise<void>;

  /**
   * Handle an error by standardizing its format
   * @param error The error to handle
   * @returns A standardized Error object
   */
  protected handleError(error: unknown): Error {
    if (this.isAuthError(error)) {
      // If this is an auth error, mark service as uninitialized
      this.initialized = false;
    }
    
    console.error(`${this.serviceName} error:`, error);
    return error instanceof Error ? error : new Error(String(error));
  }

  /**
   * Check if an error is an authentication error
   * @param error The error to check
   * @returns True if the error is related to authentication, false otherwise
   */
  private isAuthError(error: unknown): boolean {
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase();
      return errorMessage.includes('permission') || 
        errorMessage.includes('unauthorized') || 
        errorMessage.includes('unauthenticated') ||
        errorMessage.includes('not authenticated');
    }
    return false;
  }

  /**
   * Ensure the service is initialized
   * This method can be overridden by subclasses to implement different behavior
   * Default implementation will throw an error if not initialized
   */
  protected ensureInitialized(): void {
    if (!auth.currentUser) {
      throw new Error(`${this.serviceName} requires authentication`);
    }
    
    if (!this.initialized) {
      throw new Error(`${this.serviceName} is not initialized`);
    }
  }

  /**
   * Create a successful service response
   * @param data The data to include in the response
   * @returns A successful service response
   */
  protected createSuccessResponse<T>(data: T): ServiceResponse<T> {
    return {
      success: true,
      data,
      timestamp: createISO8601Date(new Date())
    };
  }

  /**
   * Create an error service response
   * @param error The error to include in the response
   * @returns An error service response
   */
  protected createErrorResponse<T>(error: Error): ServiceResponse<T> {
    const timestamp = createISO8601Date(new Date());
    return {
      success: false,
      error: {
        code: error.name,
        message: error.message,
        timestamp
      },
      timestamp
    };
  }
  
  /**
   * Clean up event listeners when service is no longer needed
   * Should be called when the service is no longer needed
   */
  public dispose(): void {
    if (this.authStateUnsubscribe) {
      this.authStateUnsubscribe();
      this.authStateUnsubscribe = null;
    }
  }
}

/**
 * Base error for service operations
 */
export class ServiceOperationError extends Error {
  code: string;
  timestamp: ISO8601Date;
  context?: Record<string, unknown>;
  originalError?: unknown;

  constructor(
    service: string,
    message: string,
    code: string,
    originalError?: unknown
  ) {
    super(message);
    this.name = `${service}Error`;
    this.code = code;
    this.timestamp = createISO8601Date(new Date().toISOString());
    this.originalError = originalError;
  }
}