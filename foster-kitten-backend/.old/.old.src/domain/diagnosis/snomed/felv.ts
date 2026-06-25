/**
 * File: felv.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Feline Leukemia Virus (FeLV)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Feline Leukemia Virus (FeLV)
 */
export const FELV_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '334421000009101',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Feline leukemia virus infection (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Feline leukemia virus infection',
    'FeLV',
    'Feline lymphosarcoma AND/OR leukemia',
    'Feline visceral lymphoma AND/OR leukemia',
    'Feline leukaemia virus infection'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '61758007', // Based on screenshot parent
      name: 'Disease caused by Gammaretrovirus (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '82245000', // Causative agent from screenshot
      name: 'Feline leukemia virus (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '442347006', // Pathological process from screenshot
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};