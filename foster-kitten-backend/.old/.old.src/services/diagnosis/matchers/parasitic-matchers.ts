/**
 * File: parasitic-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for parasitic conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Toxocariasis diagnoses
 */
export function matchToxocariasis(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('toxocara') || 
    name.includes('toxocariasis') || 
    name.includes('roundworm')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'toxocariasis') {
    return true;
  }
  
  // Check by category and common symptoms
  const isParasiticWithPotBelly = 
    diagnosis.category === 'parasitic' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('pot-bellied') || 
      s.description.toLowerCase().includes('pot belly') ||
      s.description.toLowerCase().includes('visible worms')
    );
  
  return isParasiticWithPotBelly;
}

/**
 * Matcher for detecting Coccidia diagnoses
 */
export function matchCoccidia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('coccidia') || 
    name.includes('coccidiosis') || 
    name.includes('isospora')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'coccidia' || id === 'isospora-colitis') {
    return true;
  }
  
  // Check by category and common symptoms
  const isParasiticWithDiarrhea = 
    diagnosis.category === 'parasitic' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('diarrhea') ||
      s.description.toLowerCase().includes('bloody stool')
    );
  
  return isParasiticWithDiarrhea;
}

/**
 * Matcher for detecting Giardia diagnoses
 */
export function matchGiardia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('giardia') || 
    name.includes('giardiasis') || 
    name.includes('giardiosis')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'giardia') {
    return true;
  }
  
  // Check by category and common symptoms
  const isParasiticWithMucousyStool = 
    diagnosis.category === 'parasitic' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('mucous') ||
      s.description.toLowerCase().includes('mucousy stool') ||
      s.description.toLowerCase().includes('watery diarrhea')
    );
  
  return isParasiticWithMucousyStool;
}

/**
 * Matcher for detecting Ear Mites diagnoses
 * Note: This spans parasitic and dermatological, but is primarily parasitic
 */
export function matchEarMites(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('ear mite') || 
    name.includes('otodectic mange') || 
    name.includes('otodectes')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'ear-mites') {
    return true;
  }
  
  // Check by category and common symptoms
  const isDermatologicalWithEarSymptoms = 
    (diagnosis.category === 'dermatological' || diagnosis.category === 'parasitic') && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('ear scratching') ||
      s.description.toLowerCase().includes('head shaking') ||
      s.description.toLowerCase().includes('ear discharge') ||
      s.description.toLowerCase().includes('dark ear debris')
    );
  
  return isDermatologicalWithEarSymptoms;
}

/**
 * Matcher for detecting Isospora Colitis diagnoses
 */
export function matchIsosporaColitis(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('isospora colitis') || 
    name.includes('parasitic colitis') || 
    name.includes('coccidial colitis') ||
    (name.includes('colitis') && 
      (name.includes('parasit') || name.includes('isospora') || name.includes('coccidia')))
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'isospora-colitis') {
    return true;
  }
  
  // Check for parasitic category with specific colitis symptoms
  const isParasiticWithColitis = 
    diagnosis.category === 'parasitic' && 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        (desc.includes('bloody') && desc.includes('stool')) ||
        (desc.includes('bloody') && desc.includes('diarrhea')) ||
        (desc.includes('colitis')) ||
        (desc.includes('straining') && desc.includes('defecate')) ||
        (desc.includes('mucus') && desc.includes('stool'))
      );
    });
  
  // Check for gastrointestinal with both parasitic and colitis indicators
  const isGIWithParasiticAndColitis = 
    diagnosis.category === 'gastrointestinal' &&
    (diagnosis.name.toLowerCase().includes('parasit') || diagnosis.name.toLowerCase().includes('isospora')) &&
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('bloody') || 
      s.description.toLowerCase().includes('straining') ||
      s.description.toLowerCase().includes('colitis')
    );
  
  return isParasiticWithColitis || isGIWithParasiticAndColitis;
}