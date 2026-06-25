/**
 * File: diagnoses.ts
 * Path: src/domain/diagnosis/constants
 * 
 * Contains common diagnoses that can be assigned by veterinarians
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
    // Respiratory and Viral Infections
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
    
    // Gastrointestinal and Parasitic Conditions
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
    ISOSPORA_COLITIS: {
      id: createTypedDiagnosisID('isospora-colitis'),
      name: 'Isospora-Induced Colitis',
      category: DiagnosisCategory.PARASITIC,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL],
      description: 'Inflammation of the colon caused by Isospora parasites, common in stressed kittens',
      relatedSymptoms: ['bloody diarrhea', 'straining to defecate', 'abdominal pain'],
      commonCauses: ['Isospora parasite infection', 'Stress', 'Overcrowding'],
      requiresVetApproval: true
    },
    PARASITES_GENERAL: {
      id: createTypedDiagnosisID('parasites-general'),
      name: 'Intestinal Parasites',
      category: DiagnosisCategory.PARASITIC,
      secondaryCategories: [DiagnosisCategory.GASTROINTESTINAL],
      description: 'General parasitic infection of the intestinal tract',
      relatedSymptoms: ['diarrhea', 'weight loss', 'poor coat condition', 'pot-bellied appearance'],
      commonCauses: ['Roundworms', 'Hookworms', 'Tapeworms'],
      requiresVetApproval: true
    },
    NEONATAL_DIARRHEA: {
      id: createTypedDiagnosisID('neonatal-diarrhea'),
      name: 'Neonatal Diarrhea Complex',
      category: DiagnosisCategory.GASTROINTESTINAL,
      secondaryCategories: [DiagnosisCategory.INFECTIOUS],
      description: 'Diarrhea in young kittens due to various causes including pathogens and dietary factors',
      relatedSymptoms: ['loose stool', 'dehydration', 'lethargy', 'poor nursing'],
      commonCauses: ['Dietary change', 'Bacteria', 'Viruses', 'Parasites'],
      requiresVetApproval: false
    },
    DIARRHEA_NONSPECIFIC: {
      id: createTypedDiagnosisID('diarrhea-nonspecific'),
      name: 'Nonspecific Diarrhea',
      category: DiagnosisCategory.GASTROINTESTINAL,
      description: 'Loose or watery stool without a specific identified cause',
      relatedSymptoms: ['loose stool', 'increased stool frequency'],
      commonCauses: ['Dietary change', 'Stress', 'Mild infection'],
      requiresVetApproval: false
    },
    
    // Dermatological Conditions
    FLEA_INFESTATION: {
      id: createTypedDiagnosisID('flea-infestation'),
      name: 'Flea Infestation/Flea Allergy Dermatitis',
      category: DiagnosisCategory.DERMATOLOGICAL,
      secondaryCategories: [DiagnosisCategory.PARASITIC],
      description: 'Infestation of fleas causing skin irritation, can lead to anemia in severe cases',
      relatedSymptoms: ['itching', 'visible fleas/flea dirt', 'hair loss', 'skin lesions', 'pale gums'],
      commonCauses: ['Flea infestation', 'Allergic reaction to flea saliva'],
      requiresVetApproval: false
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
    
    // Eye Conditions
    CONJUNCTIVITIS: {
      id: createTypedDiagnosisID('conjunctivitis'),
      name: 'Conjunctivitis/Keratitis',
      category: DiagnosisCategory.RESPIRATORY,
      description: 'Inflammation of the conjunctiva or cornea, often associated with respiratory infections',
      relatedSymptoms: ['red eyes', 'eye discharge', 'squinting', 'rubbing at eyes'],
      commonCauses: ['Feline herpesvirus', 'Calicivirus', 'Chlamydia', 'Bacterial infection'],
      requiresVetApproval: false
    },
    
    // Metabolic and Systemic Conditions
    FKS: {
      id: createTypedDiagnosisID('fading-kitten'),
      name: 'Fading Kitten Syndrome',
      category: DiagnosisCategory.METABOLIC, 
      secondaryCategories: [DiagnosisCategory.NEUROLOGICAL, DiagnosisCategory.IMMUNOLOGICAL],
      description: 'Life-threatening condition characterized by rapid decline in young kittens',
      relatedSymptoms: ['hypothermia', 'lethargy', 'difficulty breathing', 'low blood sugar'],
      commonCauses: ['Hypothermia', 'Hypoglycemia', 'Infection', 'Congenital defects'],
      requiresVetApproval: true
    },
    HYPOTHERMIA: {
      id: createTypedDiagnosisID('hypothermia'),
      name: 'Hypothermia',
      category: DiagnosisCategory.METABOLIC,
      description: 'Abnormally low body temperature, especially dangerous in neonates',
      relatedSymptoms: ['cold to touch', 'lethargy', 'weak nursing', 'slow respiration'],
      commonCauses: ['Environmental cold', 'Separation from mother', 'Illness'],
      requiresVetApproval: false
    },
    HYPOGLYCEMIA: {
      id: createTypedDiagnosisID('hypoglycemia'),
      name: 'Hypoglycemia',
      category: DiagnosisCategory.METABOLIC,
      description: 'Low blood sugar level, often due to inadequate nutrition',
      relatedSymptoms: ['lethargy', 'trembling', 'weakness', 'seizures'],
      commonCauses: ['Poor nursing', 'Long intervals between feedings', 'Illness'],
      requiresVetApproval: false
    },
    
    // Congenital and Developmental Issues
    CONGENITAL_DEFECTS: {
      id: createTypedDiagnosisID('congenital-defects'),
      name: 'Congenital Malformations',
      category: DiagnosisCategory.CONGENITAL,
      secondaryCategories: [DiagnosisCategory.DEVELOPMENTAL],
      description: 'Birth defects that can affect various body systems',
      relatedSymptoms: ['abnormal appearance', 'difficulty nursing', 'failure to thrive'],
      commonCauses: ['Genetic factors', 'In-utero development issues', 'Maternal infections'],
      requiresVetApproval: true
    },
    UMBILICAL_HERNIA: {
      id: createTypedDiagnosisID('umbilical-hernia'),
      name: 'Umbilical Hernia',
      category: DiagnosisCategory.CONGENITAL,
      description: 'Soft swelling at the umbilicus due to incomplete closure of the abdominal wall',
      relatedSymptoms: ['visible bulge at umbilicus', 'soft swelling'],
      commonCauses: ['Inherited trait', 'Developmental issue'],
      requiresVetApproval: true
    },
    
    // Other Serious Conditions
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
    SEPSIS: {
      id: createTypedDiagnosisID('sepsis'),
      name: 'Sepsis (Neonatal Septicemia)',
      category: DiagnosisCategory.INFECTIOUS,
      secondaryCategories: [DiagnosisCategory.IMMUNOLOGICAL],
      description: 'Life-threatening condition caused by infection spreading through the bloodstream',
      relatedSymptoms: ['lethargy', 'refusal to nurse', 'weakness', 'fever or low temperature'],
      commonCauses: ['Bacterial infection through umbilicus or oropharynx', 'Compromised immunity'],
      requiresVetApproval: true
    },
    CONSTIPATION: {
      id: createTypedDiagnosisID('constipation'),
      name: 'Constipation',
      category: DiagnosisCategory.GASTROINTESTINAL,
      description: 'Difficulty or inability to pass normal stool',
      relatedSymptoms: ['straining to defecate', 'small, hard stool', 'decreased defecation frequency'],
      commonCauses: ['Dehydration', 'Lack of stimulation in young kittens', 'Poor diet'],
      requiresVetApproval: false
    },
    DEHYDRATION: {
      id: createTypedDiagnosisID('dehydration'),
      name: 'Dehydration',
      category: DiagnosisCategory.METABOLIC, 
      secondaryCategories: [DiagnosisCategory.NUTRITIONAL],
      description: 'Excessive loss of body water',
      relatedSymptoms: ['skin tenting', 'lethargy', 'dry gums', 'sunken eyes'],
      commonCauses: ['Inadequate fluid intake', 'Vomiting', 'Diarrhea', 'Fever'],
      requiresVetApproval: false
    }
  } as const;