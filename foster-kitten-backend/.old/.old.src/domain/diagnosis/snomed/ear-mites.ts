/**
 * File: ear-mites.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Otodectic Mange (Ear Mites)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Otodectic Mange (Ear Mites)
 */
export const EAR_MITES_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '55914005',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Infestation caused by Otodectes (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Ear mite infestation by Otodectes',
    'Infestation by Otodectes',
    'Otite otodetica',
    'Scabbia otodetica',
    'Otodectosis',
    'Rogna auricolare',
    'Otodectic mange',
    'Ear mange'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '6142004', // Based on screenshot parent
      name: 'Acariasis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '83292005', // Causative agent from screenshot
      name: 'Otodectes (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '418684008', // Pathological process from screenshot
      name: 'Parasitic process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concept
    {
      conceptId: '240678005', // Based on child concept in screenshot
      name: 'Infestation caused by Otodectes cynotis (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};