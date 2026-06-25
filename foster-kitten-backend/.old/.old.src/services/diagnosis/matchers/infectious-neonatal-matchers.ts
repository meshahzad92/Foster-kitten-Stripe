/**
 * File: infectious-neonatal-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for infectious conditions specific to neonates
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Neonatal Sepsis diagnoses
 */
export function matchNeonatalSepsis(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('sepsis') || 
    name.includes('septicemia') || 
    name.includes('blood infection') ||
    name.includes('bacteremia') ||
    (name.includes('neonatal') && name.includes('infect'))
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'sepsis') {
    return true;
  }
  
  // Check by category and common symptoms
  const isInfectiousWithSepsisSymptoms = 
    (diagnosis.category === 'infectious') && 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        (desc.includes('fever') || desc.includes('elevated temperature')) ||
        (desc.includes('lethargy') && desc.includes('severe')) ||
        desc.includes('sepsis') ||
        desc.includes('not responsive') ||
        desc.includes('failure to nurse') ||
        (desc.includes('system') && desc.includes('infection'))
      );
    });
  
  // Check for specific neonatal with infection symptoms
  const hasNeonatalWithInfectionSigns = diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        desc.includes('umbilical infection') || 
        desc.includes('infected umbilicus') ||
        desc.includes('omphalitis') ||
        ((desc.includes('not nursing') || desc.includes('refusing to nurse')) && 
         (desc.includes('weak') || desc.includes('listless')))
      );
    });
  
  return isInfectiousWithSepsisSymptoms || hasNeonatalWithInfectionSigns;
}