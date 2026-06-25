/**
 * File: fiv.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Feline Immunodeficiency Virus (FIV)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Feline Immunodeficiency Virus (FIV)
 */
export const FIV_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '332781000009104',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Feline immunodeficiency virus infection (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Feline immunodeficiency virus infection',
    'FIV infection',
    'Infection with feline immunodeficiency virus',
    'Infezione da FIV',
    'Infección por el virus de la inmunodeficiencia felina (VIF)'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '359536004', // Based on screenshot parent
      name: 'Disease caused by Lentivirus (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '407587002', // Causative agent from screenshot
      name: 'Feline immunodeficiency virus (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '442347006', // Pathological process from screenshot
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};