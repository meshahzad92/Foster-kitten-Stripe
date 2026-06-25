/**
 * File: symptomConstants.ts
 * Path: src/domain/diagnosis/constants/
 */

/**
 * Standardized symptoms organized by medical category
 * Used for presenting symptoms at time of diagnosis
 */

export const SymptomCategory = {
  RESPIRATORY: 'respiratory',
  EYE_RELATED: 'eyeRelated',
  DIGESTIVE: 'digestive',
  SKIN_EXTERNAL: 'skinExternal',
  ORAL_NASAL: 'oralNasal',
  BEHAVIORAL_NEUROLOGICAL: 'behavioralNeurological',
  PHYSICAL_MOVEMENT: 'physicalMovement',
  URINARY: 'urinary',
  TEMPERATURE_GENERAL: 'temperatureGeneral'
} as const;

export type SymptomCategory = typeof SymptomCategory[keyof typeof SymptomCategory];

export const RESPIRATORY_SYMPTOMS: string[] = [
  'sneezing',
  'coughing',
  'nasalDischarge',
  'difficultyBreathing',
  'rapidBreathing',
  'openMouthBreathing'
];

export const EYE_RELATED_SYMPTOMS: string[] = [
  'eyeDischarge',
  'conjunctivitis',
  'eyeSquinting',
  'cornealUlcers',
  'blindness'
];

export const DIGESTIVE_SYMPTOMS: string[] = [
  'vomiting',
  'diarrhea',
  'constipation',
  'bloating',
  'bloodInStool',
  'foodRefusal',
  'increasedThirst',
  'difficultSwallowing'
];

export const SKIN_EXTERNAL_SYMPTOMS: string[] = [
  'itching',
  'hairLoss',
  'skinLesions',
  'rash',
  'wounds',
  'excessiveGrooming',
  'earDischarge',
  'headShaking'
];

export const ORAL_NASAL_SYMPTOMS: string[] = [
  'oralUlcers',
  'nasalUlcers',
  'badBreath',
  'drooling',
  'teethIssues'
];

export const BEHAVIORAL_NEUROLOGICAL_SYMPTOMS: string[] = [
  'lethargy',
  'hyperactivity',
  'aggression',
  'confusion',
  'seizures',
  'tremors',
  'incoordination',
  'hidingBehavior',
  'vocalizing'
];

export const PHYSICAL_MOVEMENT_SYMPTOMS: string[] = [
  'limping',
  'weakness',
  'paralysis',
  'swelling',
  'weightLoss',
  'weightGain',
  'enlargedAbdomen',
  'stiffness'
];

export const URINARY_SYMPTOMS: string[] = [
  'frequentUrination',
  'strainUrination',
  'bloodInUrine',
  'inappropriateUrination',
  'unableToUrinate'
];

export const TEMPERATURE_GENERAL_SYMPTOMS: string[] = [
  'fever',
  'hypothermia',
  'dehydration',
  'paleness',
  'jaundice'
];

/**
 * All symptoms organized by category
 */
export const SYMPTOMS_BY_CATEGORY = {
  [SymptomCategory.RESPIRATORY]: RESPIRATORY_SYMPTOMS,
  [SymptomCategory.EYE_RELATED]: EYE_RELATED_SYMPTOMS,
  [SymptomCategory.DIGESTIVE]: DIGESTIVE_SYMPTOMS,
  [SymptomCategory.SKIN_EXTERNAL]: SKIN_EXTERNAL_SYMPTOMS,
  [SymptomCategory.ORAL_NASAL]: ORAL_NASAL_SYMPTOMS,
  [SymptomCategory.BEHAVIORAL_NEUROLOGICAL]: BEHAVIORAL_NEUROLOGICAL_SYMPTOMS,
  [SymptomCategory.PHYSICAL_MOVEMENT]: PHYSICAL_MOVEMENT_SYMPTOMS,
  [SymptomCategory.URINARY]: URINARY_SYMPTOMS,
  [SymptomCategory.TEMPERATURE_GENERAL]: TEMPERATURE_GENERAL_SYMPTOMS
} as const;

/**
 * Category display labels
 */
