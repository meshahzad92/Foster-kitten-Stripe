/**
 * File: dateValidation.ts
 * Path: src/domain/progress
 */

// src/domain/progress/dateValidation.ts

import { 
  createUTCDate,
  getDaysBetween,
  getCurrentUTCDate,
  isValidDateString,
  isDateInPast
} from '@/utils/dates/dateUtils';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import type { PatientProfile } from '@/domain/patient';

export enum ProgressDateErrorCode {
  INVALID_FORMAT = 'INVALID_FORMAT',
  FUTURE_DATE = 'FUTURE_DATE',
  BEFORE_BIRTH = 'BEFORE_BIRTH',
  BEFORE_SYSTEM = 'BEFORE_SYSTEM',
  MISSING_DATE = 'MISSING_DATE'
}

export class ProgressDateError extends Error {
  constructor(message: string, public code: ProgressDateErrorCode) {
    super(message);
    this.name = 'ProgressDateError';
  }
}

/**
 * Validates a date against progress domain rules
 * Returns an ISO8601Date if valid, throws ProgressDateError if not
 */
export function validateProgressDate(date: string, patient: PatientProfile): ISO8601Date {
  // Domain-level validation with business rules
  // Returns typed ISO8601Date or throws meaningful domain errors

  if (!date) {
    throw new ProgressDateError(
      'Date is required',
      ProgressDateErrorCode.MISSING_DATE
    );
  }

  if (!isValidDateString(date)) {
    throw new ProgressDateError(
      'Invalid date format. Expected YYYY-MM-DD',
      ProgressDateErrorCode.INVALID_FORMAT
    );
  }

  const entryDate = createUTCDate(date);
  const birthDate = createUTCDate(patient.dateOfBirth);

  if (!isDateInPast(entryDate)) {
    throw new ProgressDateError(
      'Entry date cannot be in the future',
      ProgressDateErrorCode.FUTURE_DATE
    );
  }

  if (getDaysBetween(birthDate, entryDate) < 0) {
    throw new ProgressDateError(
      'Entry date cannot be before birth date',
      ProgressDateErrorCode.BEFORE_BIRTH
    );
  }

  if (entryDate.getFullYear() < 2020) {
    throw new ProgressDateError(
      'Entry date cannot be before 2020',
      ProgressDateErrorCode.BEFORE_SYSTEM
    );
  }

  return createISO8601Date(date);
}

/**
 * Gets the valid date range for a patient's progress entries
 */
export function getValidDateRange(
  patient: PatientProfile
): { min: ISO8601Date; max: ISO8601Date } {
  const birthDate = createUTCDate(patient.dateOfBirth);
  const today = getCurrentUTCDate();

  // System launch date or birth date, whichever is later
  const systemLaunch = new Date(Date.UTC(2020, 0, 1, 12, 0, 0));
  const minDate = birthDate > systemLaunch ? birthDate : systemLaunch;

  return {
    min: createISO8601Date(minDate.toISOString().split('T')[0]),
    max: createISO8601Date(today.toISOString().split('T')[0])
  };
}