/**
 * File: uri.types.ts
 * Path: src/domain/progress/uri
 */

// src/domain/progress/uri/uri.types.ts

import type { UriEntry } from './entry';
import type { UriSymptomType, UriSeverityScore } from './types';

/**
 * Statistics for URI entries used for analytics
 */
export interface UriStatistics {
  count: number;
  latestEntry: UriEntry | null;
  symptomFrequency: Partial<Record<UriSymptomType, number>>;
  severityDistribution: Record<UriSeverityScore, number>;
  requiresVeterinaryCare: boolean;
  timeframeForCare: string | null;
}