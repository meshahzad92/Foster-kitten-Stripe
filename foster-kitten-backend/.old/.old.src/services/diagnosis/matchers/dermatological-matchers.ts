/**
 * File: dermatological-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for dermatological conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Ringworm diagnoses
 */
export function matchRingworm(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('ringworm') || 
    name.includes('dermatophytosis') || 
    name.includes('tinea') ||
    name.includes('dermatophyte infection')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'ringworm') {
    return true;
  }
  
  // Check by category and common symptoms
  const isDermatologicalWithSkinLesions = 
    diagnosis.category === 'dermatological' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('circular lesion') || 
      s.description.toLowerCase().includes('hair loss') ||
      s.description.toLowerCase().includes('scaly patch') ||
      s.description.toLowerCase().includes('alopecia')
    );
  
  return isDermatologicalWithSkinLesions;
}

/**
 * Matcher for detecting Flea Infestation diagnoses
 */
export function matchFleaInfestation(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('flea') || 
    name.includes('flea bite anemia') || 
    name.includes('flea infestation')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'flea-infestation') {
    return true;
  }
  
  // Check by category and common symptoms
  const isDermatologicalWithItching = 
    diagnosis.category === 'dermatological' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('itching') ||
      s.description.toLowerCase().includes('visible fleas') ||
      s.description.toLowerCase().includes('flea dirt') ||
      s.description.toLowerCase().includes('pale gums')
    );
  
  return isDermatologicalWithItching;
}