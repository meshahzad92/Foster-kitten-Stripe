/**
 * File: ringworm.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Dermatophytosis (Ringworm)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Dermatophytosis (Ringworm)
 */
export const RINGWORM_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '47382004',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Dermatophytosis (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Dermatophytosis',
    'Ringworm',
    'Tinea',
    'Ringworm infection',
    'Dermatofitosi',
    'Ringworm, NOS'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '128283000', // Based on screenshot parent
      name: 'Infection caused by Deuteromycetes (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '402599005', // Based on screenshot parent
      name: 'Superficial mycosis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '896004', // Causative agent from screenshot
      name: 'Dermatophyte (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '839006', // Finding site from screenshot
      name: 'Structure of integumentary system (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '442347006', // Pathological process from screenshot
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concepts
    {
      conceptId: '26277009',
      name: 'Deep seated dermatophytosis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '49499008',
      name: 'Dermatophytosis due to Microsporum (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '314994000',
      name: 'Favus caused by Trichophyton (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '1614009',
      name: 'Granulomatous dermatophytosis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};