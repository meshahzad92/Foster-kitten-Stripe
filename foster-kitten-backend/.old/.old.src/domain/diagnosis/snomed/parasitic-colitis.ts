/**
 * File: parasitic-colitis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Parasitic Infection Causing Colitis (Isospora/Coccidia Colitis)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Parasitic Infection Causing Colitis
 */
export const PARASITIC_COLITIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '721685001',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Parasitic infection causing colitis (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Parasitic infection causing colitis',
    'Parasitic colitis',
    'Isospora-induced colitis',
    'Coccidial colitis'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '64330001', // Parent from screenshot
      name: 'Infectious colitis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '442284003', // Parent from screenshot
      name: 'Intestinal parasitism (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '71854001', // Finding site from screenshot
      name: 'Colon structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '106571000', // Pathological process from screenshot
      name: 'Parasitic process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '409774005', // Associated morphology from screenshot
      name: 'Inflammatory morphology (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};