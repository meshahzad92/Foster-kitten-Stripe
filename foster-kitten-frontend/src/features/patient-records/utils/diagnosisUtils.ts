/**
 * File: diagnosisUtils.ts
 * Path: src/features/patient-records/utils
 */

import { 
  Diagnosis, 
  DiagnosisStatus, 
  DiagnosisSeverity,
  DiagnosisCategory,
  Medication,
  TreatmentProtocol,
  DIAGNOSES,
  MEDICATIONS,
  TREATMENT_PROTOCOLS
} from '@/domain/diagnosis';

/**
 * Format a diagnosis date for display
 */
export function formatDiagnosisDate(date?: string): string {
  if (!date) return 'N/A';
  
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Get color for diagnosis status
 */
export function getDiagnosisStatusColor(status: DiagnosisStatus): string {
  const colors = {
    'active': 'blue',
    'resolved': 'green'
  };
  
  return colors[status] || 'gray';
}

/**
 * Get label for diagnosis status
 */
export function getDiagnosisStatusLabel(status: DiagnosisStatus): string {
  const labels = {
    'active': 'Active',
    'resolved': 'Resolved'
  };
  
  return labels[status] || 'Unknown';
}

/**
 * Get label for diagnosis severity
 */
export function getDiagnosisSeverityLabel(severity: DiagnosisSeverity): string {
  const labels = {
    'mild': 'Mild',
    'moderate': 'Moderate',
    'severe': 'Severe'
  };
  
  return labels[severity] || 'Unknown';
}

/**
 * Sort diagnoses by date, with most recent first
 */
export function sortDiagnosesByDate(diagnoses: Diagnosis[]): Diagnosis[] {
  return [...diagnoses].sort((a, b) => {
    // For resolved diagnoses, sort by resolution date
    if (a.resolutionDate && b.resolutionDate) {
      return new Date(b.resolutionDate).getTime() - new Date(a.resolutionDate).getTime();
    }
    
    // For active diagnoses or mixed comparison, sort by diagnosis date
    return new Date(b.diagnosisDate).getTime() - new Date(a.diagnosisDate).getTime();
  });
}

/**
 * Get suggested medications for a diagnosis
 */
export function getSuggestedMedications(diagnosisName: string): Medication[] {
  // Find the diagnosis by name
  const diagnosisEntry = Object.values(DIAGNOSES).find(d => d.name === diagnosisName);
  
  if (!diagnosisEntry) return [];
  
  // Get suggested medications
  const medicationNames = 'recommendedMedications' in diagnosisEntry 
    ? (diagnosisEntry.recommendedMedications as string[]) 
    : [];
  
  // Map medication names to medication objects
  return medicationNames.map((medName: string) => {
    const medication = MEDICATIONS[medName];
    
    return {
      name: medication.name,
      dosage: medication.defaultDosage || '',
      frequency: medication.defaultFrequency || '',
      duration: medication.defaultDuration || '',
      notes: ''
    };
  });
}

/**
 * Get suggested treatment protocols for a diagnosis
 */
export function getSuggestedProtocols(diagnosisName: string): TreatmentProtocol[] {
  return Object.values(TREATMENT_PROTOCOLS)
    .filter(protocol => 
      protocol.applicableDiagnoses.some(id => 
        DIAGNOSES[id.toString()]?.name === diagnosisName
      )
    )
    .map(protocol => ({
      description: protocol.name, // Map name to description
      instructions: protocol.instructions,
      duration: '', // Add required field
      followUpRequired: protocol.requiresVetApproval || false,
      notes: '' // Add required field
    }));
}

/**
 * Check if a diagnosis requires immediate attention
 */
export function requiresImmediate(diagnosis: Diagnosis): boolean {
  return diagnosis.severity === 'severe' && diagnosis.status === 'active';
}

/**
 * Get color for a diagnosis category
 * @returns A Tailwind color name that can be used with various utility classes
 */
export function getCategoryColor(category: DiagnosisCategory): string {
  // Map diagnosis categories to our theme colors
  // This preserves the original color assignments while providing a central place to manage them
  const colors: Record<string, string> = {
    'respiratory': 'indigo',
    'gastrointestinal': 'amber',
    'parasitic': 'lime',
    'infectious': 'orange',
    'nutritional': 'emerald',
    'developmental': 'cyan',
    'neurological': 'purple',
    'immunological': 'fuchsia',
    'metabolic': 'teal',
    'congenital': 'sky',
    'behavioral': 'violet',
    'traumatic': 'rose',
    'dermatological': 'pink',
    'musculoskeletal': 'blue',
    'other': 'gray'
  };
  
  return colors[category] || 'gray';
}

/**
 * Get CSS variable-based color classes for a diagnosis category
 * This provides a more themeable alternative to the direct Tailwind colors
 */
export function getCategorySectionClasses(category: DiagnosisCategory): {
  text: string;
  bg: string;
  border: string;
  highlight: string;
} {
  // Get the base color name to use for looking up semantic classes
  const baseColor = getCategoryColor(category);
  
  // Return CSS variable-based classes
  // For now, map to the section-diagnosis variables, but in future we could add
  // section-diagnosis-category-specific variables for more granular control
  return {
    text: 'text-section-diagnosis-text',
    bg: 'bg-section-diagnosis-bg',
    border: 'border-section-diagnosis-border',
    highlight: 'text-section-diagnosis-highlight',
  };
}

/**
 * Filter diagnoses by primary or secondary categories
 * @param diagnoses List of diagnoses to filter
 * @param categories Categories to filter by
 * @param matchType Determines if diagnosis should match any or all categories
 * @returns Filtered list of diagnoses
 */
export function filterDiagnosesByCategories(
  diagnoses: Diagnosis[],
  categories: DiagnosisCategory[],
  matchType: 'any' | 'all' = 'any'
): Diagnosis[] {
  if (!categories.length) {
    return diagnoses;
  }
  
  return diagnoses.filter(diagnosis => {
    // Extract all categories (primary + secondary)
    const diagnosisCategories = [
      diagnosis.category,
      ...(diagnosis.secondaryCategories || [])
    ];
    
    if (matchType === 'any') {
      // Match if any of the filter categories are present
      return categories.some(category => diagnosisCategories.includes(category));
    } else {
      // Match only if all filter categories are present
      return categories.every(category => diagnosisCategories.includes(category));
    }
  });
}

/**
 * Enhanced version of groupDiagnosesByCategory that can include secondary categories
 * @param diagnoses List of diagnoses to group
 * @param includeSecondary Whether to include secondary categories in grouping
 * @returns Object with categories as keys and arrays of diagnoses as values
 */
export function groupDiagnosesByCategory(
  diagnoses: Diagnosis[],
  includeSecondary: boolean = false
): Record<string, Diagnosis[]> {
  const grouped: Record<string, Diagnosis[]> = {};
  
  // Initialize empty arrays for all categories
  Object.values(DiagnosisCategory).forEach(category => {
    grouped[category] = [];
  });
  
  // Group diagnoses by categories
  diagnoses.forEach(diagnosis => {
    // Add to primary category
    if (!grouped[diagnosis.category]) {
      grouped[diagnosis.category] = [];
    }
    grouped[diagnosis.category].push(diagnosis);
    
    // Add to secondary categories if requested
    if (includeSecondary && diagnosis.secondaryCategories) {
      diagnosis.secondaryCategories.forEach(secondaryCategory => {
        if (!grouped[secondaryCategory]) {
          grouped[secondaryCategory] = [];
        }
        // Prevent duplicates
        if (!grouped[secondaryCategory].some(d => d.id === diagnosis.id)) {
          grouped[secondaryCategory].push(diagnosis);
        }
      });
    }
  });
  
  return grouped;
}

/**
 * Count active diagnoses by severity
 */
export function countDiagnosesBySeverity(diagnoses: Diagnosis[]): Record<DiagnosisSeverity, number> {
  const activeDiagnoses = diagnoses.filter(d => d.status === 'active');
  
  return activeDiagnoses.reduce((counts, diagnosis) => {
    counts[diagnosis.severity] = (counts[diagnosis.severity] || 0) + 1;
    return counts;
  }, {} as Record<DiagnosisSeverity, number>);
}

/**
 * Find all diagnoses that have a specific category either as primary or secondary
 * @param diagnoses List of diagnoses to search
 * @param category Category to search for
 * @returns Diagnoses with the specified category
 */
export function findDiagnosesWithCategory(
  diagnoses: Diagnosis[],
  category: DiagnosisCategory
): Diagnosis[] {
  return diagnoses.filter(diagnosis => {
    // Check primary category
    if (diagnosis.category === category) {
      return true;
    }
    
    // Check secondary categories
    return diagnosis.secondaryCategories?.includes(category) || false;
  });
}

/**
 * Get all unique symptoms across diagnoses
 */
export function getAllSymptoms(diagnoses: Diagnosis[]): string[] {
  const uniqueSymptoms = new Set<string>();
  
  diagnoses.forEach(diagnosis => {
    diagnosis.symptoms.forEach(symptom => {
      uniqueSymptoms.add(symptom.description);
    });
  });
  
  return Array.from(uniqueSymptoms);
}

/**
 * Get all categories (primary and secondary) used across the given diagnoses
 */
export function getAllUsedCategories(diagnoses: Diagnosis[]): DiagnosisCategory[] {
  const uniqueCategories = new Set<DiagnosisCategory>();
  
  diagnoses.forEach(diagnosis => {
    // Add primary category
    uniqueCategories.add(diagnosis.category);
    
    // Add secondary categories
    if (diagnosis.secondaryCategories) {
      diagnosis.secondaryCategories.forEach(category => {
        uniqueCategories.add(category);
      });
    }
  });
  
  return Array.from(uniqueCategories);
}