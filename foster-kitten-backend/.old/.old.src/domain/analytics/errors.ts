/**
 * File: errors.ts
 * Path: src/domain/analytics
 */

// src/domain/analytics/errors.ts

import { ISO8601Date, createISO8601Date } from '../shared/DateType';

/**
 * Base error class for analytics domain errors
 */
export class AnalyticsError extends Error {
  /** Unique error code */
  code: string;
  
  /** Timestamp when error occurred */
  timestamp: ISO8601Date;
  
  /** Optional context data */
  context?: Record<string, unknown>;
  
  /** Original error if this is a wrapper */
  originalError?: unknown;

  constructor(
    message: string,
    code: string,
    originalError?: unknown
  ) {
    super(message);
    this.name = 'AnalyticsError';
    this.code = code;
    this.timestamp = createISO8601Date(new Date().toISOString());
    this.originalError = originalError;
  }
}

/**
 * Error thrown when a required measurement is missing
 */
export class MissingMeasurementError extends AnalyticsError {
  constructor(
    message: string,
    originalError?: unknown
  ) {
    super(
      message, 
      'ANALYTICS_MISSING_MEASUREMENT',
      originalError
    );
    this.name = 'MissingMeasurementError';
  }
}

/**
 * Error thrown when analytics calculation fails
 */
export class CalculationError extends AnalyticsError {
  constructor(
    message: string,
    originalError?: unknown
  ) {
    super(
      message, 
      'ANALYTICS_CALCULATION_ERROR',
      originalError
    );
    this.name = 'CalculationError';
  }
}