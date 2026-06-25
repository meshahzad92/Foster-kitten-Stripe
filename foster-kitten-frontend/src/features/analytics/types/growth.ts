/**
 * File: growth.ts
 * Path: src/features/analytics/types
 */

// src/features/analytics/types/growth.ts

import { createUTCDate } from "@/utils/dates/dateUtils";
import type { WeightEntry } from '@/features/analytics/types/analytics';
import type { UIDateString } from '@/types/core/progress';

export type ChartDataPoint = {
  date: number; // Unix timestamp for chart
  weight: number;
  weightUnit?: 'oz' | 'g'; // Added to support unit conversion
  originalWeight?: number; // Original weight before unit conversion
  originalUnit?: 'oz' | 'g'; // Original unit before conversion
};

/**
 * Formats age in days into a human-readable string
 */
export const formatAge = (ageInDays: number): string => {
  if (ageInDays < 7) return `${ageInDays} days`;
  if (ageInDays < 56) {
      const weeks = Math.floor(ageInDays / 7);
      const days = ageInDays % 7;
      return days === 0 ? `${weeks} weeks` : `${weeks} weeks and ${days} days`;
  }

  // 12 weeks and above
  const months = Math.floor(ageInDays / 30);
  const remainingDays = ageInDays % 30;
  const weeks = Math.floor(remainingDays / 7);
  const days = remainingDays % 7;

  let result = `${months} mos`;
  if (weeks) result += `, ${weeks} wks`;
  if (days) result += `, ${days} days`;
  return result;
};

/**
 * Formats a date with the number of days in care
 */
export const formatDaysInCare = (startDate: UIDateString): string => {
  if (!startDate) return 'N/A';

  try {
    const start = createUTCDate(startDate);
    const now = new Date();
    const daysInCare = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    return `${new Date(startDate).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })} (${daysInCare} days)`;
  } catch (error) {
    console.error('Error formatting days in care:', error);
    return startDate.toString();
  }
};

/**
 * Formats weight data entries for chart display
 * Converts dates to timestamps and ensures proper sorting
 */
export const formatWeightData = (weightEntries?: WeightEntry[]): ChartDataPoint[] => {
  if (!weightEntries?.length) return [];
  
  try {
    return weightEntries.map((entry) => ({
      // Use createUTCDate to ensure consistent UTC handling
      date: createUTCDate(entry.date).getTime(),
      weight: entry.weight
    })).sort((a, b) => a.date - b.date);
  } catch (error) {
    console.error('Error formatting weight data:', error);
    return [];
  }
};

/**
 * Calculates weight change between current and previous measurements
 */
export const calculateWeightChange = (
  currentWeight: number, 
  previousWeight: number | null | undefined
): { value: number; percentage: number } => {
  if (!previousWeight || typeof previousWeight !== 'number') {
    return { value: 0, percentage: 0 };
  }
  
  const value = currentWeight - previousWeight;
  const percentage = previousWeight > 0 
    ? ((currentWeight - previousWeight) / previousWeight) * 100
    : 0;
    
  return { 
    value: parseFloat(value.toFixed(2)),
    percentage: parseFloat(percentage.toFixed(2))
  };
};

/**
 * Determines if a weight indicates growth concern based on age
 * @returns 'normal' | 'low' | 'high'
 */
export const evaluateWeightStatus = (
  weight: number, 
  ageInDays: number, 
  expectedWeightRange: { min: number; max: number }
): 'normal' | 'low' | 'high' => {
  if (weight < expectedWeightRange.min) return 'low';
  if (weight > expectedWeightRange.max) return 'high';
  return 'normal';
};