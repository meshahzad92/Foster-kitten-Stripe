/**
 * File: diagnoses.ts
 * Path: src/domain/diagnosis/constants
 */

import { 
    DiagnosisId, 
    DiagnosisCategory, 
    DiagnosisStatus 
  } from '../types';
  
  /**
   * Helper function to create properly typed diagnosis IDs
   */
  function createTypedDiagnosisID(id: string): DiagnosisId {
    return id as DiagnosisId;
  }
  
  /**
   * Common diagnoses that can be assigned by veterinarians
   * Ordered by frequency and categorized by system for readability
   */
  export const DIAGNOSES = {
    // Infectious Diseases
    FVR: {
      id: createTypedDiagnosisID('fvr'),
      name: 'Feline Viral Rhinotracheitis (FVR)',
      category: DiagnosisCategory.RESPIRATORY,
      secondaryCategories: [DiagnosisCategory.INFECTIOUS],
      description: 'Upper respiratory infection caused by feline herpesvirus-1 (FHV-1)',
      relatedSymptoms: ['sneezing', 'nasal discharge', 'conjunctivitis', 'corneal ulcers', 'lethargy'],
      commonCauses: ['Feline herpesvirus-1 (FHV-1)'],
      requiresVetApproval: true
    },
    CALICIVIRUS: {
      id: createTypedDiagnosisID('calicivirus'),
      name: 'Feline Calicivirus (FCV)',
      category: DiagnosisCategory.RESPIRATORY,
      secondaryCategories: [DiagnosisCategory.INFECTIOUS, DiagnosisCategory.MUSCULOSKELETAL],
      description: 'Viral infection that causes upper respiratory symptoms, oral ulcers, and sometimes limping',
      relatedSymptoms: ['oral ulcers', 'nasal discharge', 'sneezing', 'limping', 'fever'],
      commonCauses: ['Feline Calicivirus infection'],
      requiresVetApproval: true
    },
    URI: {
      id: createTypedDiagnosisID('uri'),
      name: 'Upper Respiratory Infection (URI)',
      category: DiagnosisCategory.RESPIRATORY,
      secondaryCategories: [DiagnosisCategory.INFECTIOUS],
      description: 'General term for infections of the upper respiratory tract',
      relatedSymptoms: ['sneezing', 'nasal discharge', 'conjunctivitis', 'lethargy'],
      commonCauses: ['Feline Herpesvirus', 'Feline Calicivirus', 'Chlamydia', 'Bordetella'],
      requiresVetApproval: true
    },
    PANLEUKOPENIA: {
      id: createTypedDiagnosisID('panleukopenia'),
      name: 'Feline Panleukopenia (FPV)',
      category: DiagnosisCategory.INFECTIOUS,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL, DiagnosisCategory.IMMUNOLOGICAL],
      description: 'Highly contagious viral disease causing severe gastrointestinal symptoms and low white blood cell count',
      relatedSymptoms: ['severe diarrhea', 'vomiting', 'lethargy', 'fever', 'dehydration'],
      commonCauses: ['Feline Parvovirus infection'],
      requiresVetApproval: true
    },
    FELV: {
      id: createTypedDiagnosisID('felv'),
      name: 'Feline Leukemia Virus (FeLV)',
      category: DiagnosisCategory.INFECTIOUS,
      secondaryCategories: [DiagnosisCategory.IMMUNOLOGICAL],
      description: 'Retrovirus that suppresses the immune system and can cause various diseases',
      relatedSymptoms: ['lethargy', 'poor appetite', 'pale gums', 'recurring infections'],
      commonCauses: ['FeLV virus transmission through saliva or milk'],
      requiresVetApproval: true
    },
    FIV: {
      id: createTypedDiagnosisID('fiv'),
      name: 'Feline Immunodeficiency Virus (FIV)',
      category: DiagnosisCategory.INFECTIOUS,
      secondaryCategories: [DiagnosisCategory.IMMUNOLOGICAL],
      description: 'Viral infection that damages the immune system, similar to HIV in humans',
      relatedSymptoms: ['recurrent infections', 'poor coat condition', 'enlarged lymph nodes'],
      commonCauses: ['FIV virus transmission through bite wounds'],
      requiresVetApproval: true
    },
    
    // Parasitic Infections
    TOXOCARIASIS: {
      id: createTypedDiagnosisID('toxocariasis'),
      name: 'Toxocariasis (Roundworms)',
      category: DiagnosisCategory.PARASITIC,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL],
      description: 'Common roundworm infestation often transmitted through nursing or the placenta',
      relatedSymptoms: ['pot-bellied appearance', 'diarrhea', 'vomiting', 'poor growth', 'visible worms in stool'],
      commonCauses: ['Toxocara cati parasite infection'],
      requiresVetApproval: false
    },
    COCCIDIA: {
      id: createTypedDiagnosisID('coccidia'),
      name: 'Coccidiosis',
      category: DiagnosisCategory.PARASITIC,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL],
      description: 'Intestinal infection caused by the coccidia parasite',
      relatedSymptoms: ['diarrhea', 'weight loss', 'lethargy', 'dehydration'],
      commonCauses: ['Cystoisospora (Isospora) parasite infection'],
      requiresVetApproval: true
    },
    GIARDIA: {
      id: createTypedDiagnosisID('giardia'),
      name: 'Giardiasis',
      category: DiagnosisCategory.PARASITIC,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL],
      description: 'Intestinal infection caused by the Giardia parasite',
      relatedSymptoms: ['diarrhea', 'mucousy stool', 'weight loss', 'vomiting'],
      commonCauses: ['Giardia parasite infection'],
      requiresVetApproval: true
    },
    EAR_MITES: {
      id: createTypedDiagnosisID('ear-mites'),
      name: 'Otodectic Mange (Ear Mites)',
      category: DiagnosisCategory.DERMATOLOGICAL,
      secondaryCategories: [DiagnosisCategory.PARASITIC],
      description: 'Parasitic infection of the ear canals causing irritation and discharge',
      relatedSymptoms: ['ear scratching', 'head shaking', 'dark ear discharge', 'ear inflammation'],
      commonCauses: ['Otodectes cynotis mite infestation'],
      requiresVetApproval: false
    },
    // FLEA_INFESTATION: {
    //   id: createTypedDiagnosisID('flea-infestation'),
    //   name: 'Flea Infestation',
    //   category: DiagnosisCategory.PARASITIC,
    //   secondaryCategories: [],
    //   description: 'External parasitic infestation by Ctenocephalides felis (cat flea)',
    //   relatedSymptoms: ['visible fleas/flea dirt', 'mild itching', 'restlessness'],
    //   commonCauses: ['Exposure to flea-infested environment or animals'],
    //   requiresVetApproval: false
    // },
    FLEA_DERMATOSIS: {
      id: createTypedDiagnosisID('flea-dermatosis'),
      name: 'Flea-Associated Dermatosis',
      category: DiagnosisCategory.DERMATOLOGICAL,
      secondaryCategories: [DiagnosisCategory.PARASITIC],
      description: 'Skin disorder resulting from flea bites or hypersensitivity to flea saliva',
      relatedSymptoms: ['severe itching', 'hair loss', 'skin lesions', 'hot spots', 'secondary skin infections'],
      commonCauses: ['Direct flea bite trauma', 'Type I and Type IV hypersensitivity to flea saliva'],
      requiresVetApproval: true
    },
    ANEMIA: {
      id: createTypedDiagnosisID('anemia'),
      name: 'Flea Bite Anemia',
      category: DiagnosisCategory.HEMATOLOGICAL,
      secondaryCategories: [DiagnosisCategory.PARASITIC],
      description: 'Severe anemia caused by blood loss from heavy flea infestation',
      relatedSymptoms: ['pale gums', 'weakness', 'lethargy', 'rapid breathing', 'poor appetite', 'tachycardia'],
      commonCauses: ['Blood loss from severe flea infestation'],
      requiresVetApproval: true
    },
    
    // Fungal Infections
    RINGWORM: {
      id: createTypedDiagnosisID('ringworm'),
      name: 'Dermatophytosis (Ringworm)',
      category: DiagnosisCategory.DERMATOLOGICAL, 
      secondaryCategories: [DiagnosisCategory.INFECTIOUS],
      description: 'Fungal infection affecting the skin, hair, and occasionally nails',
      relatedSymptoms: ['hair loss', 'scaly patches', 'itching', 'circular lesions'],
      commonCauses: ['Microsporum canis fungus', 'Trichophyton mentagrophytes fungus'],
      requiresVetApproval: true
    },
    
    // Congenital Conditions
    UMBILICAL_HERNIA: {
      id: createTypedDiagnosisID('umbilical-hernia'),
      name: 'Umbilical Hernia',
      category: DiagnosisCategory.CONGENITAL,
      description: 'Soft swelling at the umbilicus due to incomplete closure of the abdominal wall',
      relatedSymptoms: ['visible bulge at umbilicus', 'soft swelling'],
      commonCauses: ['Inherited trait', 'Developmental issue'],
      requiresVetApproval: true
    },
    CONGENITAL_DEFECTS: {
      id: createTypedDiagnosisID('congenital-defects'),
      name: 'Congenital Malformations',
      category: DiagnosisCategory.CONGENITAL,
      secondaryCategories: [DiagnosisCategory.DEVELOPMENTAL],
      description: 'Birth defects that can affect various body systems',
      relatedSymptoms: ['abnormal appearance', 'difficulty nursing', 'failure to thrive'],
      commonCauses: ['Genetic factors', 'In-utero development issues', 'Maternal infections'],
      requiresVetApproval: true
    }
  } as const;