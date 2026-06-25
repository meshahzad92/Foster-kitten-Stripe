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
      1: 'Occasional (1-3 times per day). Little or no spray on nearby surfaces',
      2: 'Frequent (~once per hour). Some spray on nearby surfaces',
      3: 'Constant (every 15-30 minutes). Lots of spray on nearby surfaces',
      4: '' // N/A for emergency
    }
  },
  'nasalDischarge': {
    type: 'nasalDischarge',
    label: 'Nasal Discharge',
    severityDescriptions: {
      1: 'Clear fluid around nose. Not bubbling from nostrils',
      2: 'Clear fluid bubbling from nostrils and/or thicker, grey or yellow mucous',
      3: 'Large amount of yellow or green mucous plugging nostrils, and/or bloddy-marked mucous',
      4: '' // N/A for emergency
    }
  },
  'breathing': {
    type: 'breathing',
    label: 'Congestion, Difficult or Labored Breathing',
    severityDescriptions: {
      1: 'Occasional raspy breathing (barely audible with your ear close to kitten)',
      2: 'Raspy breathing (clearly audible with your ear close to kitten',
      3: 'Raspy breathing (audible from a distance)',
      4: 'Open mouth breathing, gasping for air, belly moving more than chest'
    }
  },
  'conjunctivitis': {
    type: 'conjunctivitis',
    label: 'Conjunctivitis',
    description: 'Swelling and redness of the white part of the eyes and inner part of the eyelids',
    severityDescriptions: {
      1: 'Some redness, no swelling',
      2: 'Redness with mild swelling',
      3: 'Redness with so much swelling the eye is covered',
      4: '' // N/A for emergency
    }
  },
  'eyeDischarge': {
    type: 'eyeDischarge',
    label: 'Eye Discharge',
    severityDescriptions: {
      1: 'Clear and runny fluid around the eye(s)',
      2: 'Cloudy to yellow mucous around the eye(s)',
      3: 'Lots of yellow or green mucous discharged from the eye(s); the eye(s) may be crusted shut',
      4: '' // N/A for emergency
    }
  },
  'eyeSquinting': {
    type: 'eyeSquinting',
    label: 'Eye Squinting or Excessive Eye Blinking',
    severityDescriptions: {
      1: 'Occasional squinting or blinking beyond normal',
      2: 'Constant squinting or blinking',
      3: 'Eye(s) are closed most or all of the time',
      4: '' // N/A for emergency
    }
  },
  'cornealUlcers': {
    type: 'cornealUlcers',
    label: 'Corneal Ulcers',
    description: 'Sores on the surface of the clear part of the eye',
    severityDescriptions: {
      1: 'Barely noticeable tiny spots on the cornea',
      2: 'Obvious spots visible on the cornea',
      3: 'Ulcers on the cornea',
      4: 'Ruptured cornea (eye loses fluids and size)'
    }
  },
  'oralUlcers': {
    type: 'oralUlcers',
    label: 'Oral Ulcers',
    description: 'Sores on the inside of the mouth, including the tongue',
    severityDescriptions: {
      1: 'Tiny, flat sores in the mouth, may be red',
      2: 'Larger, deeper, redder sores and drooling',
      3: 'Deep sores, blood-tinged, refusing to eat, heavy drooling',
      4: '' // N/A for emergency
    }
  },
  'nasalUlcers': {
    type: 'nasalUlcers',
    label: 'Nasal Ulcers',
    description: 'Sores on the outside of and/or on the inside of the nose',
    severityDescriptions: {
      1: 'Tiny, flat sores on the nose; mild redness',
      2: 'Larger,deeper sores with moderate redness',
      3: 'Large, deep, blood-tinged sores on the nose',
      4: '' // N/A for emergency
    }
  },
  'lethargy': {
    type: 'lethargy',
    label: 'Lethargy',
    description: 'Weakness or lack of energy',
    severityDescriptions: {
      1: 'Less active than usual',
      2: 'Inactive, sleeping more',
      3: 'Sleeping most of the time, little interest in surroundings',
      4: 'Limp, weak, cannot lift head, non-responsive'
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
      1: 'Decreased appetite',
      2: 'Eating or nursing about half as much as normal',
      3: 'Refusing to eat or nurse (older than 4 weeks)',
      4: 'Refusing to eat or nurse (younger than 4 weeks)'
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