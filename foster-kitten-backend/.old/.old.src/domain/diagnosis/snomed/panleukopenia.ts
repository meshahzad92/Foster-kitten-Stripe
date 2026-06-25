/**
 * File: panleukopenia.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Feline Panleukopenia
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Feline Panleukopenia
 */
export const PANLEUKOPENIA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '339181000009108',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Feline panleukopenia (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Feline panleukopenia',
    'Feline panleucopenia',
    'Infectious feline panleucopenia',
    'Feline distemper',
    'Feline infectious enteritis',
    'Feline agranulocytosis',
    'Feline parvovirus infection',
    'Panleukopenia felina'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '64546005', // Parent from screenshot
      name: 'Parvovirus infection (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '416997001', // Causative agent from screenshot
      name: 'Feline panleukopenia virus (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '442347006', // Pathological process from screenshot
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};