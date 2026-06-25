/**
 * File: snomed-types.ts
 * Path: src/domain/diagnosis
 * 
 * Core type definitions for SNOMED CT integration
 */

import { Diagnosis, DiagnosisId } from './types';

// Simple relationship type for SNOMED CT concepts
export const SnomedRelationshipType = {
  IS_A: 'is_a',
  FINDING_SITE: 'finding_site',
  CAUSATIVE_AGENT: 'causative_agent',
  CUSTOM: 'custom'
} as const;

export type SnomedRelationshipType = typeof SnomedRelationshipType[keyof typeof SnomedRelationshipType];

// Simplified related concept structure
export interface RelatedConcept {
  conceptId: string;
  name: string;
  relationshipType: SnomedRelationshipType;
}

// Mapping structure for SNOMED data (without full Diagnosis fields)
export interface SnomedMapping {
  conceptId: string | null;
  fullySpecifiedName: string;
  synonyms: string[];
  relatedConcepts?: RelatedConcept[];
  isCustomConcept?: boolean; // Flag to identify shelter medicine terms not in official SNOMED
}

// Core RichCondition interface - extensible for future additions
export interface RichCondition extends Diagnosis {
  // Essential SNOMED fields - updated to allow null for custom concepts
  conceptId?: string | null;
  fullySpecifiedName?: string;
  synonyms?: string[];
  
  // Basic relationship structure
  relatedConcepts?: RelatedConcept[];
  
  // Flag to identify custom/non-standard SNOMED mappings
  isCustomConcept?: boolean;
}

/**
 * Helper function to check if a diagnosis has SNOMED data
 */
export function hasSnomedData(diagnosis: Diagnosis): boolean {
  return ('conceptId' in diagnosis && diagnosis.conceptId !== undefined);
}

/**
 * Helper function to cast a Diagnosis to RichCondition if it has SNOMED data
 */
export function asRichCondition(diagnosis: Diagnosis): RichCondition | null {
  return hasSnomedData(diagnosis) ? diagnosis as RichCondition : null;
}