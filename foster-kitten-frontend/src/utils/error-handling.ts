/**
 * File: error-handling.ts
 * Path: src/utils
 */

// src/utils/error-handling.ts

import React from 'react';
import { 
  APIError, 
  isFirebaseError, 
  handleFirebaseError 
} from '@/types/firebase';

export interface ErrorHandlerOptions {
  defaultMessage?: string;
  logError?: boolean;
  code?: string;
}

export function handleError(
  error: unknown, 
  options: ErrorHandlerOptions = {}
): APIError {
  const {
    defaultMessage = 'An unexpected error occurred',
    logError = true
  } = options;

  if (logError) {
    console.error('Error caught:', error);
  }

  if (error instanceof APIError) {
    return error;
  }

  if (isFirebaseError(error)) {
    return handleFirebaseError(error);
  }

  if (error instanceof Error) {
    return new APIError({
      code: options.code || 'unknown',
      message: error.message,
      name: error.name || 'Error',
      originalError: error
    });
  }

  return new APIError({
    code: options.code || 'unknown',
    message: defaultMessage,
    name: 'Error',
    originalError: error
  });
}

export function createErrorHandler(options: ErrorHandlerOptions = {}) {
  return (error: unknown) => handleError(error, options);
}

export function useErrorHandler(options: ErrorHandlerOptions = {}) {
  return React.useCallback(
    (error: unknown) => handleError(error, options),
    [options]
  );
}