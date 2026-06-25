/**
 * File: dateUtils.ts
 * Path: src/api/adapters/storage/firestore/utils
 */

// src/api/adapters/storage/firestore/utils/dateUtils.ts

import { Timestamp } from 'firebase/firestore';
import type { ISO8601Date } from '@/domain/shared/DateType';
import { createISO8601Date } from '@/domain/shared/DateType';

export const mapTimestampToISO8601 = (timestamp: Timestamp | unknown): ISO8601Date => {
  try {
    // Handle undefined/null case
    if (!timestamp) {
      return createISO8601Date(new Date().toISOString().split('T')[0]);
    }

    // If it's already a Timestamp, use it directly
    if (timestamp instanceof Timestamp) {
      const dateString = timestamp.toDate().toISOString().split('T')[0];
      return createISO8601Date(dateString);
    }
    
    // Otherwise, convert to Timestamp first
    const ensuredTimestamp = ensureTimestamp(timestamp);
    const dateString = ensuredTimestamp.toDate().toISOString().split('T')[0];
    return createISO8601Date(dateString);
  } catch (error) {
    console.error('Error converting timestamp to ISO8601:', error, timestamp);
    // Fallback to current date if conversion fails
    return createISO8601Date(new Date().toISOString().split('T')[0]);
  }
};

export const mapDateToTimestamp = (date: ISO8601Date | unknown): Timestamp => {
  try {
    // Handle undefined/null case
    if (!date) {
      return Timestamp.now();
    }

    if (typeof date === 'string') {
      return ensureTimestamp(date);
    }

    throw new Error(`Invalid date format: ${date}`);
  } catch (error) {
    console.error('Error converting date to Timestamp:', error, date);
    return Timestamp.now();
  }
};

export const ensureTimestamp = (date: unknown): Timestamp => {
  try {
    if (!date) {
      return Timestamp.now();
    }
    
    if (date instanceof Timestamp) return date;
    if (date instanceof Date) return Timestamp.fromDate(date);
    
    if (typeof date === 'string') {
      // Handle ISO 8601 date format (YYYY-MM-DD)
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const [year, month, day] = date.split('-').map(Number);
        const dateObj = new Date(Date.UTC(year, month - 1, day, 16));
        return Timestamp.fromDate(dateObj);
      }
      
      // Try parsing other string formats
      const parsed = new Date(date);
      if (!isNaN(parsed.getTime())) {
        return Timestamp.fromDate(parsed);
      }
    }
    
    throw new Error(`Unsupported date format: ${date}`);
  } catch (error) {
    console.error('Error converting to Timestamp:', error, date);
    throw error;
  }
};