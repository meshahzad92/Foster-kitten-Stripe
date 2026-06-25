/**
 * File: FirestoreErrorHandler.ts
 * Path: src/api/adapters/storage/firestore/utils
 */

import { 
  FirebaseError
} from "firebase/app";
import { FirestoreError } from "firebase/firestore";

/**
 * Types of Firestore operations for better error context
 */
export enum FirestoreOperationType {
  READ = 'read',
  WRITE = 'write',
  DELETE = 'delete',
  QUERY = 'query',
  SUBSCRIBE = 'subscribe',
  INITIALIZE = 'initialize',
  CONNECT = 'connect',
  LISTEN = 'listen'
}

/**
 * Enhanced error codes for more specific error classification
 */
export enum FirestoreErrorCode {
  // Standard Firebase error codes
  PERMISSION_DENIED = 'permission-denied',
  NOT_FOUND = 'not-found',
  ALREADY_EXISTS = 'already-exists',
  CANCELLED = 'cancelled',
  UNKNOWN = 'unknown',
  INVALID_ARGUMENT = 'invalid-argument',
  DEADLINE_EXCEEDED = 'deadline-exceeded',
  RESOURCE_EXHAUSTED = 'resource-exhausted',
  INTERNAL = 'internal',
  UNAVAILABLE = 'unavailable',
  UNAUTHENTICATED = 'unauthenticated',
  ABORTED = 'aborted',
  OUT_OF_RANGE = 'out-of-range',
  UNIMPLEMENTED = 'unimplemented',
  DATA_LOSS = 'data-loss',
  
  // Custom extended error codes
  NETWORK_ERROR = 'network-error',
  INITIALIZATION_FAILED = 'initialization-failed',
  SERIALIZATION_ERROR = 'serialization-error',
  SUBSCRIPTION_ERROR = 'subscription-error',
  DOCUMENT_NOT_FOUND = 'document-not-found',
  COLLECTION_NOT_FOUND = 'collection-not-found',
  OPERATION_TIMEOUT = 'operation-timeout'
}

/**
 * Recovery suggestion for common error scenarios
 */
export interface FirestoreErrorRecovery {
  suggestion: string;
  canRetry: boolean;
  requiresAuth: boolean;
}

/**
 * Enhanced Firestore error with additional context
 */
export class FirestoreAdapterError extends Error {
  readonly code: string;
  readonly originalError?: unknown;
  readonly operation: FirestoreOperationType;
  readonly path?: string;
  readonly timestamp: Date;
  readonly recovery?: FirestoreErrorRecovery;
  readonly context: Record<string, unknown>;

  constructor({
    message,
    code = FirestoreErrorCode.UNKNOWN,
    originalError,
    operation,
    path,
    context = {}
  }: {
    message: string;
    code?: string;
    originalError?: unknown;
    operation: FirestoreOperationType;
    path?: string;
    context?: Record<string, unknown>;
  }) {
    super(message);
    this.name = 'FirestoreAdapterError';
    this.code = code;
    this.originalError = originalError;
    this.operation = operation;
    this.path = path;
    this.timestamp = new Date();
    this.context = context;
    this.recovery = this.getRecoverySuggestion();

    // Ensure proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, FirestoreAdapterError.prototype);
  }

  /**
   * Get a recovery suggestion based on the error code
   */
  private getRecoverySuggestion(): FirestoreErrorRecovery | undefined {
    switch (this.code) {
      case FirestoreErrorCode.PERMISSION_DENIED:
        return {
          suggestion: 'Check your security rules in Firebase console or ensure the user has proper authentication.',
          canRetry: false,
          requiresAuth: true
        };
      
      case FirestoreErrorCode.NOT_FOUND:
      case FirestoreErrorCode.DOCUMENT_NOT_FOUND:
      case FirestoreErrorCode.COLLECTION_NOT_FOUND:
        return {
          suggestion: 'Verify the document path is correct and the document exists.',
          canRetry: false,
          requiresAuth: false
        };
      
      case FirestoreErrorCode.NETWORK_ERROR:
      case FirestoreErrorCode.UNAVAILABLE:
        return {
          suggestion: 'Check your internet connection and try again.',
          canRetry: true,
          requiresAuth: false
        };
      
      case FirestoreErrorCode.UNAUTHENTICATED:
        return {
          suggestion: 'Your session has expired. Please log in again.',
          canRetry: false,
          requiresAuth: true
        };
      
      case FirestoreErrorCode.RESOURCE_EXHAUSTED:
        return {
          suggestion: 'You have exceeded your quota. Please try again later or upgrade your plan.',
          canRetry: true,
          requiresAuth: false
        };
      
      case FirestoreErrorCode.DEADLINE_EXCEEDED:
      case FirestoreErrorCode.OPERATION_TIMEOUT:
        return {
          suggestion: 'The operation took too long to complete. Please try again with a better connection.',
          canRetry: true,
          requiresAuth: false
        };
      
      default:
        return undefined;
    }
  }

