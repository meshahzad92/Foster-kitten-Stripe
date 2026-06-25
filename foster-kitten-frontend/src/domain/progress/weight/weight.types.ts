/**
 * File: weight.types.ts
 * Path: src/domain/progress/weight
 */

// src/domain/progress/weight/weight.types.ts

import { BaseEntry } from '../../shared/types';
import { ISO8601Date } from '../../shared/DateType';
import { PatientId } from '../../patient';

/**
 * Represents a weight/growth entry in the domain
 */
export interface GrowthEntry extends BaseEntry {
  type: 'growth';
  weight: number;
  weightUnit: 'oz' | 'g';
  growthNotes?: string;
}

/**
 * Types for entries without service-managed fields
 */
export type NewGrowthEntry = Omit<GrowthEntry, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * Weight status based on comparison with previous entry
 */
export type WeightStatus = 'increase' | 'decrease' | 'same' | 'earliest' | 'editing';

/**
 * Weight statistics used for analytics
 */
export interface WeightStatistics {
  count: number;
  earliest: GrowthEntry | null;
  latest: GrowthEntry | null;
  averageGain: number | null;
}

/**
 * Weight change analysis result
 */
export interface WeightAnalysis {
  status: WeightStatus;
  percentChange: number | null;
  previousWeight: number | null;
  previousEntry: GrowthEntry | null;
}

/**
 * UI representation of a weight/growth entry
 */
export interface GrowthEntryUI {
  id?: string;
  patientId: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:mm format
  isNew?: boolean;
  type: 'growth';
  weight: number | null;
  weightUnit: 'oz' | 'g';
  growthNotes?: string;
  createdAt?: string;
  updatedAt?: string;
  // UI-specific fields
  changePercentage?: number;
  changeStatus?: WeightStatus;
}

/**
 * Type guard to check if an entry is a GrowthEntry
 */
export const isGrowthEntry = (entry: any): entry is GrowthEntry => {
  return entry?.type === 'growth';
};

/**
 * Create an empty growth entry with default values
 */
export const createEmptyGrowthEntry = (
  patientId: string,
  date: ISO8601Date = new Date().toISOString().split('T')[0] as ISO8601Date,
  time: string = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
): NewGrowthEntry => {
  return {
    patientId,
    date,
    time,
    isNew: true,
    type: 'growth',
    weight: 0,
    weightUnit: 'oz'
  };
};