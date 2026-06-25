/**
 * File: fading-kitten.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Fading Kitten Syndrome (custom mapping)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Fading Kitten Syndrome (FKS)
 * This is a custom concept not officially in SNOMED CT
 */
export const FADING_KITTEN_MAPPING: SnomedMapping = {
  // No official SNOMED CT concept ID for Fading Kitten Syndrome
  conceptId: 'custom-fks',
  // Marked as a custom concept (not official SNOMED)
  isCustomConcept: true,
  // Descriptive name indicating this is a shelter medicine term
  fullySpecifiedName: 'Fading Kitten Syndrome (shelter medicine term)',
  // Common aliases and synonyms
  synonyms: [
    'FKS', 
    'Failure to thrive in kittens', 
    'Neonatal inanition'
  ],
  // Related concepts that comprise the syndrome
  relatedConcepts: [
    {
      conceptId: '386689009',
      name: 'Hypothermia (finding)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '302866003',
      name: 'Hypoglycemia (disorder)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '91302008',
      name: 'Sepsis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '248325000',
      name: 'Malnutrition (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '276533002',
      name: 'Metabolic disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '128598002',
      name: 'Congenital abnormality of gastrointestinal tract (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '3415004',
      name: 'Cyanosis (finding)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '84229001',
      name: 'Fatigue (finding)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '367391008',
      name: 'Malaise (finding)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '414916001',
      name: 'Immune deficiency disorder (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    }
  ]
};