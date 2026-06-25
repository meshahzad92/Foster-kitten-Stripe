/**
 * File: hypoglycemia.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Hypoglycemia
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Hypoglycemia
 */
export const HYPOGLYCEMIA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '302866003',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Hypoglycemia (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Hypoglycemia',
    'Hypoglycaemia',
    'Hypoglycemic disorder',
    'Low blood sugar'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '362969004', // Based on screenshot parent
      name: 'Disorder of endocrine system (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '237632004', // Based on screenshot parent
      name: 'Hypoglycemic disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '113331007', // Finding site from screenshot
      name: 'Structure of endocrine system (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '897006', // Has interpretation from screenshot
      name: 'Below reference range (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '365760004', // Interprets attribute from screenshot 
      name: 'Blood glucose concentration (observable entity)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concepts
    {
      conceptId: '85828009',
      name: 'Iatrogenic hypoglycemia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '73305008',
      name: 'Neonatal hypoglycemia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '399881003',
      name: 'Nocturnal hypoglycemia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '237637005',
      name: 'Non-diabetic hypoglycemia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};