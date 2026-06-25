/**
 * File: dateUtils.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/dateUtils.ts

import { 
  createUTCDate,
  formatDateForDisplay,
  dateToString,
  isValidDateString
} from '@/utils/dates/dateUtils';
import { ISO8601Date } from '@/domain/shared/DateType';
import { 
  validateProgressDate,
  ProgressDateError,
  ProgressDateErrorCode 
} from '@/domain/progress/dateValidation';
import type { UIDateString } from '@/types/core/progress';
import type { PatientProfile } from '@/domain/patient';
import { PROGRESS_ERROR_CODES, ERROR_MESSAGES } from '@features/progress/constants';

/**
 * Validates and formats a date string for UI input
 * Returns a UI string date in YYYY-MM-DD format
 */
export const validateAndFormatDate = (date: string): UIDateString => {
  if (!isValidDateString(date)) {
    try {
      const parsedDate = createUTCDate(date);
      return dateToString(parsedDate) as UIDateString;
    } catch (error) {
      console.error('Error parsing date:', error);
      return date as UIDateString;
    }
  }
  return date as UIDateString;
};

/**
 * Converts domain ISO8601Date to UI date string
 */
export const domainToUIDate = (date: ISO8601Date): UIDateString => {
  return date as UIDateString;  // Safe since both are YYYY-MM-DD format
};

/**
 * Converts UI date to domain date with full validation
 * Throws UI-friendly error messages
 */
export const uiToDomainDate = (date: UIDateString, patient: PatientProfile): ISO8601Date => {
  try {
    return validateProgressDate(date, patient);
  } catch (error) {
    if (error instanceof ProgressDateError) {
      // Map domain error codes to UI error codes
      const uiErrorCode = mapErrorCode(error.code);
      throw new Error(ERROR_MESSAGES[uiErrorCode]);
    }
    throw error;
  }
};

/**
 * Formats a date for progress entry display
 */
export const formatProgressDate = (date: UIDateString): string => {
  const utcDate = createUTCDate(date);
  return formatDateForDisplay(utcDate, 'short');
};

/**
 * Maps domain error codes to UI error codes
 */
function mapErrorCode(domainCode: ProgressDateErrorCode): keyof typeof PROGRESS_ERROR_CODES {
  switch (domainCode) {
    case ProgressDateErrorCode.INVALID_FORMAT:
    case ProgressDateErrorCode.MISSING_DATE:
      return 'INVALID_DATE';
    case ProgressDateErrorCode.FUTURE_DATE:
      return 'INVALID_DATE';
    case ProgressDateErrorCode.BEFORE_BIRTH:
      return 'INVALID_DATE';
    case ProgressDateErrorCode.BEFORE_SYSTEM:
      return 'INVALID_DATE';
    default:
      return 'INVALID_DATE';
  }
}