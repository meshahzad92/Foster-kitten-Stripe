/**
 * File: responses.ts
 * Path: src/types/shared
 */

// src/types/shared/responses.ts

import type { ISO8601Date } from '@/domain/shared/DateType';
import type { ServiceError } from '@/api/services/common/BaseService';
import type { Timestamp, FieldValue } from 'firebase/firestore';

/**
 * Enhanced error information with recovery suggestions
 */
export interface EnhancedServiceError {
  /**
   * Error code
   */
  code: string;

  /**
   * Error message
   */
  message: string;

  /**
   * Optional recovery suggestion
   */
  recovery?: string;

  /**
   * Whether the operation can be retried
   */
  canRetry?: boolean;

  /**
   * Whether authentication is required to resolve the error
   */
  requiresAuth?: boolean;
}

/**
 * Standard service response wrapper
 * Provides consistent error handling and response format across services
 */
export interface ServiceResponse<T> {
  /**
   * Whether the operation was successful
   */
  success: boolean;

  /**
   * The data returned by the operation
   */
  data: T;

  /**
   * Error information, if any
   */
  error?: EnhancedServiceError;

  /**
   * Metadata associated with the response
   */
  meta?: Record<string, any>;
}

/**
 * Create a service response object
 * 
 * @param data The data to include in the response
 * @param options Optional response options
 * @returns A ServiceResponse object
 */
export function createServiceResponse<T>(
  data: T,
  options: Partial<Omit<ServiceResponse<T>, 'data'>> = {}
): ServiceResponse<T> {
  return {
    success: options.success !== undefined ? options.success : true,
    data,
    error: options.error,
    meta: options.meta
  };
}

/**
 * Type guard to check if a response contains an error
 */
export function isErrorResponse<T>(
  response: ServiceResponse<T>
): response is ServiceResponse<T> & { error: EnhancedServiceError } {
  return !response.success && response.error !== undefined;
}

/**
 * Type guard to check if a response contains a recoverable error
 */
export function isRecoverableError<T>(
  response: ServiceResponse<T>
): response is ServiceResponse<T> & { error: EnhancedServiceError & { recovery: string } } {
  return isErrorResponse(response) && response.error.recovery !== undefined;
}

/**
 * Type guard to check if a response contains a retryable error
 */
export function isRetryableError<T>(
  response: ServiceResponse<T>
): response is ServiceResponse<T> & { error: EnhancedServiceError & { canRetry: true } } {
  return isErrorResponse(response) && response.error.canRetry === true;
}

/**
 * Type to handle Firebase Timestamp fields
 */
export interface TimestampedData {
  createdAt?: Timestamp | FieldValue;
  updatedAt?: Timestamp | FieldValue;
}

/**
 * Utility type to add timestamp fields to any type
 */
export type WithTimestamps<T> = T & TimestampedData;

/**
 * Base measurement quality metrics
 */
export interface MeasurementQuality {
  totalRecords: number;
  averageMeasurementGap: number;
  lastMeasurementAge: number;
  daysTracked: number;
}