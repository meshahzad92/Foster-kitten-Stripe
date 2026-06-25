/**
 * File: calicivirus.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Feline Calicivirus
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '@/domain/diagnosis/snomed-types';

/**
 * SNOMED mapping for Feline Calicivirus (FCV)
 */
export const CALICIVIRUS_MAPPING: SnomedMapping = {
  // Updated to use the correct disorder concept ID instead of organism
  conceptId: '345171000009107',
  // Updated fully specified name from SNOMED CT
  fullySpecifiedName: 'Feline calicivirus infection (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Feline calicivirus infection',
    'FCV infection',
    'Feline picornavirus infection'
  ],
  // Updated relationships based on SNOMED browser data
  relatedConcepts: [
    {
      conceptId: '128753001', // From parent concept in the screenshot
      name: 'Disease caused by Calicivirus (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '114005', // The organism concept we were previously using
      name: 'Feline calicivirus (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '441862004',
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '424529000',
      name: 'Respiratory tract structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '42665001',
      name: 'Oral cavity structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    }
  ]
};