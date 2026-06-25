/**
 * File: index.ts (Barrel File)
 * Path: src/domain/diagnosis/snomed
 * 
 * Re-exports all SNOMED mappings for easy access
 */

// Export core SNOMED types
export * from '../snomed-types';

// Export individual condition mappings
export * from './calicivirus';
export * from './fvr';
export * from './fading-kitten';
export * from './toxocariasis';
export * from './coccidiosis';
export * from './giardiasis';
export * from '@/domain/diagnosis/snomed/flea-anemia';
export * from './ear-mites';
export * from './ringworm';
export * from './hypothermia';
export * from './hypoglycemia';
export * from './neonatal-diarrhea';
export * from './felv';
export * from './fiv';
export * from './congenital-malformation';
export * from './keratoconjunctivitis';
export * from './umbilical-hernia';
export * from './parasitic-colitis';
export * from './neonatal-sepsis';
export * from './panleukopenia';
export * from './constipation';  // Add the new constipation export

// Combined export of all mappings
import { CALICIVIRUS_MAPPING } from './calicivirus';
import { FVR_MAPPING } from './fvr';
import { FADING_KITTEN_MAPPING } from './fading-kitten';
import { TOXOCARIASIS_MAPPING } from './toxocariasis';
import { COCCIDIOSIS_MAPPING } from './coccidiosis';
import { GIARDIASIS_MAPPING } from './giardiasis';
import { FLEA_ANEMIA_MAPPING } from '@/domain/diagnosis/snomed/flea-anemia';
import { EAR_MITES_MAPPING } from './ear-mites';
import { RINGWORM_MAPPING } from './ringworm';
import { HYPOTHERMIA_MAPPING } from './hypothermia';
import { HYPOGLYCEMIA_MAPPING } from './hypoglycemia';
import { NEONATAL_DIARRHEA_MAPPING } from './neonatal-diarrhea';
import { FELV_MAPPING } from './felv';
import { FIV_MAPPING } from './fiv';
import { CONGENITAL_MALFORMATION_MAPPING } from './congenital-malformation';
import { KERATOCONJUNCTIVITIS_MAPPING } from './keratoconjunctivitis';
import { UMBILICAL_HERNIA_MAPPING } from './umbilical-hernia';
import { PARASITIC_COLITIS_MAPPING } from './parasitic-colitis';
import { NEONATAL_SEPSIS_MAPPING } from './neonatal-sepsis';
import { PANLEUKOPENIA_MAPPING } from './panleukopenia';
import { CONSTIPATION_MAPPING } from './constipation';  // Import the new mapping
import { SnomedMapping } from '../snomed-types';

/**
 * Combined mapping of internal diagnosis slug to its SNOMED metadata
 */
export const SNOMED_MAPPINGS: Record<string, SnomedMapping> = {
  'calicivirus': CALICIVIRUS_MAPPING,
  'fvr': FVR_MAPPING,
  'fading-kitten': FADING_KITTEN_MAPPING,
  'toxocariasis': TOXOCARIASIS_MAPPING,
  'coccidia': COCCIDIOSIS_MAPPING,
  'giardia': GIARDIASIS_MAPPING,
  'flea-infestation': FLEA_ANEMIA_MAPPING,
  'ear-mites': EAR_MITES_MAPPING,
  'ringworm': RINGWORM_MAPPING,
  'hypothermia': HYPOTHERMIA_MAPPING,
  'hypoglycemia': HYPOGLYCEMIA_MAPPING,
  'neonatal-diarrhea': NEONATAL_DIARRHEA_MAPPING,
  'felv': FELV_MAPPING,
  'fiv': FIV_MAPPING,
  'congenital-malformations': CONGENITAL_MALFORMATION_MAPPING,
  'conjunctivitis': KERATOCONJUNCTIVITIS_MAPPING,
  'umbilical-hernia': UMBILICAL_HERNIA_MAPPING,
  'isospora-colitis': PARASITIC_COLITIS_MAPPING,
  'sepsis': NEONATAL_SEPSIS_MAPPING,
  'panleukopenia': PANLEUKOPENIA_MAPPING,
  'constipation': CONSTIPATION_MAPPING  // Add the mapping to the export object
} as const;