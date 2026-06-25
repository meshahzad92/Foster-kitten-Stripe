/**
 * File: types.ts
 * Path: src/domain/diagnosis/careguide
 */

// src/domain/diagnosis/care-guide/types.ts

export interface CareGuide {
  id: string;               // Match with diagnosis ID
  definition: string;       // Plain language definition
  description: string;      // Detailed description for caregivers
  symptoms: CareSymptom[];
  careInstructions: CareInstruction[];
  additionalResources?: AdditionalResource[];
  isContagious: boolean;    // Whether condition can spread to other cats
  isTreatable: boolean;     // Whether condition can be treated
  requiredSupplies?: string[]; // List of supplies caregivers should have on hand
}

export interface CareSymptom {
  description: string;      // What the symptom is
  impact: string;           // How it affects the kitten
  observation: string;      // What to look for
  severity: 'mild' | 'moderate' | 'severe' | 'emergency';
  needsVetWhen: string;     // When this symptom requires veterinary care
}

export interface CareInstruction {
  title: string;            // Brief name of care step
  description: string;      // Detailed instructions
  frequency?: string;       // How often to perform
  importance: 'recommended' | 'essential' | 'optional';
  caution?: string;         // Safety warnings if applicable
  howToVideo?: string;      // URL to demonstration video if available
}

export interface AdditionalResource {
  type: 'statistics' | 'history' | 'research' | 'video' | 'article';
  title: string;
  content: string;
  url?: string;             // Optional external link
}