/**
 * File: constipation.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Constipation
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Constipation
 */
export const CONSTIPATION_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '14760008',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Constipation (finding)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Constipation',
    'Constipated',
    'CN - Constipation',
    'Difficult passing motion',
    'Costiveness',
    'Stipsi',
    'Difficulty defecating',
    'Difficulty passing stool',
    'Difficulty opening bowels',
    'Costipazione'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '236083005', // Parent from screenshot
      name: 'Altered bowel function (finding)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '410669006', // Has interpretation from screenshot
      name: 'Altered (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '82669006', // Interprets attribute from screenshot
      name: 'Bowel action (observable entity)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '118940003', // Finding site from screenshot
      name: 'Intestinal structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    }
  ]
};