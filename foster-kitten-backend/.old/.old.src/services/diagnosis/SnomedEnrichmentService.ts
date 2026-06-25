/**
 * File: SnomedEnrichmentService.ts
 * Path: src/services/diagnosis
 * 
 * Service to enrich diagnoses with SNOMED CT data
 * Refactored to use modular matchers and descriptions organized by category
 */

import { Diagnosis } from '@/domain/diagnosis/types';
import { RichCondition } from '@/domain/diagnosis/snomed-types';
import { SNOMED_MAPPINGS } from '@/domain/diagnosis/snomed';
import { DIAGNOSIS_MATCHERS } from './matchers';
import { getReadableDescription } from './descriptions';

/**
 * Detect which SNOMED mapping should be applied to a diagnosis
 */
export function detectSnomedMapping(diagnosis: Diagnosis): string | null {
  for (const [key, matcher] of Object.entries(DIAGNOSIS_MATCHERS)) {
    if (matcher(diagnosis)) {
      return key;
    }
  }
  return null;
}

/**
 * Enrich a diagnosis with SNOMED data if available
 */
export function enrichDiagnosis(diagnosis: Diagnosis): RichCondition {
  // Skip if no diagnosis provided
  if (!diagnosis) {
    return diagnosis as RichCondition;
  }
  
  // Detect which SNOMED mapping to use
  const mappingKey = detectSnomedMapping(diagnosis);
  
  // If we found a mapping, apply it
  if (mappingKey && SNOMED_MAPPINGS[mappingKey]) {
    return {
      ...diagnosis,
      ...SNOMED_MAPPINGS[mappingKey]
    };
  }
  
  // Return the original diagnosis if no SNOMED data available
  return diagnosis as RichCondition;
}

/**
 * Check if SNOMED data is available for a specific diagnosis
 */
export function hasSnomedDataForDiagnosis(diagnosis: Diagnosis): boolean {
  return detectSnomedMapping(diagnosis) !== null;
}

// Default export
export default {
  enrichDiagnosis,
  detectSnomedMapping,
  hasSnomedDataForDiagnosis,
  getReadableDescription
};