/**
 * File: medications.ts
 * Path: src/domain/diagnosis/constants
 */

/**
 * Medication categories
 */
export const MEDICATION_CATEGORIES = {
    ANTIBIOTIC: 'antibiotic',
    ANTIPARASITIC: 'antiparasitic',
    ANTIVIRAL: 'antiviral',
    ANTIFUNGAL: 'antifungal',
    ANTIEMETIC: 'antiemetic',
    PAIN: 'pain medication',
    FLUID: 'fluid',
    SUPPLEMENT: 'supplement',
    OTHER: 'other'
  } as const;
  
  export type MedicationCategory = typeof MEDICATION_CATEGORIES[keyof typeof MEDICATION_CATEGORIES];
  
  /**
   * Medications that can be prescribed or administered
   */
  export const MEDICATIONS = {
    DOXYCYCLINE: {
      id: 'doxycycline',
      name: 'Doxycycline',
      category: MEDICATION_CATEGORIES.ANTIBIOTIC,
      formulations: ['Tablet', 'Suspension', 'Injectable'],
      commonUses: ['URI', 'Secondary bacterial infections'],
      standardDosing: '5mg/kg PO BID',
      requiresPrescription: true,
      notes: 'For kittens older than 4 weeks. Follow with food or water to prevent esophageal stricture.'
    },
    AMOXICILLIN_CLAV: {
      id: 'amoxicillin-clavulanic',
      name: 'Amoxicillin/Clavulanic Acid (Clavamox)',
      category: MEDICATION_CATEGORIES.ANTIBIOTIC,
      formulations: ['Tablet', 'Suspension'],
      commonUses: ['URI in young kittens', 'Skin infections', 'Wound infections'],
      standardDosing: '14mg/kg PO BID',
      requiresPrescription: true,
      notes: 'Safe for kittens younger than 4 weeks'
    },
    FENBENDAZOLE: {
      id: 'fenbendazole',
      name: 'Fenbendazole (Panacur)',
      category: MEDICATION_CATEGORIES.ANTIPARASITIC,
      formulations: ['Suspension', 'Granules'],
      commonUses: ['Roundworms', 'Hookworms', 'Giardia'],
      standardDosing: '50mg/kg PO SID x 5 days',
      requiresPrescription: false,
      notes: 'For treatment of various parasites'
    },
    PONAZURIL: {
      id: 'ponazuril',
      name: 'Ponazuril',
      category: MEDICATION_CATEGORIES.ANTIPARASITIC,
      formulations: ['Suspension'],
      commonUses: ['Coccidia'],
      standardDosing: '50mg/kg PO SID x 3 days',
      requiresPrescription: true,
      notes: 'Effective against coccidia'
    },
    METRONIDAZOLE: {
      id: 'metronidazole',
      name: 'Metronidazole',
      category: MEDICATION_CATEGORIES.ANTIBIOTIC,
      formulations: ['Tablet', 'Suspension'],
      commonUses: ['Giardia', 'Anaerobic bacterial infections', 'Inflammatory bowel conditions'],
      standardDosing: '10mg/kg PO BID x 5 days',
      requiresPrescription: true,
      notes: 'For kittens 6 weeks or older. Consult veterinarian for younger kittens.'
    },
    FAMCICLOVIR: {
      id: 'famciclovir',
      name: 'Famciclovir',
      category: MEDICATION_CATEGORIES.ANTIVIRAL,
      formulations: ['Tablet'],
      commonUses: ['Herpesvirus infection', 'Chronic URI'],
      standardDosing: '40-90mg/kg PO BID x 14 days',
      requiresPrescription: true,
      notes: 'For persistent URI after antibiotic treatment'
    },
    LRS: {
      id: 'lrs',
      name: 'Lactated Ringer\'s Solution',
      category: MEDICATION_CATEGORIES.FLUID,
      formulations: ['Injectable solution'],
      commonUses: ['Dehydration', 'Constipation'],
      standardDosing: '10-20ml/lb subcutaneously',
      requiresPrescription: true,
      notes: 'Warm fluids prior to administration. Date once punctured and discard after 2 weeks.'
    },
    TERRAMYCIN: {
      id: 'terramycin',
      name: 'Terramycin Ophthalmic Ointment',
      category: MEDICATION_CATEGORIES.ANTIBIOTIC,
      formulations: ['Ophthalmic ointment'],
      commonUses: ['Conjunctivitis', 'Ocular discharge'],
      standardDosing: 'Apply to affected eye(s) BID x 7 days',
      requiresPrescription: true,
      notes: 'For yellow/opaque eye discharge or conjunctivitis'
    },
    ITRACONAZOLE: {
      id: 'itraconazole',
      name: 'Itraconazole',
      category: MEDICATION_CATEGORIES.ANTIFUNGAL,
      formulations: ['Oral Liquid', 'Capsule'],
      commonUses: ['Ringworm'],
      standardDosing: '5-10mg/kg PO SID',
      requiresPrescription: true,
      notes: 'Monitor for GI side effects and potential liver toxicity with long-term use'
    },
    LIME_SULFUR_DIP: {
      id: 'lime-sulfur',
      name: 'Lime Sulfur Dip',
      category: MEDICATION_CATEGORIES.ANTIFUNGAL,
      formulations: ['Topical solution'],
      commonUses: ['Ringworm'],
      standardDosing: 'Apply topically weekly as directed',
      requiresPrescription: false,
      notes: 'Will temporarily yellow light-colored fur. Strong odor but highly effective.'
    },
    REVOLUTION: {
      id: 'revolution',
      name: 'Revolution (Selamectin)',
      category: MEDICATION_CATEGORIES.ANTIPARASITIC,
      formulations: ['Topical solution'],
      commonUses: ['Fleas', 'Ear mites', 'Some intestinal parasites'],
      standardDosing: 'Apply topically monthly',
      requiresPrescription: true,
      notes: 'Safe for kittens >6 weeks old and >0.5 kg'
    },
    CAPSTAR: {
      id: 'capstar',
      name: 'Capstar (Nitenpyram)',
      category: MEDICATION_CATEGORIES.ANTIPARASITIC,
      formulations: ['Tablet'],
      commonUses: ['Immediate flea knockdown'],
      standardDosing: '1mg/kg PO as needed',
      requiresPrescription: true,
      notes: 'Kills fleas within 30 minutes. Safe for kittens >4 weeks and >2 lbs. Does not provide residual protection.'
    },
    CHLORHEXIDINE: {
      id: 'chlorhexidine',
      name: 'Chlorhexidine Shampoo',
      category: MEDICATION_CATEGORIES.OTHER,
      formulations: ['Shampoo', 'Solution'],
      commonUses: ['Secondary skin infections', 'Pyoderma', 'Dermatitis'],
      standardDosing: 'Apply topically, leave on for 5-10 minutes before rinsing',
      requiresPrescription: false,
      notes: 'Antimicrobial shampoo for bacterial and fungal skin infections'
    },
    DIPHENHYDRAMINE: {
      id: 'diphenhydramine',
      name: 'Diphenhydramine (Benadryl)',
      category: MEDICATION_CATEGORIES.OTHER,
      formulations: ['Tablet', 'Liquid'],
      commonUses: ['Allergic reactions', 'Pruritus', 'Mild sedation'],
      standardDosing: '2-4mg/kg PO BID',
      requiresPrescription: false,
      notes: 'Antihistamine. Use plain formulation only - avoid combination products'
    },
    PREDNISOLONE: {
      id: 'prednisolone',
      name: 'Prednisolone',
      category: MEDICATION_CATEGORIES.OTHER,
      formulations: ['Tablet', 'Liquid'],
      commonUses: ['Inflammatory conditions', 'Allergic reactions', 'Immune-mediated diseases'],
      standardDosing: '0.5-1mg/kg PO SID-BID',
      requiresPrescription: true,
      notes: 'Corticosteroid. Monitor for side effects with prolonged use. Taper dose when discontinuing.'
    },
    IRON_SUPPLEMENT: {
      id: 'iron-supplement',
      name: 'Iron Supplement',
      category: MEDICATION_CATEGORIES.SUPPLEMENT,
      formulations: ['Liquid', 'Tablet'],
      commonUses: ['Iron deficiency anemia', 'Chronic blood loss'],
      standardDosing: '50-100mg elemental iron PO SID',
      requiresPrescription: false,
      notes: 'Give with food to reduce GI upset. May cause dark stools.'
    },
    VITAMIN_B12: {
      id: 'vitamin-b12',
      name: 'Vitamin B12 (Cobalamin)',
      category: MEDICATION_CATEGORIES.SUPPLEMENT,
      formulations: ['Injectable', 'Oral'],
      commonUses: ['B12 deficiency', 'Flea Bite Anemia', 'GI disease'],
      standardDosing: '250-500mcg SC/IM weekly',
      requiresPrescription: true,
      notes: 'Important for red blood cell production and neurological function'
    },
    BLOOD_TRANSFUSION: {
      id: 'blood-transfusion',
      name: 'Blood Transfusion',
      category: MEDICATION_CATEGORIES.OTHER,
      formulations: ['Whole blood', 'Packed RBCs'],
      commonUses: ['Severe anemia', 'Acute blood loss', 'Coagulopathy'],
      standardDosing: '10-20ml/kg based on PCV and clinical signs',
      requiresPrescription: true,
      notes: 'EMERGENCY PROCEDURE. Requires blood typing and crossmatching. Monitor for transfusion reactions.'
    }
  } as const;