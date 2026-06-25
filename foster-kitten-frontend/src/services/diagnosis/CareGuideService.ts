// src/services/diagnosis/CareGuideService.ts

import { CareGuide } from '@/domain/diagnosis/care-guide/types';
import { CARE_GUIDE_MAPPINGS } from '@/domain/diagnosis/care-guide';
import { DiagnosisError, DiagnosisErrorCodes, Diagnosis } from '@/domain/diagnosis';

// Map from diagnosis names to care guide keys
const NAME_TO_CARE_GUIDE_KEY_MAP: Record<string, string> = {
  // Common names exactly as they appear in your system
  'Feline Viral Rhinotracheitis (FVR)': 'fvr',
  'Feline Calicivirus (FCV)': 'calicivirus',
  'Feline Panleukopenia (FPV)': 'panleukopenia', 
  'Toxocariasis (Roundworms)': 'toxocariasis',
  'Coccidiosis': 'coccidia',
  'Giardiasis': 'giardia',
  'Dermatophytosis (Ringworm)': 'ringworm',
  'Ringworm': 'ringworm',
  'Flea-Associated Dermatosis': 'flea-dermatosis',
  'Feline Immunodeficiency Virus (FIV)': 'fiv',
  'Otodectic Mange (Ear Mites)': 'ear-mites',
  'Ear Mites': 'ear-mites',
  'Congenital Malformations': 'congenital-malformations',
  'Umbilical Hernia': 'umbilical-hernia',
  'Upper Respiratory Infection (URI)': 'uri',
  'Feline Leukemia Virus (FeLV)': 'felv',
  'Flea Bite Anemia': 'anemia',
  'Anemia': 'anemia',
  // Add more mappings as needed for other diagnoses
};

/**
 * Helper function to normalize a name for consistent matching
 */
function normalizeName(name: string): string {
  return name.toLowerCase().trim();
}

/**
 * Find the appropriate care guide key for a diagnosis based on its name
 */
function findCareGuideKeyForDiagnosis(diagnosis: Diagnosis): string | null {
  // First try exact match in the mapping dictionary
  if (NAME_TO_CARE_GUIDE_KEY_MAP[diagnosis.name]) {
    return NAME_TO_CARE_GUIDE_KEY_MAP[diagnosis.name];
  }
  
  // Try normalized name matching
  const normalizedName = normalizeName(diagnosis.name);
  for (const [diagnosisName, careGuideKey] of Object.entries(NAME_TO_CARE_GUIDE_KEY_MAP)) {
    if (normalizeName(diagnosisName) === normalizedName) {
      return careGuideKey;
    }
  }
  
  // Special case for various ringworm naming patterns
  if (normalizedName.includes('ringworm') || normalizedName.includes('dermatophytosis')) {
    return 'ringworm';
  }
  
  // Return null if no match found
  return null;
}

/**
 * Service responsible for providing access to care guides for diagnoses
 */
export class CareGuideService {
  private static instance: CareGuideService;

  private constructor() {}

  /**
   * Get the singleton instance
   */
  public static getInstance(): CareGuideService {
    if (!CareGuideService.instance) {
      CareGuideService.instance = new CareGuideService();
    }
    return CareGuideService.instance;
  }

  /**
   * Extract the base ID from a diagnosis ID string
   * This handles cases where the ID might be in a complex format
   */
  private extractBaseId(diagnosisId: string): string {
    // If the ID contains underscores, take the last part
    if (diagnosisId.includes('_')) {
      return diagnosisId.split('_').pop() || diagnosisId;
    }

    return diagnosisId;
  }

  /**
   * Get care guide for a specific diagnosis by ID
   * @param diagnosisId The diagnosis ID to get care guide for
   * @returns The care guide or null if none exists
   */
  getCareGuideById(diagnosisId: string): CareGuide | null {
    try {
      const baseId = this.extractBaseId(diagnosisId);
      return CARE_GUIDE_MAPPINGS[baseId] || null;
    } catch (error) {
      console.error('Error retrieving care guide by ID:', error);
      return null;
    }
  }

  /**
   * Get care guide for a diagnosis object - Using name-based matching only
   * @param diagnosis The diagnosis object
   * @returns The care guide or null if none exists
   */
  getCareGuide(diagnosis: Diagnosis): CareGuide | null {
    try {
      // Find care guide key based on diagnosis name
      const careGuideKey = findCareGuideKeyForDiagnosis(diagnosis);
      
      // If we found a mapping and it exists in CARE_GUIDE_MAPPINGS, return it
      if (careGuideKey && CARE_GUIDE_MAPPINGS[careGuideKey]) {
        return CARE_GUIDE_MAPPINGS[careGuideKey];
      }
      
      // If no mapping found by name, return null
      return null;
    } catch (error) {
      console.error('Error retrieving care guide:', error);
      return null;
    }
  }

  /**
   * Check if a care guide exists for a given diagnosis - Using name-based matching only
   * @param diagnosis The diagnosis to check
   * @returns Boolean indicating if a care guide exists
   */
  hasCareGuide(diagnosis: Diagnosis): boolean {
    if (!diagnosis) return false;
    
    // Find care guide key based on diagnosis name
    const careGuideKey = findCareGuideKeyForDiagnosis(diagnosis);
    
    // Return true if a care guide exists for this key
    return !!(careGuideKey && CARE_GUIDE_MAPPINGS[careGuideKey]);
  }

  /**
   * Get all available care guides
   * @returns Array of all care guides
   */
  getAllCareGuides(): CareGuide[] {
    return Object.values(CARE_GUIDE_MAPPINGS);
  }

  /**
   * Get care guides filtered by category
   * @param category The diagnosis category to filter by
   * @returns Array of matching care guides
   */
  getCareGuidesByCategory(category: string): CareGuide[] {
    try {
      return Object.values(CARE_GUIDE_MAPPINGS).filter(guide => {
        // This would need to be enhanced with actual category filtering logic
        // based on how your diagnosis data is structured
        return guide.id.includes(category);
      });
    } catch (error) {
      console.error('Error retrieving care guides by category:', error);
      return [];
    }
  }

  /**
   * Search care guides by keyword
   * @param keyword The keyword to search for
   * @returns Array of matching care guides
   */
  searchCareGuides(keyword: string): CareGuide[] {
    if (!keyword || keyword.trim() === '') {
      return [];
    }

    const lowercaseKeyword = keyword.toLowerCase();

    return Object.values(CARE_GUIDE_MAPPINGS).filter(guide => {
      return (
        guide.definition.toLowerCase().includes(lowercaseKeyword) ||
        guide.description.toLowerCase().includes(lowercaseKeyword) ||
        guide.symptoms.some(symptom =>
          symptom.description.toLowerCase().includes(lowercaseKeyword)
        ) ||
        guide.careInstructions.some(instruction =>
          instruction.title.toLowerCase().includes(lowercaseKeyword) ||
          instruction.description.toLowerCase().includes(lowercaseKeyword)
        )
      );
    });
  }
}

// Create singleton instance
export const careGuideService = CareGuideService.getInstance();