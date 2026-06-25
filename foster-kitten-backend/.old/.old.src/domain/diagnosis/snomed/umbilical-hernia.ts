/**
 * File: umbilical-hernia.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Umbilical Hernia
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Umbilical Hernia
 */
export const UMBILICAL_HERNIA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '396347007',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Umbilical hernia (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Umbilical hernia',
    'Exomphalos',
    'Exumbilication',
    'Ernia ombelicale'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '44774003', // Parent from screenshot
      name: 'Disorder of umbilicus (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '414396006', // Parent from screenshot
      name: 'Hernia of anterior abdominal wall (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '414403008', // Associated morphology from screenshot
      name: 'Herniated structure (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '416631005', // Finding site from screenshot
      name: 'Structure of abdominopelvic cavity and/or content (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '439738000', // Finding site from screenshot
      name: 'Umbilical structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '414402003', // Associated morphology from screenshot
      name: 'Hernial opening (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};