  /**
   * Generate a detailed diagnostic message with full context
   */
  toDiagnosticString(): string {
    const details = [
      `Error: ${this.message}`,
      `Code: ${this.code}`,
      `Operation: ${this.operation}`,
      this.path ? `Path: ${this.path}` : null,
      `Timestamp: ${this.timestamp.toISOString()}`,
      this.recovery ? `Recovery: ${this.recovery.suggestion}` : null,
      Object.keys(this.context).length > 0 ? `Context: ${JSON.stringify(this.context, null, 2)}` : null,
      this.originalError ? `Original error: ${this.originalError instanceof Error ? this.originalError.message : String(this.originalError)}` : null
    ].filter(Boolean);

    return details.join('\n');
  }

  /**
   * Check if this error can be retried
   */
  canRetry(): boolean {
    return this.recovery?.canRetry ?? false;
  }

  /**
   * Check if this error is related to authentication
   */
  isAuthRelated(): boolean {
    return this.recovery?.requiresAuth ?? false;
  }
}

/**
 * Type guard to check if an error is a Firebase error
 */
function isFirebaseError(error: unknown): error is FirebaseError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    error instanceof Error
  );
}

/**
 * Main error handler class for Firestore operations
 */
export class FirestoreErrorHandler {
  /**
   * Handle a Firestore error with enhanced context
   */
  static handleError(
    error: unknown,
    operation: FirestoreOperationType,
    path?: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    // For errors that are already wrapped in our format, just return them
    if (error instanceof FirestoreAdapterError) {
      return error;
    }

    // Process Firebase errors
    if (isFirebaseError(error)) {
      return FirestoreErrorHandler.handleFirebaseError(error, operation, path, context);
    }

    // Process network-related errors
    if (error instanceof TypeError && error.message.includes('network')) {
      return new FirestoreAdapterError({
        message: 'Network error occurred while accessing Firestore',
        code: FirestoreErrorCode.NETWORK_ERROR,
        originalError: error,
        operation,
        path,
        context
      });
    }

    // Process timeout errors
    if (error instanceof Error && error.message.includes('timeout')) {
      return new FirestoreAdapterError({
        message: 'Operation timed out',
        code: FirestoreErrorCode.OPERATION_TIMEOUT,
        originalError: error,
        operation,
        path,
        context
      });
    }

    // Default error handling for unknown error types
    return new FirestoreAdapterError({
      message: error instanceof Error ? error.message : String(error),
      code: FirestoreErrorCode.UNKNOWN,
      originalError: error,
      operation,
      path,
      context
    });
  }

  /**
   * Handle a Firebase-specific error
   */
  private static handleFirebaseError(
    error: FirebaseError,
    operation: FirestoreOperationType,
    path?: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    // Enhanced error message based on the error code
    let message = error.message;
    let code = error.code.replace('firestore/', '').replace('auth/', '');

    // Specific error handling for common codes
    switch (code) {
      case 'permission-denied':
        message = `Permission denied ${path ? `at ${path}` : ''}. Check your security rules.`;
        break;
      
      case 'not-found':
        message = `Document ${path ? `at ${path}` : ''} not found.`;
        code = FirestoreErrorCode.DOCUMENT_NOT_FOUND;
        break;

      case 'unavailable':
        message = 'Firestore service is currently unavailable. Please try again later.';
        break;
        
      case 'unauthenticated':
        message = 'Authentication required. Please log in again.';
        break;
    }

    return new FirestoreAdapterError({
      message,
      code,
      originalError: error,
      operation,
      path,
      context
    });
  }

  /**
   * Create an error for a failed document retrieval
   */
  static documentNotFoundError(
    path: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    return new FirestoreAdapterError({
      message: `Document at ${path} not found`,
      code: FirestoreErrorCode.DOCUMENT_NOT_FOUND,
      operation: FirestoreOperationType.READ,
      path,
      context
    });
  }

  /**
   * Create an error for an invalid document structure
   */
  static invalidDocumentError(
    path: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    return new FirestoreAdapterError({
      message: `Document at ${path} has invalid structure`,
      code: FirestoreErrorCode.INVALID_ARGUMENT,
      operation: FirestoreOperationType.READ,
      path,
      context
    });
  }

  /**
   * Create an error for initialization failures
   */
  static initializationError(
    error: unknown,
    adapterId: string
  ): FirestoreAdapterError {
    return new FirestoreAdapterError({
      message: `Failed to initialize adapter: ${adapterId}`,
      code: FirestoreErrorCode.INITIALIZATION_FAILED,
      originalError: error,
      operation: FirestoreOperationType.INITIALIZE,
      context: { adapterId }
    });
  }

  /**
   * Create an error for subscription failures
   */
  static subscriptionError(
    error: unknown,
    path: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    return new FirestoreAdapterError({
      message: `Failed to create subscription to ${path}`,
      code: FirestoreErrorCode.SUBSCRIPTION_ERROR,
      originalError: error,
      operation: FirestoreOperationType.SUBSCRIBE,
      path,
      context
    });
  }

  /**
   * Log an error with diagnostic information
   */
  static logError(error: FirestoreAdapterError): void {
    console.error('Firestore Error:', error.toDiagnosticString());
  }
}