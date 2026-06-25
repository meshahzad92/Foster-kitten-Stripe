/**
 * File: kittenDateValidation.ts
 * Path: src/features/patient-records/utils
 */

// src/features/patient-records/utils/kittenDateValidation.ts

import { isValidDateString } from '@/utils/dates/dateUtils';

/**
 * Maximum age for kittens in years (15 years)
 */
const MAX_KITTEN_AGE_YEARS = 15;

/**
 * Validates a date of birth for a kitten
 * @param dateOfBirth The date of birth string (YYYY-MM-DD)
 * @returns An error message or undefined if valid
 */
export const validateDateOfBirth = (dateOfBirth: string): string | undefined => {
  if (!dateOfBirth) {
    return 'Date of birth is required';
  }

  if (!isValidDateString(dateOfBirth)) {
    return 'Invalid date format';
  }

  const dobDate = new Date(dateOfBirth);
  const today = new Date();
  
  // Check if date is in the future
  if (dobDate > today) {
    return 'Date of birth cannot be in the future';
  }

  // Check if date is too far in the past
  const maxPastDate = new Date();
  maxPastDate.setFullYear(today.getFullYear() - MAX_KITTEN_AGE_YEARS);
  
  if (dobDate < maxPastDate) {
    return `Date of birth cannot be more than ${MAX_KITTEN_AGE_YEARS} years ago`;
  }

  return undefined;
};

/**
 * Validates an intake date for a kitten
 * @param intakeDate The intake date string (YYYY-MM-DD)
 * @param dateOfBirth The date of birth string (YYYY-MM-DD)
 * @returns An error message or undefined if valid
 */
export const validateIntakeDate = (intakeDate: string, dateOfBirth: string): string | undefined => {
  if (!intakeDate) {
    return 'Intake date is required';
  }

  if (!isValidDateString(intakeDate)) {
    return 'Invalid date format';
  }

  const intakeDateTime = new Date(intakeDate);
  const today = new Date();
  
  // Check if date is in the future
  if (intakeDateTime > today) {
    return 'Intake date cannot be in the future';
  }

  // Check if intake date is before date of birth
  if (dateOfBirth && isValidDateString(dateOfBirth)) {
    const dobDate = new Date(dateOfBirth);
    if (intakeDateTime < dobDate) {
      return 'Intake date cannot be before date of birth';
    }
  }

  return undefined;
};

/**
 * Validate date formats and relationships for a kitten
 * @param dateOfBirth Date of birth (YYYY-MM-DD)
 * @param intakeDate Intake date (YYYY-MM-DD)
 * @returns Object with validation errors for each field
 */
export const validateKittenDates = (dateOfBirth: string, intakeDate: string) => {
  return {
    dateOfBirth: validateDateOfBirth(dateOfBirth),
    intakeDate: validateIntakeDate(intakeDate, dateOfBirth)
  };
};