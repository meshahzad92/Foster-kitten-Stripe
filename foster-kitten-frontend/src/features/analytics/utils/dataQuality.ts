/**
 * File: dataQuality.ts
 * Path: src/features/analytics/utils
 */

// src/features/analytics/utils/dataQuality.ts

export interface QualityLevel {
    level: number;
    label: string;
    color: string;
  }
  
  export const getQualityLevel = (averageGap: number): QualityLevel => {
    if (averageGap <= 1) {
      return {
        level: 5,
        label: 'High Quality: Daily entries',
        color: 'bg-emerald-500'
      };
    }
    if (averageGap <= 2) {
      return {
        level: 4,
        label: 'Good Quality: Every 1-2 days',
        color: 'bg-green-500'
      };
    }
    if (averageGap <= 3) {
      return {
        level: 3,
        label: 'Medium Quality: Every 2-3 days',
        color: 'bg-yellow-500'
      };
    }
    return {
      level: 1,
      label: 'Poor Quality: More than 3 days between entries',
      color: 'bg-red-500'
    };
  };
  
  export const isAgeInRange = (ageInDays: number): boolean => {
    return ageInDays >= 0 && ageInDays < 56;
  };