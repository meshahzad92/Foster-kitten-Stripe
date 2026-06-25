/**
 * File: ophthalmologic-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for ophthalmologic conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Keratoconjunctivitis/Conjunctivitis diagnoses
 */
export function matchConjunctivitis(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('conjunctivitis') || 
    name.includes('keratoconjunctivitis') || 
    name.includes('pink eye') ||
    name.includes('eye inflammation') ||
    name.includes('keratitis') ||
    (name.includes('eye') && name.includes('inflam'))
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'conjunctivitis') {
    return true;
  }
  
  // Check by category and symptoms
  const hasEyeInflammationSymptoms = 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        desc.includes('red eye') || 
        desc.includes('eye discharge') ||
        desc.includes('conjunctival redness') ||
        desc.includes('eye irritation') ||
        desc.includes('squinting') ||
        desc.includes('ocular discharge') ||
        desc.includes('corneal') ||
        desc.includes('conjunctiv')
      );
    });
  
  // URI with eye symptoms is often associated with conjunctivitis
  const isRespiratoryWithEyeSymptoms = 
    diagnosis.category === 'respiratory' && hasEyeInflammationSymptoms;
    
  return isRespiratoryWithEyeSymptoms || hasEyeInflammationSymptoms;
}