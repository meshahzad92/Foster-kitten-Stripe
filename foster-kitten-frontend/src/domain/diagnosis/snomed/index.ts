/**
 * File: index.ts
 * Path: src/domain/diagnosis/snomed
 */

// Export core SNOMED types
export * from '../snomed-types';

// Export individual condition mappings
export * from './calicivirus';
export * from './fvr';
export * from './toxocariasis';
export * from './coccidiosis';
export * from './giardiasis';
export * from '@/domain/diagnosis/snomed/flea-anemia';
export * from './ear-mites';
export * from './ringworm';
export * from './felv';
export * from './fiv';
export * from './congenital-malformation';
export * from './umbilical-hernia';
export * from './panleukopenia';
export * from './anemia';
export * from './flea-dermatosis';
export * from './uri';

// Combined export of all mappings
import { CALICIVIRUS_MAPPING } from './calicivirus';
import { FVR_MAPPING } from './fvr';
import { TOXOCARIASIS_MAPPING } from './toxocariasis';
import { COCCIDIOSIS_MAPPING } from './coccidiosis';
import { GIARDIASIS_MAPPING } from './giardiasis';
import { FLEA_ANEMIA_MAPPING } from '@/domain/diagnosis/snomed/flea-anemia';
import { EAR_MITES_MAPPING } from './ear-mites';
import { RINGWORM_MAPPING } from './ringworm';
import { FELV_MAPPING } from './felv';
import { FIV_MAPPING } from './fiv';
import { CONGENITAL_MALFORMATION_MAPPING } from './congenital-malformation';
import { UMBILICAL_HERNIA_MAPPING } from './umbilical-hernia';
import { PANLEUKOPENIA_MAPPING } from './panleukopenia';
import { ANEMIA_MAPPING } from './anemia';
import { FLEA_DERMATOSIS_MAPPING } from './flea-dermatosis';
import { URI_MAPPING } from './uri';
import { SnomedMapping } from '../snomed-types';

/**
 * Combined mapping of internal diagnosis slug to its SNOMED metadata
 */
export const SNOMED_MAPPINGS: Record<string, SnomedMapping> = {
  'calicivirus': CALICIVIRUS_MAPPING,
  'fvr': FVR_MAPPING,
  'toxocariasis': TOXOCARIASIS_MAPPING,
  'coccidia': COCCIDIOSIS_MAPPING,
  'giardia': GIARDIASIS_MAPPING,
  // 'flea-infestation': FLEA_ANEMIA_MAPPING, // Commented out - flea infestation is a finding, not a diagnosis
  'ear-mites': EAR_MITES_MAPPING,
  'ringworm': RINGWORM_MAPPING,
  'felv': FELV_MAPPING,
  'fiv': FIV_MAPPING,
  'congenital-malformations': CONGENITAL_MALFORMATION_MAPPING,
  'umbilical-hernia': UMBILICAL_HERNIA_MAPPING,
  'panleukopenia': PANLEUKOPENIA_MAPPING,
  'anemia': ANEMIA_MAPPING,
  'flea-dermatosis': FLEA_DERMATOSIS_MAPPING,
  'uri': URI_MAPPING
} as const;