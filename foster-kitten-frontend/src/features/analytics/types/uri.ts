/**
 * File: uri.ts
 * Path: src/features/analytics/types
 */

// src/features/analytics/types/uri.ts

import type { UIDateString } from '@/types/core/progress';
import type { UriSymptomType, UriSeverityScore, UriCareRecommendation } from '@/domain/progress/uri/types';
import type { MeasurementQuality } from '@/types/shared/responses';
import type { PatientId } from '@/domain/patient';

/**
 * Structure of a URI symptom entry for analytics
 */
export interface UriSymptomEntry {
  symptomType: UriSymptomType;
  score: UriSeverityScore;
}

/**
 * Main URI entry structure for analytics
 */
export interface UriAnalyticsEntry {
  id: string;
  date: UIDateString;
  time: string;
  highestScore: UriSeverityScore;
  careRecommendation: UriCareRecommendation;
  symptoms: UriSymptomEntry[];
}

/**
 * Comprehensive URI metrics for analytics
 */
export interface UriMetrics {
  entries: UriAnalyticsEntry[];
  lastEntry: UriAnalyticsEntry | null;
  measurementQuality: MeasurementQuality;
  symptomFrequency: Partial<Record<UriSymptomType, number>>;
  severityDistribution: Record<UriSeverityScore, number>;
  requiresVeterinaryCare: boolean;
  timeframeForCare: string | null;
  // Optional fields for advanced analytics
  symptomStats?: {
    mostCommonSymptoms: Array<{symptomType: UriSymptomType; count: number}>;
    mostSevereSymptoms: Array<{symptomType: UriSymptomType; maxScore: UriSeverityScore}>;
  };
}

/**
 * Chart component props
 */
export interface UriChartProps {
  uriData: UriMetrics;
  measurementQuality: MeasurementQuality;
  patientName: string;
  ageInDays: number;
}

/**
 * Combined metrics for URI tab
 */
export interface CompleteUriMetrics {
  patientInfo: {
    id: PatientId;
    name: string;
    ageInDays: number;
    startDate: UIDateString;
    dob: UIDateString;
  };
  uriData: UriMetrics;
  measurementQuality: MeasurementQuality;
}