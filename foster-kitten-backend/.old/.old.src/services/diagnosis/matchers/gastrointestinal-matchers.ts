/**
 * File: gastrointestinal-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for gastrointestinal conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Neonatal Diarrhea diagnoses
 */
export function matchNeonatalDiarrhea(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('neonatal diarrhea') || 
    name.includes('neonatal diarrhoea') || 
    name.includes('neonatal diarrhea complex') ||
    name.includes('kitten diarrhea')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'neonatal-diarrhea') {
    return true;
  }
  
  // Check by category and age/symptoms
  const isGastrointestinalWithDiarrhea = 
    diagnosis.category === 'gastrointestinal' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('diarrhea') || 
      s.description.toLowerCase().includes('loose stool') ||
      s.description.toLowerCase().includes('watery stool')
    );
  
  return isGastrointestinalWithDiarrhea;
}

/**
 * Matcher for detecting Constipation diagnoses
 */
export function matchConstipation(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('constipation') || 
    name.includes('difficulty defecating') || 
    name.includes('difficult bowel movement') ||
    name.includes('hard stool')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'constipation') {
    return true;
  }
  
  // Check by category and symptoms
  const isGastrointestinalWithConstipationSymptoms = 
    diagnosis.category === 'gastrointestinal' && 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        desc.includes('straining to defecate') || 
        desc.includes('hard stool') ||
        desc.includes('infrequent defecation') ||
        desc.includes('difficulty passing stool') ||
        desc.includes('decreased bowel movements')
      );
    });
  
  return isGastrointestinalWithConstipationSymptoms;
}