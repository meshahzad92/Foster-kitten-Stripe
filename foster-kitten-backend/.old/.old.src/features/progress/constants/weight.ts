/**
 * File: weight.ts
 * Path: src/features/progress/constants
 */

// src/features/progress/constants/weight.ts

import { COMMON_ERROR_CODES, COMMON_ERROR_MESSAGES, COMMON_CONSTANTS } from './common';

/**
 * Weight-specific error codes
 */
export const WEIGHT_ERROR_CODES = {
  ...COMMON_ERROR_CODES,
  INVALID_WEIGHT: 'INVALID_WEIGHT',
  // Removed INVALID_WEIGHT_UNIT as users cannot select invalid units in the UI
} as const;

/**
 * Weight-specific error messages
 */
export const WEIGHT_ERROR_MESSAGES = {
  ...COMMON_ERROR_MESSAGES,
  [WEIGHT_ERROR_CODES.INVALID_WEIGHT]: 'Weight must be a positive number',
} as const;

/**
 * Weight-specific constants
 */
export const WEIGHT_CONSTANTS = {
  ...COMMON_CONSTANTS,
  WEIGHT_UNITS: {
    OUNCES: 'oz',
    GRAMS: 'g'
  },
  
  // Thresholds for weight change significance
  WEIGHT_CHANGE_THRESHOLDS: {
    SIGNIFICANT_CHANGE_PERCENT: 5,
    WARNING_CHANGE_PERCENT: 10
  }
} as const;