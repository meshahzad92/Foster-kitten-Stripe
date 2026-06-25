/**
 * File: congenital-matchers.ts
 * Path: src/services/diagnosis/matchers
 * 
 * Matcher functions for congenital and developmental conditions
 */

import { Diagnosis } from '@/domain/diagnosis/types';

/**
 * Matcher for detecting Congenital Malformation diagnoses
 */
export function matchCongenitalMalformations(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('congenital malformation') || 
    name.includes('birth defect') || 
    name.includes('congenital anomaly') ||
    name.includes('congenital syndrome') ||
    name.includes('multiple congenital')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'congenital-defects' || id === 'congenital-malformations') {
    return true;
  }
  
  // Check by category and symptoms
  const isCongenitalWithAbnormalities = 
    (diagnosis.category === 'congenital' || diagnosis.category === 'developmental') && 
    diagnosis.symptoms?.some(s => 
      s.description.toLowerCase().includes('abnormal') || 
      s.description.toLowerCase().includes('deformity') ||
      s.description.toLowerCase().includes('malformation') ||
      s.description.toLowerCase().includes('birth defect')
    );
  
  return isCongenitalWithAbnormalities;
}

/**
 * Matcher for detecting Umbilical Hernia diagnoses
 */
export function matchUmbilicalHernia(diagnosis: Diagnosis): boolean {
  if (!diagnosis) return false;
  
  // Check by name
  const name = diagnosis.name.toLowerCase();
  if (
    name.includes('umbilical hernia') || 
    name.includes('hernia of the umbilicus') || 
    name.includes('umbilical bulge') ||
    name.includes('exomphalos') ||
    name.includes('umbilical defect')
  ) {
    return true;
  }
  
  // Check by ID
  const id = diagnosis.id.toString();
  if (id === 'umbilical-hernia') {
    return true;
  }
  
  // Check by category and symptoms
  const isCongenitalWithUmbilicalSymptoms = 
    (diagnosis.category === 'congenital') && 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        desc.includes('umbilical') && 
        (desc.includes('bulge') || 
         desc.includes('swelling') || 
         desc.includes('protrusion') ||
         desc.includes('lump'))
      );
    });
  
  // More general match for descriptions that don't explicitly mention umbilical
  const hasUmbilicalHerniaSymptoms = 
    diagnosis.symptoms?.some(s => {
      const desc = s.description.toLowerCase();
      return (
        (desc.includes('umbilical') || desc.includes('belly button') || desc.includes('navel')) && 
        (desc.includes('hernia') || desc.includes('bulge') || desc.includes('swelling'))
      );
    });
  
  return isCongenitalWithUmbilicalSymptoms || hasUmbilicalHerniaSymptoms;
}