/**
 * File: types.ts
 * Path: src/domain/progress/uri
 */

// src/domain/progress/uri/types.ts

/**
 * URI (Upper Respiratory Infection) symptom tracking types
 * Based on the Kitten and Cat URI Scoring Chart
 */

/**
 * Symptom types that can be tracked for URI conditions
 */
export type UriSymptomType = 
  | 'sneezing' 
  | 'nasalDischarge' 
  | 'breathing' 
  | 'conjunctivitis'
  | 'eyeDischarge' 
  | 'eyeSquinting' 
  | 'cornealUlcers' 
  | 'oralUlcers'
  | 'nasalUlcers' 
  | 'lethargy' 
  | 'bodyTemperature' 
  | 'appetite';

/**
 * Severity scores for URI symptoms
 * 1 = Mild, 2 = Moderate, 3 = Severe, 4 = Emergency
 */
export type UriSeverityScore = 1 | 2 | 3 | 4;

/**
 * Assessment of a single URI symptom
 */
export interface UriSymptomAssessment {
  symptomType: UriSymptomType;
  score: UriSeverityScore;
  notes?: string;
}

/**
 * Care recommendation based on overall URI severity
 */
export type UriCareRecommendation = 
  | 'monitor' // All scores are 1 (mild)
  | 'vet-within-days' // Any score of 2 (moderate)
  | 'vet-within-hours' // Any score of 3 (severe)
  | 'emergency' // Any score of 4 (emergency)