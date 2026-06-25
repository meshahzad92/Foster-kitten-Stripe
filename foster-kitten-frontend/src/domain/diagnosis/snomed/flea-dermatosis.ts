/**
 * File: flea-dermatosis.ts
 * Path: src/domain/diagnosis/snomed
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Dermatosis caused by flea
 */
export const FLEA_DERMATOSIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '402146009',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Dermatosis caused by flea (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Siphonaplerosis',
    'Infestation by fleas',
    'Flea infestation',
    'Infestation by Siphonaptera',
    'Dermatosis caused by flea',
    'Pulicosi',
    'Infestazione da pulci',
    'Dermatosis due to flea'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '402143001', // Based on screenshot parent
      name: 'Dermatosis caused by Insecta (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '6402009', // Causative agent from screenshot
      name: 'Order Siphonaptera (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '39937001', // Finding site from screenshot
      name: 'Skin structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    }
  ]
};