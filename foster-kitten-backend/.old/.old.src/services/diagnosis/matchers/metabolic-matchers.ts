/**
 * File: metabolic-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for metabolic conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Fading Kitten Syndrome diagnoses
 * Note: FKS spans multiple categories but is primarily metabolic
 */
export function matchFadingKitten(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('fading kitten') || 
    name === 'fks' || 
    name.includes('failure to thrive')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'fading-kitten') {
    return true;
  }
  
  // Check by symptoms
  const hasFKSSymptoms = diagnosis.symptoms && 
    diagnosis.symptoms.some(s => 
      s.description.toLowerCase().includes('hypothermia')
    ) &&
    diagnosis.symptoms.some(s => 
      s.description.toLowerCase().includes('lethargy') || 
      s.description.toLowerCase().includes('weakness')
    );
  
  return hasFKSSymptoms;
}

/**
 * Matcher for detecting Hypothermia diagnoses
 */
export function matchHypothermia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('hypothermia') || 
    name.includes('low body temperature') || 
    name.includes('subnormal temperature') ||
    name.includes('temperature below normal')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'hypothermia') {
    return true;
  }
  
  // Check by category and common symptoms
  const isMetabolicWithLowTemperature = 
    diagnosis.category === 'metabolic' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('cold to touch') || 
      s.description.toLowerCase().includes('low temperature') ||
      s.description.toLowerCase().includes('below normal temperature') ||
      s.description.toLowerCase().includes('temperature below')
    );
  
  return isMetabolicWithLowTemperature;
}

/**
 * Matcher for detecting Hypoglycemia diagnoses
 */
export function matchHypoglycemia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('hypoglycemia') || 
    name.includes('hypoglycaemia') || 
    name.includes('low blood sugar') ||
    name.includes('low glucose')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'hypoglycemia') {
    return true;
  }
  
  // Check by category and common symptoms
  const isMetabolicWithHypoglycemiaSymptoms = 
    diagnosis.category === 'metabolic' && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('trembling') || 
      s.description.toLowerCase().includes('weakness') ||
      s.description.toLowerCase().includes('lethargy') ||
      s.description.toLowerCase().includes('seizure')
    );
  
  return isMetabolicWithHypoglycemiaSymptoms;
}