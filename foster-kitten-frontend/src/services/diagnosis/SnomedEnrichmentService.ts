/**
 * File: SnomedEnrichmentService.ts
 * Path: src/services/diagnosis
 */

import { Diagnosis } from '@/domain/diagnosis/types';
import { RichCondition } from '@/domain/diagnosis/snomed-types';
import { SNOMED_MAPPINGS } from '@/domain/diagnosis/snomed';
import { getReadableDescription } from './descriptions';

// Map from diagnosis names to SNOMED_MAPPINGS keys
const NAME_TO_SNOMED_KEY_MAP: Record<string, string> = {
  // Common names exactly as they appear in your system
  'Feline Viral Rhinotracheitis (FVR)': 'fvr',
  'Feline Calicivirus (FCV)': 'calicivirus',
  'Upper Respiratory Infection (URI)': 'uri',
  'Feline Panleukopenia (FPV)': 'panleukopenia', 
  'Toxocariasis (Roundworms)': 'toxocariasis',
  'Coccidiosis': 'coccidia',
  'Giardiasis': 'giardia',
  // 'Flea Infestation': 'flea-infestation', // Commented out - flea infestation is a finding, not a diagnosis
  'Flea-Associated Dermatosis': 'flea-dermatosis',
  'Flea Bite Anemia': 'anemia',
  'Ear Mites': 'ear-mites',
  'Otodectic Mange (Ear Mites)': 'ear-mites',
  'Dermatophytosis (Ringworm)': 'ringworm',
  'Feline Leukemia Virus (FeLV)': 'felv',
  'Feline Immunodeficiency Virus (FIV)': 'fiv',
  'Congenital Malformations': 'congenital-malformations',
  'Umbilical Hernia': 'umbilical-hernia',
};

/**
 * Helper function to normalize a name for consistent matching
 */
function normalizeName(name: string): string {
  return name.toLowerCase().trim();
}

/**
 * Find the appropriate SNOMED mapping key for a diagnosis based on its name
 */
function findSnomedKeyForDiagnosis(diagnosis: Diagnosis): string | null {
  // First try exact match in the mapping dictionary
  if (NAME_TO_SNOMED_KEY_MAP[diagnosis.name]) {
    return NAME_TO_SNOMED_KEY_MAP[diagnosis.name];
  }
  
  // Try normalized name matching
  const normalizedName = normalizeName(diagnosis.name);
  for (const [diagnosisName, snomedKey] of Object.entries(NAME_TO_SNOMED_KEY_MAP)) {
    if (normalizeName(diagnosisName) === normalizedName) {
      return snomedKey;
    }
  }
  
  
  // Return null if no match found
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
  
  // Find the appropriate SNOMED key for this diagnosis
  const snomedKey = findSnomedKeyForDiagnosis(diagnosis);
  
  // If we found a mapping and it exists in SNOMED_MAPPINGS, apply it
  if (snomedKey && SNOMED_MAPPINGS[snomedKey]) {
    return {
      ...diagnosis,
      ...SNOMED_MAPPINGS[snomedKey]
    };
  }
  
  // Return the original diagnosis if no SNOMED data available
  return diagnosis as RichCondition;
}

/**
 * Check if SNOMED data is available for a specific diagnosis
 */
export function hasSnomedDataForDiagnosis(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  const snomedKey = findSnomedKeyForDiagnosis(diagnosis);
  return !!(snomedKey && SNOMED_MAPPINGS[snomedKey]);
}

// Default export
export default {
  enrichDiagnosis,
  hasSnomedDataForDiagnosis,
  getReadableDescription
};