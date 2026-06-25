/**
 * File: flea-anemia.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Flea Bite Anemia
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Flea Bite Anemia
 */
export const FLEA_ANEMIA_MAPPING: SnomedMapping = {
  // SNOMED CT concept ID from browser
  conceptId: '308031000009107',
  // Fully specified name from SNOMED CT
  fullySpecifiedName: 'Flea bite anemia (disorder)',
  // Common aliases and synonyms from SNOMED browser
  synonyms: [
    'Flea bite anemia',
    'Flea anemia',
    'Anemia da pulci',
    'Anemia da morso di pulce',
    'Anemia por picadura de pulga'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '271737000', // Based on screenshot parent
      name: 'Anemia due to blood loss (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '396332003', // Based on screenshot parent
      name: 'Disease caused by Arthropod (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '271737000', // Based on screenshot parent
      name: 'Hemoglobin below reference range (finding)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '308552006', // Based on screenshot parent
      name: 'Red blood cell count below reference range (finding)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '6402009', // Causative agent from screenshot
      name: 'Order Siphonaptera (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '131148009', // Due to attribute from screenshot
      name: 'Bleeding (finding)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '767002', // Interprets attribute from screenshot
      name: 'Red blood cell count (procedure)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '4757001', // Interprets attribute from screenshot
      name: 'Measurement of total hemoglobin concentration (procedure)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '30766002', // Has interpretation attribute from screenshot
      name: 'Below reference range (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};