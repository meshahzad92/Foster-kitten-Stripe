/**
 * File: types.ts
 * Path: src/domain/progress/stool
 */

// src/domain/progress/stool/types.ts

export type StoolConsistencyScore = 1 | 2 | 3 | 4 | 5 | 6 | 7;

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

export interface StoolQuantityDetail {
  size: StoolQuantity;
  label: string;
  description: string;
}