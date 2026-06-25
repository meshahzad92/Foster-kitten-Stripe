/**
 * File: neonatal-diarrhea.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Neonatal Diarrhea
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Neonatal Diarrhea
 */
export const NEONATAL_DIARRHEA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '268850004',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Neonatal diarrhea (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Neonatal diarrhea',
    'Neonatal diarrhoea',
    'Neonatal diarrhea complex'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '236071002', // Based on screenshot parent
      name: 'Diarrheal disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '414029004', // Based on screenshot parent
      name: 'Neonatal gastrointestinal disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '118940003', // Finding site from screenshot
      name: 'Intestinal structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '410670008', // Has interpretation from screenshot
      name: 'Altered (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '82669006', // Interprets attribute from screenshot 
      name: 'Bowel action (observable entity)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '133933007', // Occurrence from screenshot
      name: 'Neonatal (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concept
    {
      conceptId: '10905331000119107',
      name: 'Non-infective neonatal diarrhea (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};