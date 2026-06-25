/**
 * File: treatments.ts
 * Path: src/domain/diagnosis/constants
 * 
 * Contains treatment protocols that veterinarians may prescribe
 */

import { DiagnosisId } from '../types';

/**
 * Helper function to create properly typed diagnosis IDs
 */
function createTypedDiagnosisID(id: string): DiagnosisId {
  return id as DiagnosisId;
}

/**
 * Treatment protocols that veterinarians may prescribe
 */
export const TREATMENT_PROTOCOLS = {
  URI_MILD: {
    id: 'uri-mild',
    name: 'Mild URI Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('uri'), createTypedDiagnosisID('fvr')],
    medications: ['idoxuridine'],
    instructions: 'If only clear ocular discharge: Administer idoxuridine ophthalmic drops TID for 7 days',
    requiresVetApproval: false
  },
  URI_MODERATE: {
    id: 'uri-moderate',
    name: 'Moderate URI Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('uri'), createTypedDiagnosisID('fvr')],
    medications: ['terramycin', 'idoxuridine'],
    instructions: 'For colored discharge or conjunctivitis: Administer terramycin ophthalmic ointment BID and idoxuridine ophthalmic drops TID for 7 days',
    requiresVetApproval: false
  },
  URI_SEVERE: {
    id: 'uri-severe',
    name: 'Severe URI Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('uri'), createTypedDiagnosisID('fvr'), createTypedDiagnosisID('calicivirus')],
    medications: ['doxycycline', 'amoxicillin-clavulanic'],
    instructions: 'For persistent colored discharge or systemic signs: Administer doxycycline for kittens older than 4 weeks (5mg/kg PO BID x 7 days) or Clavamox for younger kittens (14mg/kg PO BID x 7 days)',
    requiresVetApproval: true
  },
  FCV_PROTOCOL: {
    id: 'fcv-protocol',
    name: 'Calicivirus Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('calicivirus')],
    medications: ['doxycycline', 'amoxicillin-clavulanic'],
    instructions: 'For oral ulcers and URI symptoms: Administer appropriate antibiotic, provide soft food, and monitor hydration. Consider pain management if limping present.',
    requiresVetApproval: true
  },
  DIARRHEA_BASIC: {
    id: 'diarrhea-basic',
    name: 'Basic Diarrhea Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('diarrhea-nonspecific'), createTypedDiagnosisID('neonatal-diarrhea')],
    medications: [],
    instructions: 'Start probiotics, verify preventative deworming, monitor for 1-3 days',
    requiresVetApproval: false
  },
  DIARRHEA_PERSISTENT: {
    id: 'diarrhea-persistent',
    name: 'Persistent Diarrhea Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('diarrhea-nonspecific'), createTypedDiagnosisID('parasites-general'), createTypedDiagnosisID('neonatal-diarrhea')],
    medications: ['fenbendazole', 'ponazuril'],
    instructions: 'Administer fenbendazole (50mg/kg PO SID x 5 days), ponazuril (50mg/kg PO SID x 3 days), and vitamin B12. Provide subcutaneous fluids as needed.',
    requiresVetApproval: true
  },
  COCCIDIA_TREATMENT: {
    id: 'coccidia-treatment',
    name: 'Coccidia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('coccidia'), createTypedDiagnosisID('isospora-colitis')],
    medications: ['ponazuril'],
    instructions: 'Administer ponazuril at 50mg/kg orally once daily for 3 days. Provide supportive care and monitor stool quality.',
    requiresVetApproval: true
  },
  GIARDIA_TREATMENT: {
    id: 'giardia-treatment',
    name: 'Giardia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('giardia')],
    medications: ['fenbendazole', 'metronidazole'],
    instructions: 'For kittens 6 weeks and older: Administer fenbendazole (50mg/kg PO SID x 5 days) and metronidazole (10mg/kg PO BID x 5 days). For younger kittens: fenbendazole only with veterinary supervision.',
    requiresVetApproval: true
  },
  ROUNDWORM_TREATMENT: {
    id: 'roundworm-treatment',
    name: 'Roundworm Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('toxocariasis'), createTypedDiagnosisID('parasites-general')],
    medications: ['fenbendazole'],
    instructions: 'Administer fenbendazole at 50mg/kg orally once daily for 3-5 days. Repeat in 2-3 weeks.',
    requiresVetApproval: false
  },
  RINGWORM_TREATMENT: {
    id: 'ringworm-treatment',
    name: 'Ringworm Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('ringworm')],
    medications: ['itraconazole', 'lime-sulfur'],
    instructions: 'Administer itraconazole orally as directed. Apply lime sulfur dip weekly. Decontaminate environment and isolate affected kitten if possible.',
    requiresVetApproval: true
  },
  FLEA_TREATMENT: {
    id: 'flea-treatment',
    name: 'Flea Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('flea-infestation')],
    medications: ['revolution'],
    instructions: 'Apply age-appropriate flea treatment. For severe anemia, consult veterinarian immediately. Treat all in-contact animals and environment.',
    requiresVetApproval: false
  },
  EAR_MITE_TREATMENT: {
    id: 'ear-mite-treatment',
    name: 'Ear Mite Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('ear-mites')],
    medications: ['revolution'],
    instructions: 'Clean ears gently with appropriate cleaner. Apply topical medication as directed. Revolution will also treat ear mites systemically.',
    requiresVetApproval: false
  },
  CONSTIPATION_PROTOCOL: {
    id: 'constipation-protocol',
    name: 'Constipation Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('constipation')],
    medications: ['lrs'],
    instructions: 'For constipation >24 hours: Ensure adequate stimulation if orphan. Administer subcutaneous fluids (LRS 20ml/kg). For >48 hours: Consider warm water enema under supervision.',
    requiresVetApproval: false
  },
  CONJUNCTIVITIS_PROTOCOL: {
    id: 'conjunctivitis-protocol',
    name: 'Conjunctivitis Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('conjunctivitis')],
    medications: ['terramycin'],
    instructions: 'Apply terramycin ophthalmic ointment to affected eye(s) twice daily. Keep eyes clean with warm water wipes. Seek veterinary care if ulcers suspected.',
    requiresVetApproval: false
  },
  FADING_KITTEN: {
    id: 'fading-kitten-protocol',
    name: 'Fading Kitten Emergency Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('fading-kitten'), createTypedDiagnosisID('hypothermia'), createTypedDiagnosisID('hypoglycemia')],
    medications: [],
    instructions: 'Apply dextrose or karo syrup to gums/under tongue every few minutes. Apply supplemental warming with blanket separating heat source from kitten. SEEK IMMEDIATE VETERINARY CARE.',
    requiresVetApproval: true,
    isEmergency: true
  },
  PANLEUKOPENIA_PROTOCOL: {
    id: 'panleukopenia-protocol',
    name: 'Panleukopenia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('panleukopenia')],
    medications: ['lrs', 'amoxicillin-clavulanic'],
    instructions: 'EMERGENCY: This is a life-threatening condition requiring immediate veterinary care. Isolate from other unvaccinated kittens. Provide supportive care with subcutaneous fluids and antibiotics only under veterinary direction.',
    requiresVetApproval: true,
    isEmergency: true
  },
  SEPSIS_PROTOCOL: {
    id: 'sepsis-protocol',
    name: 'Neonatal Sepsis Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('sepsis')],
    medications: [],
    instructions: 'EMERGENCY: This condition requires immediate veterinary intervention. Maintain body temperature and transport to veterinarian immediately.',
    requiresVetApproval: true,
    isEmergency: true
  }
} as const;