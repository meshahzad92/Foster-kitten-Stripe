/**
 * File: coccidiosis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Coccidiosis
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Coccidiosis
 */
export const COCCIDIOSIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '62005008',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Coccidiosis (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Coccidiosis',
    'Coccidiosis infection',
    'Coccidia',
    'Coccidiosis, NOS'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '442383000', // Based on screenshot parent
      name: 'Infection caused by Sporozoa (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '87628006', // Causative agent from screenshot
      name: 'Class Sporozoa - subclass coccidia (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '418684008', // From screenshot
      name: 'Parasitic process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concepts that could be mentioned as specific types
    {
      conceptId: '397873000', // Based on child concept in screenshot
      name: 'Enteric coccidiosis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '41096009', // Based on child concept in screenshot
      name: 'Gastric coccidiosis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '56058001', // Based on child concept in screenshot
      name: 'Hepatic coccidiosis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};