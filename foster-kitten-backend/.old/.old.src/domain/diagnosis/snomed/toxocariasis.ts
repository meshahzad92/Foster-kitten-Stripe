/**
 * File: toxocariasis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Toxocariasis (Roundworms)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';
/**
 * SNOMED mapping for Toxocariasis (Roundworms)
 */
export const TOXOCARIASIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '406619001',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Infection caused by Toxocara (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Toxocara infection',
    'Toxocariasis',
    'Infection caused by Toxocara',
    'Infection due to toxocara'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '40733004', // Based on screenshot parent "Infection caused by Nematoda (disorder)"
      name: 'Infection caused by Nematoda (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '423616007', // Organism concept ID for Toxocara
      name: 'Toxocara (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '418684008', // From screenshot
      name: 'Parasitic process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concepts that could be mentioned as specific types
    {
      conceptId: '130726009', // Based on child concept in screenshot
      name: 'Infection caused by Toxocara canis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '442327001', // Based on child concept in screenshot
      name: 'Infection caused by Toxocara cati (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '38242003', // Based on child concept in screenshot
      name: 'Ocular toxocariasis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};