/**
 * File: treatments.ts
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
  COCCIDIA_TREATMENT: {
    id: 'coccidia-treatment',
    name: 'Coccidia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('coccidia')],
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
    applicableDiagnoses: [createTypedDiagnosisID('toxocariasis')],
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
    name: 'Flea Infestation Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('flea-infestation')],
    medications: ['revolution', 'capstar'],
    instructions: 'Apply age-appropriate flea prevention (Revolution for kittens 6+ weeks). For heavy infestations, may use Capstar for immediate knockdown. Treat all in-contact animals and decontaminate environment. Re-evaluate in 24-48 hours for complications.',
    requiresVetApproval: false
  },
  FLEA_DERMATOSIS_TREATMENT: {
    id: 'flea-dermatosis-treatment',
    name: 'Flea-Associated Dermatosis Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('flea-dermatosis')],
    medications: ['revolution', 'chlorhexidine', 'diphenhydramine', 'prednisolone'],
    instructions: 'Must treat underlying flea infestation concurrently. For mild dermatosis: chlorhexidine shampoo weekly for secondary infections. For moderate-severe allergic reactions: diphenhydramine (2-4mg/kg PO BID) or prednisolone (0.5-1mg/kg PO SID) under veterinary supervision. Monitor for secondary pyoderma.',
    requiresVetApproval: true
  },
  ANEMIA_TREATMENT: {
    id: 'anemia-treatment',
    name: 'Flea Bite Anemia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('anemia')],
    medications: ['iron-supplement', 'vitamin-b12', 'blood-transfusion'],
    instructions: 'EMERGENCY if PCV <15% or clinical signs severe. Identify and treat underlying cause (fleas, parasites, FeLV, etc). For mild anemia: iron supplementation and B12. For severe anemia: immediate veterinary care for possible transfusion. Monitor PCV/TP daily until stable.',
    requiresVetApproval: true,
    isEmergency: true
  },
  EAR_MITE_TREATMENT: {
    id: 'ear-mite-treatment',
    name: 'Ear Mite Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('ear-mites')],
    medications: ['revolution'],
    instructions: 'Clean ears gently with appropriate cleaner. Apply topical medication as directed. Revolution will also treat ear mites systemically.',
    requiresVetApproval: false
  },
  PANLEUKOPENIA_PROTOCOL: {
    id: 'panleukopenia-protocol',
    name: 'Panleukopenia Treatment Protocol',
    applicableDiagnoses: [createTypedDiagnosisID('panleukopenia')],
    medications: ['lrs', 'amoxicillin-clavulanic'],
    instructions: 'EMERGENCY: This is a life-threatening condition requiring immediate veterinary care. Isolate from other unvaccinated kittens. Provide supportive care with subcutaneous fluids and antibiotics only under veterinary direction.',
    requiresVetApproval: true,
    isEmergency: true
  }
} as const;