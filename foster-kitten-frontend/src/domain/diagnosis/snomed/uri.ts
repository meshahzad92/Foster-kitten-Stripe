/**
 * File: uri.ts
 * Path: src/domain/diagnosis/snomed
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Upper respiratory infection
 */
export const URI_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '54150009',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Upper respiratory infection (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Upper respiratory infection',
    'URTI - Infection of the upper respiratory tract',
    'Upper respiratory tract infection',
    'URI - Upper respiratory infection',
    'Infezione delle alte vie respiratorie',
    'Upper respiratory infection, NOS',
    'Head cold, NOS'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '275498002', // Based on screenshot parent
      name: 'Disorder of upper respiratory system (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '312100003', // Based on screenshot parent
      name: 'Respiratory tract infection (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '441862004', // Pathological process from screenshot
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '58675001', // Finding site from screenshot
      name: 'Upper respiratory tract structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    }
  ]
};