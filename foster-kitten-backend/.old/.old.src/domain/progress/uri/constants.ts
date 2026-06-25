/**
 * File: constants.ts
 * Path: src/domain/progress/uri
 */

// src/domain/progress/uri/constants.ts

import type { UriSymptomType, UriSeverityScore } from './types';

/**
 * Detailed information about a URI symptom
 */
export interface UriSymptomDetail {
  type: UriSymptomType;
  label: string;
  description?: string;
  severityDescriptions: Record<UriSeverityScore, string>;
}

/**
 * Labels for severity scores
 */
export const URI_SEVERITY_LABELS: Record<UriSeverityScore, string> = {
  1: 'Mild',
  2: 'Moderate',
  3: 'Severe', 
  4: 'Emergency'
};

/**
 * Care recommendations based on severity scores
 */
export const URI_CARE_RECOMMENDATIONS = {
  'monitor': 'Continue to monitor. No veterinary care is needed now',
  'vet-within-days': 'Unless improving, kitten or cat needs veterinary care within 1-2 days',
  'vet-within-hours': 'Unless improving, kitten or cat needs veterinary care within 12-24 hours',
  'emergency': 'Kitten or cat needs emergency veterinary care immediately'
};

/**
 * Comprehensive URI symptom reference data based on scoring chart
 */
export const URI_SYMPTOMS: Record<UriSymptomType, UriSymptomDetail> = {
  'sneezing': {
    type: 'sneezing',
    label: 'Sneezing',
    severityDescriptions: {
      1: 'Infrequent, no sneeze marks on walls',
      2: 'Frequent, some sneeze marks on walls',
      3: 'Constant, lots of sneeze marks on walls',
      4: '' // N/A for emergency
    }
  },
  'nasalDischarge': {
    type: 'nasalDischarge',
    label: 'Nasal Discharge',
    severityDescriptions: {
      1: 'Clear liquid that is not bubbling from nose',
      2: 'Clear liquid bubbling from nose, or small amount of thicker cloudy or yellow mucous discharge',
      3: 'Large amount of yellow or green mucous discharge that is plugging up the nose, or blood tinged discharge',
      4: '' // N/A for emergency
    }
  },
  'breathing': {
    type: 'breathing',
    label: 'Congestion, Difficult or Labored Breathing',
    severityDescriptions: {
      1: 'Occasional slight raspy breathing (barely audible)',
      2: 'Raspy breathing (can only hear up close to kitten or cat)',
      3: 'Very raspy breathing (can hear across the room)',
      4: 'Open mouth breathing, gasping for air, and/or abdomen moving more than chest'
    }
  },
  'conjunctivitis': {
    type: 'conjunctivitis',
    label: 'Conjunctivitis',
    description: 'Swelling and redness of the white part of the eyes and inner part of the eyelids',
    severityDescriptions: {
      1: 'Slight redness, no swelling',
      2: 'Redness, some swelling',
      3: 'Redness, so much swelling that the eye is barely visible',
      4: '' // N/A for emergency
    }
  },
  'eyeDischarge': {
    type: 'eyeDischarge',
    label: 'Eye Discharge',
    severityDescriptions: {
      1: 'Clear and runny',
      2: 'Small amount of thicker cloudy to yellow mucous discharge',
      3: 'Large amount of yellow or green mucous discharge, eye(s) may be crusted shut',
      4: '' // N/A for emergency
    }
  },
  'eyeSquinting': {
    type: 'eyeSquinting',
    label: 'Eye Squinting or Excessive Eye Blinking',
    severityDescriptions: {
      1: 'Occasional squinting or excessive blinking',
      2: 'Constant squinting or excessive blinking',
      3: 'Eye(s) closed most or all the time',
      4: '' // N/A for emergency
    }
  },
  'cornealUlcers': {
    type: 'cornealUlcers',
    label: 'Corneal Ulcers',
    description: 'Sores on the surface of the clear part of the eye',
    severityDescriptions: {
      1: 'Barely visible spot on cornea',
      2: 'Spot on cornea',
      3: 'Very easily seen spot on cornea, may have blood vessels growing toward it',
      4: 'Ruptured cornea (eye suddenly decreases in size, fluid leaks out of eye, eye is very painful)'
    }
  },
  'oralUlcers': {
    type: 'oralUlcers',
    label: 'Oral Ulcers',
    description: 'Sores on the inside of the mouth, including the tongue',
    severityDescriptions: {
      1: 'Barely visible small and/or flat sore(s), minimal redness, no drooling',
      2: 'Visible larger and/or deeper sore(s), moderate redness, occasional drooling',
      3: 'Very easily seen large deep sore(s) that may be blood tinged, lots of drooling, refusal to eat',
      4: '' // N/A for emergency
    }
  },
  'nasalUlcers': {
    type: 'nasalUlcers',
    label: 'Nasal Ulcers',
    description: 'Sores on the outside of and/or on the inside of the nose',
    severityDescriptions: {
      1: 'Barely visible small and/or flat sore(s) on nose, minimal redness',
      2: 'Visible larger and/or deeper sore(s) on nose, moderate redness',
      3: 'Very easily seen large deep sore(s) on nose that may be blood tinged',
      4: '' // N/A for emergency
    }
  },
  'lethargy': {
    type: 'lethargy',
    label: 'Lethargy',
    description: 'Weakness or lack of energy',
    severityDescriptions: {
      1: 'Not as active as usual',
      2: 'Not active, sleeping more than usual',
      3: 'Sleeping excessively, limited movement, disinterest in surroundings',
      4: 'Barely moving, difficulty holding head up, lying flat out, and/or not responsive'
    }
  },
  'bodyTemperature': {
    type: 'bodyTemperature',
    label: 'Body Temperature',
    description: 'Temperature ranges by age: 0-1 week 95-99°F, 2-3 weeks 97-100°F, 4 weeks 99-101°F, >4 weeks 100.5-102.5°F',
    severityDescriptions: {
      1: 'Temperature is 0.5 degrees above or below normal',
      2: 'Temperature is 1 degree above or below normal',
      3: 'Temperature is 1.5 degrees above or below normal',
      4: 'Temperature is at least 2 degrees above or below normal'
    }
  },
  'appetite': {
    type: 'appetite',
    label: 'Appetite',
    severityDescriptions: {
      1: 'Slightly decreased appetite',
      2: 'Significantly decreased (eating or nursing 50% less than normal)',
      3: 'Not eating and/or not nursing and is 4 weeks of age or older',
      4: 'Not eating and/or not nursing and is younger than 4 weeks'
    }
  }
};

