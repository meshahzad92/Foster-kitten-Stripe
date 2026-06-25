/**
 * File: respiratory-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for respiratory conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Calicivirus diagnoses
 */
export function matchCalicivirus(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name (most common case)
  const name = diagnosis.name.toLowerCase();
  if (name.includes('calicivirus') || name === 'fcv') {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'calicivirus') {
    return true;
  }
  
  // Check by category and symptoms
  const isRespiratoryWithOralUlcers = 
    diagnosis.category === 'respiratory' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('oral ulcer') || 
      s.description.toLowerCase().includes('mouth ulcer')
    );
  
  return isRespiratoryWithOralUlcers;
}

/**
 * Matcher for detecting FVR diagnoses
 */
export function matchFVR(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('rhinotracheitis') || 
    name.includes('herpesvirus') || 
    name === 'fvr' || 
    name === 'fhv-1' || 
    name === 'fhv'
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'fvr') {
    return true;
  }
  
  // Check by symptoms
  const isRespiratoryWithConjunctivitis = 
    diagnosis.category === 'respiratory' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('conjunctivitis') || 
      s.description.toLowerCase().includes('eye discharge')
    );
  
  return isRespiratoryWithConjunctivitis;
}