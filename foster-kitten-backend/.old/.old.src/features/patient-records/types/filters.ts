/**
 * File: filters.ts
 * Path: src/features/patient-records/types
 */

// src/features/patient-records/types/filters.ts

/**
 * Range filter with optional min and max values
 */
export interface RangeFilter<T> {
  min?: T;
  max?: T;
}

/**
 * Filter configuration for patient management
 */
export interface PatientFilter {
  /**
   * Array of status values to filter by
   */
  status: string[];
  
  /**
   * Age range filter in days
   */
  ageRange: RangeFilter<number>;
  
  /**
   * Weight range filter in ounces
   */
  weightRange: RangeFilter<number>;
}

/**
 * Sort configuration
 */
export interface SortConfig {
  /**
   * Field to sort by
   */
  field: string;
  
  /**
   * Sort direction
   */
  direction: 'asc' | 'desc';
}

/**
 * Default filter values
 */
export const DEFAULT_FILTER: PatientFilter = {
  status: [],
  ageRange: {},
  weightRange: {}
};

/**
 * Default sort configuration
 */
export const DEFAULT_SORT: SortConfig = {
  field: 'name',
  direction: 'asc'
};

/**
 * Status options for filtering
 */
export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' }
];

/**
 * Age range presets in days
 */
export const AGE_PRESETS = [
  { label: '0-4 weeks', min: 0, max: 28 },
  { label: '4-8 weeks', min: 29, max: 56 },
  { label: '8-12 weeks', min: 57, max: 84 },
  { label: '12+ weeks', min: 85, max: undefined }
];

/**
 * Weight range presets in ounces
 */
export const WEIGHT_PRESETS = [
  { label: 'Under 8 oz', min: 0, max: 8 },
  { label: '8-16 oz', min: 8, max: 16 },
  { label: '16-24 oz', min: 16, max: 24 },
  { label: 'Over 24 oz', min: 24, max: undefined }
];

/**
 * Sort options
 */
export const SORT_OPTIONS = [
  { value: 'name', label: 'Name' },
  { value: 'dateOfBirth', label: 'Age' },
  { value: 'intake.date', label: 'Intake Date' },
  { value: 'status', label: 'Status' },
  { value: 'weight', label: 'Weight' },
  { value: 'updatedAt', label: 'Last Updated' }
];