/**
 * Age-based risk categories for URI symptoms
 */
export const URI_AGE_RISK = {
  'younger-than-4-weeks': {
    ageRange: 'Younger than 4 weeks',
    riskLevel: 'high',
    description: 'Highest risk for complications; significant concern'
  },
  '4-5-weeks': {
    ageRange: '4-5 weeks',
    riskLevel: 'moderate',
    description: 'Moderate risk for complications; requires close monitoring'
  },
  '6-8-weeks': {
    ageRange: '6-8 weeks',
    riskLevel: 'mild',
    description: 'Lower risk for complications; monitoring recommended'
  },
  'older-than-8-weeks': {
    ageRange: 'Older than 8 weeks',
    riskLevel: 'standard',
    description: 'Standard risk assessment; monitor based on symptoms'
  }
};

/**
 * Get care recommendation based on highest score
 */
export function getCareRecommendation(highestScore: UriSeverityScore): string {
  switch (highestScore) {
    case 4:
      return URI_CARE_RECOMMENDATIONS.emergency;
    case 3:
      return URI_CARE_RECOMMENDATIONS['vet-within-hours'];
    case 2:
      return URI_CARE_RECOMMENDATIONS['vet-within-days'];
    case 1:
    default:
      return URI_CARE_RECOMMENDATIONS.monitor;
  }
}