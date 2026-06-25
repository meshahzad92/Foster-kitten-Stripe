/**
 * File: neonatal-sepsis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Sepsis of the newborn (Neonatal Septicemia)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Sepsis of the newborn (Neonatal Septicemia)
 */
export const NEONATAL_SEPSIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '206376005',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Sepsis of the newborn (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Sepsis of the newborn',
    'Neonatal septicemia',
    'Neonatal sepsis'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '281557000', // Parent from screenshot
      name: 'Neonatal disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '91302008', // Parent from screenshot
      name: 'Sepsis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '424876005', // Occurrence from screenshot
      name: 'Neonatal (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '409774005', // Associated morphology from screenshot
      name: 'Inflammatory morphology (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '263680009', // Pathological process from screenshot
      name: 'Dysregulated host response (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '123037004', // Finding site from screenshot
      name: 'Body organ structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '40733004', // Due to from screenshot
      name: 'Infectious disease (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};