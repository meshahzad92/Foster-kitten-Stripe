/**
 * File: uriUtils.ts
 * Path: src/features/progress/utils/uri
 */

// src/features/progress/utils/uriUtils.ts

import type { ProgressEntryUI, UriEntryUI } from '@/types/core/progress';
import type {
  UriSymptomType,
  UriSeverityScore,
  UriCareRecommendation
} from '@/domain/progress/uri/types';
import { URI_SEVERITY_LABELS, URI_CARE_RECOMMENDATIONS, URI_SYMPTOMS } from '@/domain/progress/uri/constants';

/**
 * Type guard to check if an entry is a URI entry
 */
export function isUriEntryUI(entry: ProgressEntryUI): entry is UriEntryUI {
  return entry.type === 'uri';
}

/**
 * Convert a general update to a specific UriEntryUI update
 * Ensures type safety when working with URI entries
 */
export function asUriEntryUpdate<T extends Partial<ProgressEntryUI>>(
  updates: T
): Partial<UriEntryUI> {
  return {
    ...updates,
    type: 'uri'
  } as Partial<UriEntryUI>;
}

/**
 * Get human-readable severity label 
 */
export function getSeverityLabel(severity: UriSeverityScore): string {
  return URI_SEVERITY_LABELS[severity] || 'Unknown';
}

/**
 * Get care recommendation text
 */
export function getCareRecommendationText(recommendation: UriCareRecommendation): string {
  return URI_CARE_RECOMMENDATIONS[recommendation] || 'Unknown recommendation';
}

/**
 * Get symptom label 
 */
export function getSymptomLabel(symptomType: UriSymptomType): string {
  return URI_SYMPTOMS[symptomType]?.label || 'Unknown symptom';
}

/**
 * Get symptom severity description
 */
export function getSymptomSeverityDescription(
  symptomType: UriSymptomType, 
  severityScore: UriSeverityScore
): string {
  return URI_SYMPTOMS[symptomType]?.severityDescriptions[severityScore] || 'No description available';
}

/**
 * Determine if a URI entry requires veterinary care
 */
export function requiresVeterinaryCare(entry: UriEntryUI): boolean {
  return entry.highestScore >= 2; // Scores 2+ require some level of vet care
}

/**
 * Get the timeframe for veterinary care based on severity
 */
export function getVeterinaryCareTimeframe(entry: UriEntryUI): string | null {
  if (entry.highestScore === 4) {
    return 'immediately';
  } else if (entry.highestScore === 3) {
    return 'within 12-24 hours';
  } else if (entry.highestScore === 2) {
    return 'within 1-2 days';
  }
  return null; // No vet care needed
}

/**
 * Get alert level based on severity score
 */
export function getAlertLevel(score: UriSeverityScore): 'none' | 'low' | 'medium' | 'high' {
  switch (score) {
    case 1: return 'none';
    case 2: return 'low';
    case 3: return 'medium';
    case 4: return 'high';
    default: return 'none';
  }
}

/**
 * Get CSS color classes based on severity score
 */
export function getSeverityColorClasses(score: UriSeverityScore): {
  text: string;
  bg: string;
  border: string;
} {
  switch (score) {
    case 1: 
      return { 
        text: 'text-green-700',
        bg: 'bg-green-100',
        border: 'border-green-300'
      };
    case 2:
      return { 
        text: 'text-amber-700',
        bg: 'bg-amber-100',
        border: 'border-amber-300'
      };
    case 3:
      return { 
        text: 'text-orange-700',
        bg: 'bg-orange-100',
        border: 'border-orange-300'
      };
    case 4:
      return { 
        text: 'text-red-700',
        bg: 'bg-red-100',
        border: 'border-red-300'
      };
    default:
      return { 
        text: 'text-gray-700',
        bg: 'bg-gray-100',
        border: 'border-gray-300'
      };
  }
}