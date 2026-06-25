/**
 * File: index.ts
 * Path: src/types/firebase
 */

// src/types/firebase/index.ts

import { 
    Timestamp, 
    DocumentData, 
    QueryDocumentSnapshot, 
    FieldValue 
  } from 'firebase/firestore';
  import { FirebaseError as OriginalFirebaseError } from 'firebase/app';
  
  // Base Firebase document interface
  export interface FirebaseDocument {
    id: string;
    createdAt: Timestamp | FieldValue;
    updatedAt: Timestamp | FieldValue;
  }
  
  export type FirestoreDocument<T> = QueryDocumentSnapshot<T & DocumentData>;
  
  // Error Types
  export interface EnhancedFirebaseError extends OriginalFirebaseError {
    storageError?: unknown;
    originalError?: unknown;
  }
  
  export interface APIErrorData {
    code: string;
    message: string;
    name: string;
    originalError?: unknown;
  }
  
  // Custom Error Classes
  export class APIError extends Error {
    code: string;
    originalError?: unknown;
  
    constructor(data: APIErrorData) {
      super(data.message);
      this.name = 'APIError';
      this.code = data.code;
      this.originalError = data.originalError;
    }
  }
  
  export class AuthorizationError extends APIError {
    constructor(message: string) {
      super({
        code: 'auth/permission-denied',
        message,
        name: 'AuthorizationError'
      });
      this.name = 'AuthorizationError';
    }
  }
  
  export class NotFoundError extends APIError {
    constructor(message: string) {
      super({
        code: 'not-found',
        message,
        name: 'NotFoundError'
      });
      this.name = 'NotFoundError';
    }
  }
  
  // Type Guards
  export function isFirebaseError(error: unknown): error is EnhancedFirebaseError {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      'message' in error &&
      error instanceof Error
    );
  }
  
  // Error Handling
  export function handleFirebaseError(error: EnhancedFirebaseError): APIError {
    switch (error.code) {
      case 'permission-denied':
      case 'auth/permission-denied':
        return new AuthorizationError(error.message);
        
      case 'not-found':
      case 'auth/user-not-found':
        return new NotFoundError(error.message);
        
      default:
        return new APIError({
          code: error.code,
          message: error.message,
          name: 'APIError',
          originalError: error
        });
    }
  }
  
  // Re-export Firebase types we're using
  export type { 
    Timestamp,
    DocumentData,
    QueryDocumentSnapshot,
    FieldValue
  };