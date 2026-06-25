/**
 * File: keratoconjunctivitis.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Keratoconjunctivitis
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Keratoconjunctivitis
 */
export const KERATOCONJUNCTIVITIS_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '88151007',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Keratoconjunctivitis (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Keratoconjunctivitis',
    'Superficial keratitis with conjunctivitis',
    'Keratoconjunctivitis, NOS'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '9826008', // Parent from screenshot
      name: 'Conjunctivitis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '37186007', // Parent from screenshot
      name: 'Keratitis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '28726007', // Finding site from screenshot
      name: 'Corneal structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '244486005', // Finding site from screenshot
      name: 'Conjunctival structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '409774005', // Associated morphology from screenshot
      name: 'Inflammatory morphology (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};