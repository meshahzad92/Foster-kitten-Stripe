/**
 * File: dateUtils.ts
 * Path: src/utils/dates
 */

// src/utils/dates/dateUtils.ts

/**
 * Core date manipulation and formatting utilities for the application.
 * All dates are handled in UTC to ensure consistent behavior across timezones.
 */

/**
 * Creates a UTC date object normalized to noon to avoid timezone boundary issues
 */
export const createUTCDate = (dateString: string): Date => {
  if (!dateString) {
    throw new Error('Invalid date: dateString is required');
  }
  
  // Handle ISO format
  if (dateString.includes('T')) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error(`Invalid date format: ${dateString}`);
    }
    return new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      12, 0, 0
    ));
  }

  // Handle YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [yearStr, monthStr, dayStr] = dateString.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10) - 1;
    const day = parseInt(dayStr, 10);

    if (!isValidDateComponents(year, month, day)) {
      throw new Error(`Invalid date components in: ${dateString}`);
    }
    
    return new Date(Date.UTC(year, month, day, 12, 0, 0));
  }

  // Try parsing other formats
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Unsupported date format: ${dateString}`);
  }

  return new Date(Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12, 0, 0
  ));
};

/**
 * Validates individual date components
 */
function isValidDateComponents(year: number, month: number, day: number): boolean {
  if (month < 0 || month > 11 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return false;
  }

  const date = new Date(year, month, day);
  return date.getFullYear() === year && 
         date.getMonth() === month && 
         date.getDate() === day;
}

/**
 * Converts a Date object to YYYY-MM-DD format in local timezone
 */
export const dateToString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Gets the current UTC date normalized to noon
 */
export const getCurrentUTCDate = (): Date => {
  const now = new Date();
  // Use local date components but create a UTC date
  return new Date(Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    12, 0, 0
  ));
};

/**
 * Gets the current time in HH:mm format based on local timezone
 */
export const getCurrentTime = (): string => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Calculates the number of days between two dates
 */
export const getDaysBetween = (date1: Date, date2: Date): number => {
  return Math.floor((date2.getTime() - date1.getTime()) / (1000 * 60 * 60 * 24));
};

/**
 * Calculates age in days from a date of birth
 */
export const calculateAgeInDays = (dob: string | Date): number => {
  const birthDate = typeof dob === 'string' ? createUTCDate(dob) : dob;
  const now = getCurrentUTCDate();
  return getDaysBetween(birthDate, now);
};

/**
 * Formats age display for kittens based on their age in days
 */
export const formatAge = (ageInDays: number): string => {
  if (ageInDays < 7) return `${ageInDays} days`;
  if (ageInDays < 84) { // Under 12 weeks
    const weeks = Math.floor(ageInDays / 7);
    const days = ageInDays % 7;
    return days === 0 ? `${weeks} weeks` : `${weeks} weeks, ${days} days`;
  }
  
  // 12 weeks and above
  const months = Math.floor(ageInDays / 30);
  const remainingDays = ageInDays % 30;
  const weeks = Math.floor(remainingDays / 7);
  const days = remainingDays % 7;

  const parts: string[] = [];
  if (months) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
  if (weeks) parts.push(`${weeks} ${weeks === 1 ? 'week' : 'weeks'}`);
  if (days) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  
  return parts.join(', ');
};

/**
 * Formats a date consistently for display
 */
export const formatDate = (
  date: Date, 
  options: Intl.DateTimeFormatOptions = {}
): string => {
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    ...options
  });
};

/**
 * Format a date with predefined options
 */
export const formatDateForDisplay = (
  date: Date | string,
  format: 'short' | 'full' = 'short'
): string => {
  const utcDate = typeof date === 'string' ? createUTCDate(date) : date;
  
  const options: Intl.DateTimeFormatOptions = format === 'short' 
    ? { month: 'short', day: 'numeric' }
    : { month: 'long', day: 'numeric', year: 'numeric' };

  return formatDate(utcDate, options);
};

/**
 * Validates if a string is a proper date in YYYY-MM-DD format
 */
export const isValidDateString = (dateString: string): boolean => {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;
  
  const [year, month, day] = dateString.split('-').map(Number);
  return isValidDateComponents(year, month - 1, day);
};

/**
 * Validates if a string is in HH:mm time format
 */
export const isValidTimeString = (time: string): boolean => {
  return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
};

/**
 * Type guard to check if a value is a Date object
 */
export const isDate = (value: unknown): value is Date => {
  return value instanceof Date && !isNaN(value.getTime());
};

/**
 * Checks if a date is in the past
 */
export const isDateInPast = (date: Date): boolean => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);
  return compareDate <= now;
};