export const SYMPTOM_CATEGORY_LABELS = {
  [SymptomCategory.RESPIRATORY]: 'Respiratory',
  [SymptomCategory.EYE_RELATED]: 'Eye-related',
  [SymptomCategory.DIGESTIVE]: 'Digestive',
  [SymptomCategory.SKIN_EXTERNAL]: 'Skin & External',
  [SymptomCategory.ORAL_NASAL]: 'Oral & Nasal',
  [SymptomCategory.BEHAVIORAL_NEUROLOGICAL]: 'Behavioral & Neurological',
  [SymptomCategory.PHYSICAL_MOVEMENT]: 'Physical & Movement',
  [SymptomCategory.URINARY]: 'Urinary',
  [SymptomCategory.TEMPERATURE_GENERAL]: 'Temperature & General'
} as const;

/**
 * Symptom display labels (convert camelCase to readable format)
 */
export const SYMPTOM_LABELS: Record<string, string> = {
  // Respiratory
  'sneezing': 'Sneezing',
  'coughing': 'Coughing',
  'nasalDischarge': 'Nasal Discharge',
  'difficultyBreathing': 'Difficulty Breathing',
  'rapidBreathing': 'Rapid Breathing',
  'openMouthBreathing': 'Open Mouth Breathing',
  
  // Eye-related
  'eyeDischarge': 'Eye Discharge',
  'conjunctivitis': 'Conjunctivitis',
  'eyeSquinting': 'Eye Squinting',
  'cornealUlcers': 'Corneal Ulcers',
  'blindness': 'Blindness',
  
  // Digestive
  'vomiting': 'Vomiting',
  'diarrhea': 'Diarrhea',
  'constipation': 'Constipation',
  'bloating': 'Bloating',
  'bloodInStool': 'Blood in Stool',
  'foodRefusal': 'Food Refusal',
  'increasedThirst': 'Increased Thirst',
  'difficultSwallowing': 'Difficult Swallowing',
  
  // Skin & External
  'itching': 'Itching',
  'hairLoss': 'Hair Loss',
  'skinLesions': 'Skin Lesions',
  'rash': 'Rash',
  'wounds': 'Wounds',
  'excessiveGrooming': 'Excessive Grooming',
  'earDischarge': 'Ear Discharge',
  'headShaking': 'Head Shaking',
  
  // Oral & Nasal
  'oralUlcers': 'Oral Ulcers',
  'nasalUlcers': 'Nasal Ulcers',
  'badBreath': 'Bad Breath',
  'drooling': 'Drooling',
  'teethIssues': 'Teeth Issues',
  
  // Behavioral & Neurological
  'lethargy': 'Lethargy',
  'hyperactivity': 'Hyperactivity',
  'aggression': 'Aggression',
  'confusion': 'Confusion',
  'seizures': 'Seizures',
  'tremors': 'Tremors',
  'incoordination': 'Incoordination',
  'hidingBehavior': 'Hiding Behavior',
  'vocalizing': 'Vocalizing',
  
  // Physical & Movement
  'limping': 'Limping',
  'weakness': 'Weakness',
  'paralysis': 'Paralysis',
  'swelling': 'Swelling',
  'weightLoss': 'Weight Loss',
  'weightGain': 'Weight Gain',
  'enlargedAbdomen': 'Enlarged Abdomen',
  'stiffness': 'Stiffness',
  
  // Urinary
  'frequentUrination': 'Frequent Urination',
  'strainUrination': 'Strain to Urinate',
  'bloodInUrine': 'Blood in Urine',
  'inappropriateUrination': 'Inappropriate Urination',
  'unableToUrinate': 'Unable to Urinate',
  
  // Temperature & General
  'fever': 'Fever',
  'hypothermia': 'Hypothermia',
  'dehydration': 'Dehydration',
  'paleness': 'Paleness',
  'jaundice': 'Jaundice'
};

/**
 * All symptoms as a flat array
 */
export const ALL_SYMPTOMS = Object.values(SYMPTOMS_BY_CATEGORY).flat();

/**
 * Type for individual symptoms
 */
export type StandardSymptom = typeof ALL_SYMPTOMS[number];

/**
 * Helper function to get display label for a symptom
 */
export function getSymptomLabel(symptom: string): string {
  return SYMPTOM_LABELS[symptom] || symptom;
}

/**
 * Helper function to get category for a symptom
 */
export function getSymptomCategory(symptom: string): SymptomCategory | null {
  for (const [category, symptoms] of Object.entries(SYMPTOMS_BY_CATEGORY)) {
    if (symptoms.includes(symptom as any)) {
      return category as SymptomCategory;
    }
  }
  return null;
}