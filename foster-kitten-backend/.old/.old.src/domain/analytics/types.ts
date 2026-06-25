/**
 * File: types.ts
 * Path: src/domain/analytics
 */

// src/domain/analytics/types.ts

import type { ISO8601Date } from '@/domain/shared/DateType';
import type { StoolEntry } from '../progress/stool/stool.types';

/**
 * Represents quality metrics for a series of measurements
 */
interface MeasurementQuality {
  totalRecords: number;
  averageMeasurementGap: number;
  lastMeasurementAge: number;
  daysTracked: number;
}

/**
 * Represents weight tracking data over time
 */
interface WeightData {
  previousWeights: {
    date: ISO8601Date;
    weight: number;
  }[];
  lastWeight: number | null;
  lastWeightDate: ISO8601Date | null; // Add this field
  averageChange: number;
}

/**
 * Represents aggregated growth metrics for a patient
 */
interface GrowthMetrics {
  patientInfo: {
    id: string;
    name: string;
    ageInDays: number;
    startDate: ISO8601Date;
    dob: ISO8601Date;
    dateEnded?: ISO8601Date;
  };
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
}

/**
 * Represents aggregated stool metrics for a patient
 */
interface StoolMetrics {
  entries: StoolEntry[];
  lastEntry: StoolEntry | null;
  measurementQuality: MeasurementQuality;
}

export type {
  MeasurementQuality,
  WeightData, 
  GrowthMetrics,
  StoolMetrics,
};