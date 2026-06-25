/**
 * File: qualityCalculation.ts
 * Path: src/features/analytics/utils
 */

// src/features/analytics/utils/qualityCalculation.ts

import type { MeasurementQuality } from '@/types/shared/responses';
import { KITTEN_DEVELOPMENT_STAGES } from '@/features/analytics/types/ageWeightDataDays';

export interface QualityLevel {
  level: number;
  label: string;
  color: string;
}

export interface QualityMetrics {
  quality: QualityLevel;
  progressWidth: string;
  expectedFrequency: number;
  recommendations: string[];
}

/**
 * Gets the expected measurement frequency based on age
 * Sources frequency recommendations from authoritative data
 */
export const getExpectedFrequency = (ageInDays: number): number => {
  // Find the appropriate age entry in development stages
  const ageStage = KITTEN_DEVELOPMENT_STAGES.find(
    stage => parseInt(stage.age) === ageInDays
  );

  if (!ageStage) {
    // Default to daily for very young kittens, every 2 days for older ones
    return ageInDays <= 35 ? 1 : 2;
  }

  // Parse recommendation from authoritative source
  return ageStage.frequencyOfWeighing.toLowerCase().includes('daily') ? 1 : 2;
};

/**
 * Determines quality level based on measurement gap and age-appropriate expectation
 */
export const getQualityLevel = (averageGap: number, expectedFrequency: number, totalRecords: number = 0): QualityLevel => {
  // If no records, show as "No data" instead of excellent
  if (totalRecords === 0) {
    return {
      level: 0,
      label: 'No data: Add measurements to see quality score',
      color: 'bg-gray-400'
    };
  }

  // Calculate adjusted gap relative to expected frequency
  const adjustedGap = averageGap / expectedFrequency;

  if (adjustedGap <= 1) {
    return {
      level: 5,
      label: 'Excellent: Measuring as recommended',
      color: 'bg-emerald-500'
    };
  }
  if (adjustedGap <= 1.5) {
    return {
      level: 4,
      label: 'Good: Slightly less frequent than recommended',
      color: 'bg-green-500'
    };
  }
  if (adjustedGap <= 2) {
    return {
      level: 3,
      label: 'Fair: Less frequent than recommended',
      color: 'bg-yellow-500'
    };
  }
  if (adjustedGap <= 3) {
    return {
      level: 2,
      label: 'Poor: Much less frequent than recommended',
      color: 'bg-orange-500'
    };
  }
  return {
    level: 1,
    label: 'Inadequate: Far below recommended frequency',
    color: 'bg-red-500'
  };
};

/**
 * Generates appropriate recommendations based on measurement quality
 */
export const getRecommendations = (
  qualityLevel: number,
  totalRecords: number,
  measurementType: 'weight' | 'stool'
): string[] => {
  const recommendations: string[] = [];
  const measurementTerm = measurementType === 'weight' ? 'weighing' : 'observation';
  
  // Handle no data case
  if (totalRecords === 0) {
    recommendations.push(
      `Start adding ${measurementType} measurements to track progress`
    );
    recommendations.push(
      `• Record ${measurementType === 'weight' ? 'weights' : 'observations'} to enable analysis`
    );
    return recommendations;
  }
  
  // Base recommendation
  recommendations.push(
    `${measurementType === 'weight' ? 'Daily weight measurements' : 'Regular stool observations'} recommended`
  );

  // Quality-based recommendations
  if (qualityLevel <= 3) {
    recommendations.push(
      `• Increase ${measurementTerm} frequency to improve tracking`
    );
  }

  // Data volume recommendations
  if (totalRecords < 7) {
    recommendations.push(
      `• More data needed for accurate ${measurementType} analysis`
    );
  }

  return recommendations;
};

/**
 * Checks if age is in range for quality monitoring
 */
export const isAgeInRange = (ageInDays: number): boolean => {
  // The monitoring age range based on weight range data
  return ageInDays >= 0 && ageInDays <= 56;
};

/**
 * Calculates comprehensive quality metrics based on measurement history and age
 */
export const calculateDataQuality = (
  measurementQuality: MeasurementQuality,
  ageInDays: number,
  measurementType: 'weight' | 'stool' = 'weight'
): QualityMetrics => {
  const { averageMeasurementGap = 0, totalRecords = 0 } = measurementQuality;
  
  // Get expected frequency based on age
  const expectedFrequency = getExpectedFrequency(ageInDays);
  
  // Get quality level based on gap, expected frequency, and total records
  const quality = getQualityLevel(averageMeasurementGap, expectedFrequency, totalRecords);
  
  // Calculate progress width for visual display
  const progressWidth = `${(quality.level / 5) * 100}%`;
  
  // Get appropriate recommendations
  const recommendations = getRecommendations(quality.level, totalRecords, measurementType);
  
  return {
    quality,
    progressWidth,
    expectedFrequency,
    recommendations
  };
};