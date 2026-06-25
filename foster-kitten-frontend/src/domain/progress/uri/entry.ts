/**
 * File: entry.ts
 * Path: src/domain/progress/uri
 */

// src/domain/progress/uri/entry.ts

import type { BaseEntry } from '../../shared/types';
import type { UriSymptomAssessment, UriSeverityScore, UriCareRecommendation } from './types';

/**
 * URI entry in the domain
 * Represents a single assessment of URI symptoms for a kitten/cat
 */
export interface UriEntry extends BaseEntry {
  type: 'uri';
  symptoms: UriSymptomAssessment[];
  notes?: string;
  highestScore: UriSeverityScore;
  careRecommendation: UriCareRecommendation;
}

/**
 * Create a new empty URI entry
 */
export function createEmptyUriEntry(): Partial<UriEntry> {
  return {
    type: 'uri',
    symptoms: []
  };
}

/**
 * Calculate highest severity score from symptoms
 */
export function calculateHighestScore(symptoms: UriSymptomAssessment[]): UriSeverityScore {
  if (!symptoms.length) return 1 as UriSeverityScore;
  
  // Find the highest score among all symptoms
  const highestScore = Math.max(...symptoms.map(s => s.score));
  
  // Validate and return as UriSeverityScore
  if (highestScore >= 1 && highestScore <= 4) {
    return highestScore as UriSeverityScore;
  }
  
  return 1 as UriSeverityScore;
}

/**
 * Determine care recommendation based on highest score
 */
export function determineCareRecommendation(highestScore: UriSeverityScore): UriCareRecommendation {  
  switch (highestScore) {
    case 4:
      return 'emergency';
    case 3:
      return 'vet-within-hours';
    case 2:
      return 'vet-within-days';
    case 1:
    default:
      return 'monitor';
  }
}

/**
 * Type guard to check if an entry is a UriEntry
 */
export function isUriEntry(entry: any): entry is UriEntry {
  return entry && typeof entry === 'object' && entry.type === 'uri';
}