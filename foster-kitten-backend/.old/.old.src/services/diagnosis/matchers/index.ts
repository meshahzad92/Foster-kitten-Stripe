/**
 * File: index.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Exports all diagnosis matchers as a combined registry
 */

import { Diagnosis } from '@/domain/diagnosis/types';
import { matchCalicivirus, matchFVR } from './respiratory-matchers';
import { matchFadingKitten, matchHypothermia, matchHypoglycemia } from './metabolic-matchers';
import { 
  matchToxocariasis, 
  matchCoccidia, 
  matchGiardia, 
  matchEarMites, 
  matchIsosporaColitis 
} from './parasitic-matchers';
import { matchRingworm, matchFleaInfestation } from './dermatological-matchers';
import { matchFeLV, matchFIV, matchPanleukopenia } from './infectious-matchers';
import { matchNeonatalDiarrhea, matchConstipation } from './gastrointestinal-matchers';
import { matchCongenitalMalformations, matchUmbilicalHernia } from './congenital-matchers';
import { matchConjunctivitis } from './ophthalmologic-matchers';
import { matchNeonatalSepsis } from './infectious-neonatal-matchers';

/**
 * Combined registry of all diagnosis matchers
 */
export const DIAGNOSIS_MATCHERS: Record<string, (diagnosis: Diagnosis) => boolean> = {
  // Respiratory conditions
  'calicivirus': matchCalicivirus,
  'fvr': matchFVR,
  
  // Metabolic conditions
  'fading-kitten': matchFadingKitten,
  'hypothermia': matchHypothermia,
  'hypoglycemia': matchHypoglycemia,
  
  // Parasitic conditions
  'toxocariasis': matchToxocariasis,
  'coccidia': matchCoccidia,
  'giardia': matchGiardia,
  'ear-mites': matchEarMites,
  'isospora-colitis': matchIsosporaColitis,
  
  // Dermatological conditions
  'ringworm': matchRingworm,
  'flea-infestation': matchFleaInfestation,
  
  // Infectious/Immunological conditions
  'felv': matchFeLV,
  'fiv': matchFIV,
  'sepsis': matchNeonatalSepsis,
  'panleukopenia': matchPanleukopenia,
  
  // Gastrointestinal conditions
  'neonatal-diarrhea': matchNeonatalDiarrhea,
  'constipation': matchConstipation,
  
  // Congenital/Developmental conditions
  'congenital-malformations': matchCongenitalMalformations,
  'umbilical-hernia': matchUmbilicalHernia,
  
  // Ophthalmologic conditions
  'conjunctivitis': matchConjunctivitis
};