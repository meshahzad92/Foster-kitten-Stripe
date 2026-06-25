/**
 * File: fvr.ts
 * Path: src/domain/diagnosis/snomed
 * 
 * SNOMED CT mapping for Feline Viral Rhinotracheitis (FVR)
 */

import { SnomedRelationshipType } from '../snomed-types';
import { SnomedMapping } from '../snomed-types';

/**
 * SNOMED mapping for Feline Viral Rhinotracheitis (FVR)
 */
export const FVR_MAPPING: SnomedMapping = {
  // Updated to the disorder concept ID from SNOMED CT rather than organism concept
  conceptId: '336491000009108',
  // Updated fully specified name from SNOMED CT
  fullySpecifiedName: 'Feline viral rhinotracheitis (disorder)',
  // Common aliases and synonyms from SNOMED CT
  synonyms: [
    'Feline viral rhinotracheitis',
    'FVR',
    'Rinotraqueítis vírica felina',
    'Feline herpesvirus-1 infection',
    'FHV-1 infection'
  ],
  // Relationships based on the SNOMED CT browser data
  relatedConcepts: [
    {
      conceptId: '362906002',
      name: 'Disease caused by Alphaherpesvirinae (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '301226008',
      name: 'Infection of skin and/or mucous membrane caused by Herpes virus (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '23986001',
      name: 'Infectious disease of mucous membrane (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '68272006',
      name: 'Nasal infection (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '36981009',
      name: 'Rhinitis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '29092000',
      name: 'Soft tissue infection (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '28681000',
      name: 'Viral tracheitis (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '75570004',
      name: 'Viral upper respiratory tract infection (disorder)',
      relationshipType: SnomedRelationshipType.IS_A
    },
    {
      conceptId: '95896000',
      name: 'Structure of mucous membrane of nose (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '53085002',
      name: 'Tracheal structure (body structure)',
      relationshipType: SnomedRelationshipType.FINDING_SITE
    },
    {
      conceptId: '9707008',
      name: 'Felid herpesvirus 1 (organism)',
      relationshipType: SnomedRelationshipType.CAUSATIVE_AGENT
    },
    {
      conceptId: '441862004',
      name: 'Infectious process (qualifier value)',
      relationshipType: SnomedRelationshipType.CUSTOM
    },
    {
      conceptId: '442006005',
      name: 'Inflammatory morphology (morphologic abnormality)',
      relationshipType: SnomedRelationshipType.CUSTOM
    }
  ]
};