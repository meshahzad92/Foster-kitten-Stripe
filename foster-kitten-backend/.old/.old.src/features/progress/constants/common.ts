/**
 * File: common.ts
 * Path: src/features/progress/constants
 */

export const COMMON_ERROR_CODES = {
    // Entry validation errors
    INVALID_ENTRY: 'INVALID_ENTRY',
    INVALID_DATE: 'INVALID_DATE',
    INVALID_TIME: 'INVALID_TIME',
    MISSING_REQUIRED_FIELDS: 'MISSING_REQUIRED_FIELDS',
    
    // Service errors
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
    SUBSCRIPTION_ERROR: 'SUBSCRIPTION_ERROR',
    UPDATE_FAILED: 'UPDATE_FAILED',
    DELETE_FAILED: 'DELETE_FAILED'
  } as const;
  
  /**
   * Common error messages mapped to error codes
   */
  export const COMMON_ERROR_MESSAGES = {
    [COMMON_ERROR_CODES.INVALID_ENTRY]: 'Invalid entry data provided',
    [COMMON_ERROR_CODES.INVALID_DATE]: 'Invalid date format. Expected YYYY-MM-DD',
    [COMMON_ERROR_CODES.INVALID_TIME]: 'Invalid time format. Expected HH:mm',
    [COMMON_ERROR_CODES.MISSING_REQUIRED_FIELDS]: 'Required fields are missing',
    
    [COMMON_ERROR_CODES.SERVICE_UNAVAILABLE]: 'Service is currently unavailable',
    [COMMON_ERROR_CODES.SUBSCRIPTION_ERROR]: 'Error in entry subscription',
    [COMMON_ERROR_CODES.UPDATE_FAILED]: 'Failed to update entry',
    [COMMON_ERROR_CODES.DELETE_FAILED]: 'Failed to delete entry'
  } as const;
  
  /**
   * Common feature constants
   */
  export const COMMON_CONSTANTS = {
    DATE_FORMAT: 'YYYY-MM-DD',
    TIME_FORMAT: 'HH:mm',
  } as const;