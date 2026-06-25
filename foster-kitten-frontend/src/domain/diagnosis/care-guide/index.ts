// src/domain/diagnosis/care-guide/index.ts

import { FVR_CARE_GUIDE } from './guides/fvr';
import { CALICIVIRUS_CARE_GUIDE } from './guides/calicivirus';
import { PANLEUKOPENIA_CARE_GUIDE } from './guides/panleukopenia';
import { TOXOCARA_CATI_CARE_GUIDE } from './guides/toxocara-cati';
import { COCCIDIA_CARE_GUIDE } from './guides/coccidia';
import { GIARDIA_CARE_GUIDE } from './guides/giardia';
import { RINGWORM_CARE_GUIDE } from './guides/ringworm';
import { FLEA_DERMATOSIS_CARE_GUIDE } from './guides/flea-dermatosis';
import { FIV_CARE_GUIDE } from './guides/fiv';
import { EAR_MITES_CARE_GUIDE } from './guides/ear-mites';
import { CONGENITAL_MALFORMATIONS_CARE_GUIDE } from './guides/congenital-malformations';
import { UMBILICAL_HERNIA_CARE_GUIDE } from './guides/umbilical-hernia';
import { URI_CARE_GUIDE } from './guides/uri';
import { FELV_CARE_GUIDE } from './guides/felv';
import { FLEA_BITE_ANEMIA_CARE_GUIDE } from './guides/flea-bite-anemia';
// In the future, import other guides as they're created

/**
 * Registry of all care guides mapped by diagnosis ID
 */
export const CARE_GUIDE_MAPPINGS = {
  'fvr': FVR_CARE_GUIDE,
  'calicivirus': CALICIVIRUS_CARE_GUIDE,
  'panleukopenia': PANLEUKOPENIA_CARE_GUIDE,
  'toxocara-cati': TOXOCARA_CATI_CARE_GUIDE,
  'toxocariasis': TOXOCARA_CATI_CARE_GUIDE,
  'coccidia': COCCIDIA_CARE_GUIDE,
  'isospora': COCCIDIA_CARE_GUIDE,          // Basic isospora uses Coccidia guide
  'cystoisospora': COCCIDIA_CARE_GUIDE,
  'giardia': GIARDIA_CARE_GUIDE,            // Added Giardia care guide
  'giardiasis': GIARDIA_CARE_GUIDE,         // Alternative name mapping
  'ringworm': RINGWORM_CARE_GUIDE,          // Added Ringworm care guide
  'dermatophytosis': RINGWORM_CARE_GUIDE,   // Alternative medical name mapping
  'flea-dermatosis': FLEA_DERMATOSIS_CARE_GUIDE,  // Added Flea-Associated Dermatosis care guide
  'fiv': FIV_CARE_GUIDE,                           // Added FIV care guide
  'ear-mites': EAR_MITES_CARE_GUIDE,               // Added Ear Mites care guide
  'congenital-malformations': CONGENITAL_MALFORMATIONS_CARE_GUIDE, // Added Congenital Malformations care guide
  'congenital-defects': CONGENITAL_MALFORMATIONS_CARE_GUIDE,       // Alternative ID mapping
  'umbilical-hernia': UMBILICAL_HERNIA_CARE_GUIDE,                 // Added Umbilical Hernia care guide
  'uri': URI_CARE_GUIDE,                                           // Added URI care guide
  'felv': FELV_CARE_GUIDE,                                         // Added FeLV care guide
  'anemia': FLEA_BITE_ANEMIA_CARE_GUIDE,                           // Added Flea Bite Anemia care guide
  'flea-bite-anemia': FLEA_BITE_ANEMIA_CARE_GUIDE,                 // Alternative ID mapping
  // Add additional mappings as more guides are created
};

// Re-export types
export * from './types';