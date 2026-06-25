/**
 * File: hypothermia.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Hypothermia
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Hypothermia
 */
export const HYPOTHERMIA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '386689009',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Hypothermia (finding)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Hypothermia',
    'Body temperature below normal',
    'Decreased body temperature',
    'State of hypothermia',
    'Temperature subnormal',
    'Ipotermia'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '106168000', // Based on screenshot parent
      name: 'Body temperature below reference range (finding)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '897006', // From screenshot
      name: 'Below reference range (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '276885007', // From screenshot
      name: 'Core body temperature (observable entity)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    // Child concepts
    {
      conceptId: '89217005',
      name: 'Hypothermia - accidental (finding)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '13629008',
      name: 'Hypothermia caused by cold environment (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '49280007',
      name: 'Hypothermia not associated with low environmental temperature (finding)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '237153009',
      name: 'Hypothermia of newborn (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '15623007',
      name: 'Immersion hypothermia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '263675000',
      name: 'Induced hypothermia (finding)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '22481005',
      name: 'Newborn environmental hypothermia (disorder)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '386683002',
      name: 'Physiologically regulated hypothermia (finding)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};