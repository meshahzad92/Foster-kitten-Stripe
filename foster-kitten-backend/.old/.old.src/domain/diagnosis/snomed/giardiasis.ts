/**
 * File: giardiasis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Giardiasis
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Giardiasis
 */
export const GIARDIASIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '58265007',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Giardiasis (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Giardiasis',
    'Giardiosis',
    'Infection due to Giardia',
    'Giardiasi',
    'Infezione da Giardia'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '64572001', // Based on screenshot parent
      name: 'Disease caused by Hexamitidae (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '52764002', // Causative agent from screenshot
      name: 'Giardia (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '418684008', // From screenshot
      name: 'Parasitic process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concept
    {
      conceptId: '236408009', // Based on child concept in screenshot
      name: 'Infection caused by Giardia lamblia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};