/**
 * File: emergencies.ts
 * Path: src/domain/diagnosis/constants
 */

import { DiagnosisId } from '../types';

/**
 * Helper function to create properly typed diagnosis IDs
 */
function createTypedDiagnosisID(id: string): DiagnosisId {
  return id as DiagnosisId;
}

/**
 * Medical emergency classifications from the protocol
 */
export const MEDICAL_EMERGENCIES = {
  EMERGENCY: 'emergency',
  URGENT: 'urgent',
  HIGH_PRIORITY: 'high-priority',
  MEDIUM_PRIORITY: 'medium-priority'
} as const;

export type MedicalEmergency = typeof MEDICAL_EMERGENCIES[keyof typeof MEDICAL_EMERGENCIES];

/**
 * Emergency conditions with their classification
 */
export const EMERGENCY_CONDITIONS = {
  LOW_TEMP: {
    condition: 'Temperature below 97°F',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Fading Kitten Protocol',
    relatedDiagnoses: []
  },
  SEIZURE: {
    condition: 'Seizure or convulsions',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Fading Kitten Protocol',
    relatedDiagnoses: []
  },
  UNRESPONSIVE: {
    condition: 'Minimally or non-responsive when stimulated',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: []
  },
  UNABLE_TO_STAND: {
    condition: 'Unable to stand',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: []
  },
  NOT_EATING: {
    condition: 'Not eating at all and minimally active',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: [createTypedDiagnosisID('panleukopenia')]
  },
  RESPIRATORY_DISTRESS: {
    condition: 'Respiratory distress (abdominal effort, open-mouthed breathing)',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: [createTypedDiagnosisID('uri'), createTypedDiagnosisID('calicivirus'), createTypedDiagnosisID('fvr')]
  },
  BLOODY_DIARRHEA: {
    condition: 'Bloody diarrhea with lethargy',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: [createTypedDiagnosisID('panleukopenia')]
  },
  FACIAL_SWELLING: {
    condition: 'Swelling of the face/neck',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation',
    relatedDiagnoses: []
  },
  DECREASED_ACTIVITY: {
    condition: 'Kitten significantly less active than normal but still responsive',
    priority: MEDICAL_EMERGENCIES.URGENT,
    protocol: 'Urgent veterinary evaluation',
    relatedDiagnoses: []
  },
  NEUROLOGICAL: {
    condition: 'Wobbly, unstable, or other neurological signs',
    priority: MEDICAL_EMERGENCIES.URGENT,
    protocol: 'Urgent veterinary evaluation',
    relatedDiagnoses: []
  },
  SEVERE_DEHYDRATION: {
    condition: 'Severe dehydration (skin tenting, dry gums, sunken eyes)',
    priority: MEDICAL_EMERGENCIES.URGENT,
    protocol: 'Urgent veterinary evaluation',
    relatedDiagnoses: [createTypedDiagnosisID('panleukopenia')]
  },
  PERSISTENT_VOMITING: {
    condition: 'Persistent vomiting (more than 12 hours)',
    priority: MEDICAL_EMERGENCIES.URGENT,
    protocol: 'Urgent veterinary evaluation',
    relatedDiagnoses: [createTypedDiagnosisID('panleukopenia')]
  },
  SEVERE_ANEMIA: {
    condition: 'Severe anemia (very pale or white gums, extreme weakness)',
    priority: MEDICAL_EMERGENCIES.EMERGENCY,
    protocol: 'Immediate veterinary evaluation for possible transfusion',
    relatedDiagnoses: [createTypedDiagnosisID('anemia'), createTypedDiagnosisID('flea-infestation')]
  }
} as const;