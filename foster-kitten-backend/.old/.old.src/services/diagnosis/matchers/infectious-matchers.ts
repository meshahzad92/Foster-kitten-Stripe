/**
 * File: infectious-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for infectious and immunological conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting FeLV diagnoses
 */
export function matchFeLV(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('feline leukemia') || 
    name.includes('feline leukaemia') || 
    name === 'felv' ||
    name.includes('leukemia virus') ||
    name.includes('lymphosarcoma')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'felv') {
    return true;
  }
  
  // Check by category and symptoms
  const isInfectiousWithImmuneSymptoms = 
    (diagnosis.category === 'infectious' || diagnosis.category === 'immunological') && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('anemia') || 
      s.description.toLowerCase().includes('poor appetite') ||
      s.description.toLowerCase().includes('weight loss') ||
      s.description.toLowerCase().includes('lethargy') ||
      s.description.toLowerCase().includes('recurring infections') ||
      s.description.toLowerCase().includes('enlarged lymph nodes')
    );
  
  return isInfectiousWithImmuneSymptoms;
}

/**
 * Matcher for detecting FIV diagnoses
 */
export function matchFIV(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('feline immunodeficiency') || 
    name === 'fiv' ||
    name.includes('immunodeficiency virus') ||
    name.includes('cat aids')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'fiv') {
    return true;
  }
  
  // Check by category and symptoms
  const isInfectiousWithImmuneDeficiency = 
    (diagnosis.category === 'infectious' || diagnosis.category === 'immunological') && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('recurring infections') || 
      s.description.toLowerCase().includes('poor coat condition') ||
      s.description.toLowerCase().includes('enlarged lymph') ||
      s.description.toLowerCase().includes('immunodeficiency') ||
      s.description.toLowerCase().includes('mouth inflammation') ||
      s.description.toLowerCase().includes('weight loss')
    );
  
  return isInfectiousWithImmuneDeficiency;
}

/**
 * Matcher for detecting Panleukopenia diagnoses
 */
export function matchPanleukopenia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('panleukopenia') || 
    name.includes('panleucopenia') || 
    name.includes('feline distemper') ||
    name.includes('feline parvovirus') ||
    name.includes('feline infectious enteritis')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'panleukopenia') {
    return true;
  }
  
  // Check by category and symptoms
  const hasCharacteristicGISymptoms = 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        desc.includes('severe vomiting') || 
        (desc.includes('diarrhea') && desc.includes('severe')) ||
        (desc.includes('bloody') && desc.includes('diarrhea'))
      );
    });
  
  const isInfectiousWithLowWBC = 
    diagnosis.category === 'infectious' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('low white blood cell') || 
      s.description.toLowerCase().includes('leukopenia') ||
      s.description.toLowerCase().includes('neutropenia')
    );
    
  const isInfectiousWithCharacteristicSymptoms = 
    diagnosis.category === 'infectious' && 
    hasCharacteristicGISymptoms &&
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('fever') || 
      s.description.toLowerCase().includes('dehydration') ||
      s.description.toLowerCase().includes('lethargy')
    );
  
  return isInfectiousWithLowWBC || isInfectiousWithCharacteristicSymptoms;
}