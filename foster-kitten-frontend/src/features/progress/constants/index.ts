/**
 * File: index.ts
 * Path: src/features/progress/constants
 */

// src/features/progress/constants/index.ts

import { COMMON_ERROR_CODES, COMMON_ERROR_MESSAGES, COMMON_CONSTANTS } from './common';
import { WEIGHT_ERROR_CODES, WEIGHT_ERROR_MESSAGES, WEIGHT_CONSTANTS } from './weight';

/**
 * @deprecated Use specific imports from './weight' or './stool' instead
 */
export const PROGRESS_ERROR_CODES = {
  ...COMMON_ERROR_CODES,
  ...WEIGHT_ERROR_CODES,
} as const;

/**
 * @deprecated Use specific imports from './weight' or './stool' instead
 */
export const ERROR_MESSAGES = {
  ...COMMON_ERROR_MESSAGES,
  ...WEIGHT_ERROR_MESSAGES,
} as const;

/**
 * @deprecated Use specific imports from './weight' or './stool' instead
 */
export const PROGRESS_CONSTANTS = {
  ...COMMON_CONSTANTS,
  ...WEIGHT_CONSTANTS,
} as const;

// Re-export all constants for backward compatibility
export * from './common';
export * from './weight';