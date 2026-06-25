/**
 * File: vitals.ts
 * Path: src/features/patient-records/types
 */

// src/features/patient-records/types/vitals.ts
import type { PatientId } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';
import type { RuleEvaluation } from '@/features/analytics/rules/types';

/**
 * Represents vital statistics for a patient
 */
export interface PatientVitals {
  /**
   * Current weight in ounces
   */
  weight: number | null;

  /**
   * Date of the last weight measurement
   */
  weightDate: ISO8601Date | null;

  /**
   * Patient's age in days
   */
  ageInDays: number;

  /**
   * Weight-related alerts from rule evaluations
   */
  weightAlerts: RuleEvaluation[];
}

/**
 * Properties for the PatientVitalsSection component
 */
export interface PatientVitalsSectionProps {
  /**
   * Patient ID for fetching vital statistics
   */
  patientId: PatientId;

  /**
   * Optional CSS class name for styling
   */
  className?: string;

  /**
   * Color theme for the section
   */
  theme?: 'purple' | 'blue' | 'green' | 'amber';
}