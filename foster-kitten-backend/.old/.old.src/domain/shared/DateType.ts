/**
 * File: DateType.ts
 * Path: src/domain/shared
 */

// src/domain/shared/DateType.ts

import { 
  createUTCDate, 
  isValidDateString, 
  dateToString 
} from '@/utils/dates/dateUtils';
  
/**
 * Represents a date in ISO 8601 format (YYYY-MM-DD)
 * All dates in the domain layer must use this type
 */
export type ISO8601Date = string & { readonly _brand: unique symbol };
  
/**
 * Type guard using existing validation
 */
export const isISO8601Date = (value: unknown): value is ISO8601Date => {
  if (typeof value !== 'string') return false;
  return isValidDateString(value);
};
  
/**
 * Creates a validated ISO8601Date using existing UTC handling
 */
export const createISO8601Date = (date: string | Date): ISO8601Date => {
  const utcDate = typeof date === 'string' ? createUTCDate(date) : date;
  return dateToString(utcDate) as ISO8601Date;
};