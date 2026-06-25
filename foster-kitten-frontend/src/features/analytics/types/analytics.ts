/**
 * File: analytics.ts
 * Path: src/features/analytics/types
 */

// src/features/analytics/types/analytics.ts

import type { PatientProfile, PatientId } from '@/domain/patient';
import type { UIDateString } from '@/types/core/progress';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { StoolConsistencyScore, StoolColor, StoolQuantity } from '@/domain/progress/stool/types';
import type { MeasurementQuality } from '@/types/shared/responses';

// Core analytics types
export type AnalyticsError = {
  code: string;
  message: string;
  timestamp: ISO8601Date;
};

export type AnalyticsResponse<T> = {
  data?: T;
  error?: AnalyticsError;
};

// Weight tracking types
export type WeightEntry = {
  date: UIDateString;
  weight: number;
  weightUnit?: 'oz' | 'g'; // Added to support unit tracking
};

export type WeightData = {
  previousWeights: WeightEntry[];
  lastWeight: number | null;
  averageChange: number;
};

// Stool tracking types
export interface StoolAnalytics {
  id: string;
  date: UIDateString;
  dateObj?: Date; // Optional computed property
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
}

export interface StoolMetrics {
  entries: StoolAnalytics[];
  lastEntry: StoolAnalytics | null;
  measurementQuality: MeasurementQuality;
}

// Combined metrics types
export interface GrowthMetrics {
  patientInfo: {
    id: PatientId;
    name: string;
    ageInDays: number;
    startDate: UIDateString;
    dob: UIDateString;
    dateEnded?: UIDateString;
  };
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
}

// Combined metrics type with stool data
export interface CompleteMetrics extends GrowthMetrics {
  stoolData?: StoolMetrics;
}

// Service Interface
export interface IAnalyticsService {
  getPatients(userId: string): Promise<AnalyticsResponse<PatientProfile[]>>;
  getPatientGrowthMetrics(userId: string, patientId: PatientId): Promise<AnalyticsResponse<GrowthMetrics>>;
  getPatientStoolMetrics(userId: string, patientId: PatientId): Promise<AnalyticsResponse<StoolMetrics>>;
}