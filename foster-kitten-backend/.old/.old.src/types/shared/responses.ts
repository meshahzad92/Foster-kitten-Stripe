/**
 * File: responses.ts
 * Path: src/types/shared
 */

// src/types/shared/responses.ts

import type { ISO8601Date } from '@/domain/shared/DateType';
import type { ServiceError } from '@/api/services/common/BaseService';
import type { Timestamp, FieldValue } from 'firebase/firestore';

/**
 * Base service response type used across the application
 */
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: ServiceError;
  timestamp: ISO8601Date;
}

/**
 * Type guard to check if a response contains an error
 */
export function isErrorResponse<T>(
  response: ServiceResponse<T>
): response is ServiceResponse<T> & { error: ServiceError } {
  return !response.success && response.error !== undefined;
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