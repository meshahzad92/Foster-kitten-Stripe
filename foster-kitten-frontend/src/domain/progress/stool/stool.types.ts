/**
 * File: stool.types.ts
 * Path: src/domain/progress/stool
 */

// src/domain/progress/stool/stool.types.ts

import { BaseEntry } from '../../shared/types';
import { ISO8601Date } from '../../shared/DateType';
import { PatientId } from '../../patient';

/**
 * Core stool consistency scores
 */
export type StoolConsistencyScore = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Stool consistency detail information
 */
export interface StoolConsistencyDetail {
  score: StoolConsistencyScore;
  label: string;
  description: string;
  clinicalNotes?: string;
}

/**
 * Core stool color types
 */
export type StoolColor = 
  | 'brown' 
  | 'mucous'
  | 'bloody_red'
  | 'black'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'gray'
  | 'white';

/**
 * Stool color detail information
 */
export interface StoolColorDetail {
  color: StoolColor;
  label: string;
  description: string;
  clinicalSignificance: string;
}

/**
 * Core stool quantity types
 */
export type StoolQuantity = 'small' | 'medium' | 'large';

/**
 * Stool quantity detail information
 */
export interface StoolQuantityDetail {
  size: StoolQuantity;
  label: string;
  description: string;
}

/**
 * Represents a stool entry in the domain
 */
export interface StoolEntry extends BaseEntry {
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
}

/**
 * Types for entries without service-managed fields
 */
export type NewStoolEntry = Omit<StoolEntry, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * Stool statistics used for analytics
 */
export interface StoolStatistics {
  count: number;
  consistencyDistribution: Record<StoolConsistencyScore, number>;
  colorDistribution: Record<StoolColor, number>;
  latest: StoolEntry | null;
}

/**
 * UI representation of a stool entry
 */
export interface StoolEntryUI {
  id?: string;
  patientId: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:mm format
  isNew?: boolean;
  type: 'stool';
  consistency: StoolConsistencyScore;
  color: StoolColor;
  quantity: StoolQuantity;
  observations?: string;
  createdAt?: string;
  updatedAt?: string;
  // UI-specific fields
  colorName?: string;
  consistencyText?: string;
}

/**
 * Type guard to check if an entry is a StoolEntry
 */
export const isStoolEntry = (entry: any): entry is StoolEntry => {
  return entry?.type === 'stool';
};

/**
 * Create an empty stool entry with default values
 */
export const createEmptyStoolEntry = (
  patientId: string,
  date: ISO8601Date = new Date().toISOString().split('T')[0] as ISO8601Date,
  time: string = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
): NewStoolEntry => {
  return {
    patientId,
    date,
    time,
    isNew: true,
    type: 'stool',
    consistency: 3,
    color: 'brown',
    quantity: 'small'
  };
};