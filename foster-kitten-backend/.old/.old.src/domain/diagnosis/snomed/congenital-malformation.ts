/**
 * File: congenital-malformation.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Congenital Malformation Syndrome
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Congenital Malformation Syndrome
 */
export const CONGENITAL_MALFORMATION_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '400038003',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Congenital malformation syndrome (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Congenital malformation syndrome',
    'Multiple congenital malformations',
    'Multiple congenital anomalies'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '66091009', // Based on screenshot parent
      name: 'Congenital malformation (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '118956008', // Structure from screenshot
      name: 'Body structure (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '272424004', // From screenshot
      name: 'Congenital (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '308490002', // From screenshot
      name: 'Pathological developmental process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};