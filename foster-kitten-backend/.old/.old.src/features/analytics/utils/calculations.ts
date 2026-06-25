/**
 * File: calculations.ts
 * Path: src/features/analytics/utils
 */

// src/features/analytics/utils/calculations.ts

import type { Patient } from '../../../types/core/patient';
import type { WeightEntry } from '@/features/analytics/types/analytics';
import type { MeasurementQuality } from '@/types/shared/responses';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * Calculate age in days from date of birth
 */
export const calculateAge = (patient: Patient): number => {
  if (!patient?.dateOfBirth) return 0;
  const dob = new Date(patient.dateOfBirth);
  const now = new Date();
  return Math.floor((now.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
};

/**
 * Calculate average daily weight change across all measurements
 */
export const calculateAverageChange = (weights: WeightEntry[]): number => {
  if (weights.length < 2) return 0;
  
  const changes = weights.slice(1).map((entry, index) => {
    const prevEntry = weights[index];
    const currentDate = createUTCDate(entry.date);
    const prevDate = createUTCDate(prevEntry.date);
    const daysDiff = (currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
    const weightDiff = prevEntry.weight - entry.weight;
    return weightDiff / daysDiff;
  });
  
  return changes.reduce((a, b) => a + b, 0) / changes.length;
};

/**
 * Calculate quality metrics for weight measurements
 */
export const calculateMeasurementQuality = (weightEntries: WeightEntry[]): MeasurementQuality => {
  if (weightEntries.length < 2) {
    return {
      totalRecords: weightEntries.length,
      averageMeasurementGap: 0,
      lastMeasurementAge: 0,
      daysTracked: 0,
    };
  }

  // Calculate current date in UTC
  const now = new Date();
  const utcNow = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    12, 0, 0
  );

  // Calculate gaps between measurements
  const gaps = weightEntries.slice(1).map((entry, index) => {
    const prevEntry = weightEntries[index];
    const currentDate = createUTCDate(entry.date);
    const prevDate = createUTCDate(prevEntry.date);
    return (currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
  });

  // Add gap from last measurement to current date
  const lastDate = createUTCDate(weightEntries[0].date);
  const lastMeasurementAge = (utcNow - lastDate.getTime()) / (1000 * 60 * 60 * 24);
  gaps.push(lastMeasurementAge);

  // Calculate first-to-current date total duration
  const firstDate = createUTCDate(weightEntries[weightEntries.length - 1].date);
  const daysTracked = Math.floor((utcNow - firstDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Calculate average gap including current gap
  const averageMeasurementGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;

  return {
    totalRecords: weightEntries.length,
    averageMeasurementGap: Math.round(averageMeasurementGap * 10) / 10,
    lastMeasurementAge: Math.floor(lastMeasurementAge),
    daysTracked,
  };
};