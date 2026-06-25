// src/domain/diagnosis/care-guide/guides/congenital-malformations.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const CONGENITAL_MALFORMATIONS_CARE_GUIDE: CareGuide = {
  id: 'congenital-malformations',
  definition: "Congenital malformations are structural or functional abnormalities present at birth, resulting from errors in development during pregnancy. They can affect any body system and range from minor cosmetic issues to life-threatening conditions.",
  description: "Caring for a kitten with congenital malformations can feel overwhelming, but you're not alone. These conditions vary tremendously—from minor issues like extra toes that need no treatment, to complex problems requiring intensive care or difficult decisions. Understanding your kitten's specific condition is the first step.\n\n\
  Congenital means 'present at birth,' not necessarily genetic. Some malformations are inherited, others result from environmental factors during pregnancy (infections, toxins, nutritional deficiencies), and many have unknown causes. This guide provides a framework for understanding and caring for affected kittens, regardless of the specific condition.\n\n\
  The most important thing to know is that many kittens with congenital malformations can live happy, fulfilling lives with appropriate care. Some conditions are correctable with surgery, others are manageable with supportive care, and some may require you to make difficult quality-of-life decisions. Your veterinarian will help assess your kitten's specific situation.\n\n\
  This guide covers general principles that apply to most congenital conditions: early detection, veterinary assessment, supportive care, and monitoring. It also addresses the emotional aspects of caring for a special needs kitten. Remember, each kitten is unique, and what matters most is ensuring comfort and quality of life.\n\n\
  Whether your kitten has a cleft palate, heart defect, limb abnormality, or another condition, the core principles remain the same: work closely with your veterinarian, provide appropriate supportive care, monitor quality of life, and make decisions based on your kitten's best interests.",
  isContagious: false,
  isTreatable: false,  // Varies by condition, but overall not "curable"
  requiredSupplies: [
    "Specialized feeding equipment (bottles, tubes, syringes as needed)",
    "Heating pads or incubator for temperature regulation",
    "Soft bedding with easy-to-clean materials",
    "Weight scale for daily monitoring",
    "Thermometer for temperature checks",
    "First aid supplies for wound care",
    "Mobility aids if needed (slings, carts, ramps)",
    "Medications as prescribed by veterinarian",
    "Journal for tracking symptoms and progress"
  ],
  symptoms: [
    {
      description: "Visible physical abnormalities",
      impact: "May affect function, cause discomfort, or be purely cosmetic",
      observation: "Missing/extra limbs or digits, facial deformities, spinal abnormalities, hernias, abnormal body proportions",
      severity: "mild",
      needsVetWhen: "All visible abnormalities should be assessed by a veterinarian to determine impact and treatment options"
    },
    {
      description: "Difficulty nursing or swallowing",
      impact: "Can lead to aspiration pneumonia, malnutrition, and failure to thrive",
      observation: "Milk coming from nose while nursing, coughing/gagging during feeding, inability to latch, slow weight gain",
      severity: "severe",
      needsVetWhen: "Immediately—feeding difficulties can be life-threatening in young kittens"
    },
    {
      description: "Breathing difficulties",
      impact: "May indicate heart defects, airway abnormalities, or chest wall deformities",
      observation: "Rapid breathing, open-mouth breathing, blue-tinged gums, exercise intolerance, coughing",
      severity: "emergency",
      needsVetWhen: "Emergency if breathing is labored or gums are blue; urgent for any persistent breathing abnormality"
    },
    {
      description: "Mobility problems",
      impact: "Affects quality of life, may lead to secondary injuries or muscle atrophy",
      observation: "Inability to walk normally, dragging limbs, swimming motions instead of walking, circling, falling over",
      severity: "moderate",
      needsVetWhen: "As soon as mobility issues are noticed for assessment and management planning"
    },
    {
      description: "Failure to thrive",
      impact: "Common with many congenital conditions; indicates body systems aren't functioning properly",
      observation: "Poor weight gain despite adequate intake, smaller than littermates, weak, lethargic, cold",
      severity: "severe",
      needsVetWhen: "Urgent veterinary assessment needed to identify underlying causes and provide support"
    },
    {
      description: "Seizures or neurological signs",
      impact: "May indicate brain malformations, hydrocephalus, or metabolic disorders",
      observation: "Tremors, head pressing, circling, blindness, abnormal eye movements, loss of consciousness",
      severity: "severe",
      needsVetWhen: "Emergency for active seizures; urgent for any neurological abnormalities"
    },
    {
      description: "Elimination problems",
      impact: "Can cause serious complications if waste builds up in the body",
      observation: "No urination/defecation, leaking urine or stool, straining, swollen abdomen, crying when trying to eliminate",
      severity: "emergency",
      needsVetWhen: "Emergency if no urination for 12+ hours or no defecation for 24+ hours"
    },
    {
      description: "Heart-related symptoms",
      impact: "Heart defects are common and can be life-limiting",
      observation: "Weakness, fainting, pale or blue gums, rapid breathing, swollen abdomen, poor growth",
      severity: "severe",
      needsVetWhen: "Urgent assessment for any suspected heart problems; many are manageable if caught early"
    },
    {
      description: "Developmental delays",
      impact: "May indicate neurological issues or general debility",
      observation: "Not meeting milestones (eyes opening, walking, playing), poor coordination, lack of normal kitten behaviors",
      severity: "moderate",
      needsVetWhen: "If significantly behind normal development timeline or losing previously gained abilities"
    }
  ],
  careInstructions: [
    {
      title: "Get comprehensive veterinary assessment",
      description: "Schedule a thorough examination as soon as possible. Your vet will assess the type and severity of malformations, check for additional hidden problems (many malformations occur together), discuss prognosis and quality of life, and outline treatment options. Be prepared to discuss your capacity for care and financial considerations. Ask about specialist referrals if needed (neurologist, cardiologist, surgeon).",
      frequency: "Initial assessment immediately, follow-ups as recommended",
      importance: "essential",
      caution: "Be honest about your limitations—it's better to have realistic expectations from the start. Not all conditions are fixable, and that's okay."
    },
    {
      title: "Provide specialized feeding support",
      description: "Many congenital conditions affect feeding ability. For cleft palate: use special bottles, feed upright, go slowly to prevent aspiration. For weak kittens: may need tube or syringe feeding. Monitor weight daily—failure to gain is a red flag. Keep detailed feeding logs. Learn signs of aspiration (milk from nose, coughing, rattly breathing). Have supplies ready for emergency feeding methods.",
      frequency: "Every 2-4 hours for young kittens, adjusting with age and condition",
      importance: "essential",
      caution: "Improper feeding technique can cause aspiration pneumonia. Get hands-on training from your vet for specialized feeding methods."
    },
    {
      title: "Maintain optimal environment",
      description: "Special needs kittens often can't regulate temperature or move to comfortable spots. Keep ambient temperature appropriate (85-90°F for neonates, 80°F for older kittens). Provide soft, supportive bedding that doesn't restrict movement. Ensure easy access to food, water, and litter. Remove hazards that could cause injury. Create quiet, stress-free space for rest and recovery.",
      frequency: "Continuous environmental management",
      importance: "essential",
      caution: "Overheating is as dangerous as chilling. Monitor kitten's temperature regularly. Ensure heating pads can't cause burns."
    },
    {
      title: "Perform physical therapy and positioning",
      description: "For musculoskeletal abnormalities: gentle range-of-motion exercises prevent contractures. Proper positioning prevents pressure sores and aids development. Swimming therapy (in shallow warm water) can help build strength. Massage improves circulation and comfort. Work with your vet to develop appropriate exercise plan. Document progress with photos/videos.",
      frequency: "2-3 times daily for exercises, continuous for positioning",
      importance: "recommended",
      caution: "Never force painful movements. Stop if kitten shows distress. Some conditions worsen with incorrect therapy."
    },
    {
      title: "Monitor quality of life indicators",
      description: "Keep a daily quality of life diary tracking: appetite and weight gain, activity level and playfulness, comfort (pain signs include hiding, crying, reluctance to move), ability to perform normal functions (eating, eliminating, grooming), social interaction with humans/other pets. Use a scoring system to track trends objectively. Be prepared to make difficult decisions if quality of life declines.",
      frequency: "Daily observation and documentation",
      importance: "essential",
      caution: "It's easy to become accustomed to gradual decline. Regular scoring helps maintain objectivity about quality of life."
    },
    {
      title: "Manage pain and discomfort",
      description: "Many malformations cause chronic discomfort. Learn to recognize pain signs in kittens: crying, hiding, decreased appetite, reluctance to move, over-grooming painful areas. Work with your vet to develop pain management plan. Options may include medications, positioning, gentle massage, heat/cold therapy. Never give human pain medications—many are toxic to cats.",
      frequency: "Continuous monitoring, interventions as needed",
      importance: "essential",
      caution: "Kittens hide pain well. When in doubt, assume discomfort exists and address it. Quality of life always takes priority."
    },
    {
      title: "Prevent secondary complications",
      description: "Immobile kittens need help preventing: pressure sores (reposition every 2-4 hours), muscle atrophy (passive exercises), aspiration pneumonia (proper feeding technique), constipation (abdominal massage, proper hydration), eye problems if unable to blink properly. Keep skin clean and dry. Monitor for signs of infection at any abnormal openings.",
      frequency: "Multiple times daily depending on specific needs",
      importance: "essential",
      caution: "Secondary complications often become more serious than the original condition. Prevention is much easier than treatment."
    },
    {
      title: "Consider surgical interventions carefully",
      description: "Some congenital malformations can be surgically corrected (certain hernias, some limb abnormalities, cleft palate repair). Discuss with your vet: risks vs. benefits, timing of surgery, expected outcomes, post-operative care requirements, cost considerations. Get second opinions for major procedures. Remember that not all conditions should be corrected—sometimes acceptance is the kindest option.",
      frequency: "As recommended by veterinary team",
      importance: "optional",
      caution: "Surgery in young kittens carries higher risks. Ensure you can provide necessary post-operative care before proceeding."
    },
    {
      title: "Build support network",
      description: "Caring for a special needs kitten is emotionally and physically demanding. Connect with other caregivers of special needs pets. Join online support groups for specific conditions. Don't hesitate to ask for help with care tasks. Consider respite care if you need breaks. Work with rescue groups experienced in special needs. Remember: asking for help is not giving up—it's ensuring the best care for your kitten.",
      frequency: "Ongoing",
      importance: "recommended",
      caution: "Caregiver burnout is real and affects quality of care. Taking care of yourself is part of taking care of your kitten."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence and Types",
      content: "Congenital malformations affect 1-3% of kittens, though many go undetected. Common types include: cardiovascular (ventricular septal defects, patent ductus arteriosus), musculoskeletal (polydactyly, limb deformities, spina bifida), craniofacial (cleft palate/lip, hydrocephalus), gastrointestinal (megaesophagus, atresia), and urogenital (cryptorchidism, hermaphroditism). Multiple malformations often occur together, suggesting common developmental disruption."
    },
    {
      type: "research",
      title: "Causes and Risk Factors",
      content: "Most congenital malformations have multifactorial causes. Genetic factors include inherited mutations and chromosomal abnormalities (rare in cats). Environmental factors include maternal infections (panleukopenia, FeLV), toxins (certain drugs, plants), nutritional deficiencies (taurine, folic acid), and hyperthermia during pregnancy. Inbreeding increases risk. Many cases remain idiopathic despite investigation."
    },
    {
      type: "article",
      title: "Quality of Life Considerations",
      content: "Assessing quality of life for kittens with congenital malformations requires considering: pain levels, ability to perform natural behaviors, social interaction capacity, caregiver burden, and long-term prognosis. The 'HHHHHMM' scale (Hurt, Hunger, Hydration, Hygiene, Happiness, Mobility, More good days than bad) provides objective framework. Remember that a good quality of life is possible even with significant disabilities if properly managed."
    },
    {
      type: "research",
      title: "Prognosis by System",
      content: "Prognosis varies dramatically by affected system. Musculoskeletal abnormalities often have best outcomes with supportive care. Cardiac defects range from insignificant to rapidly fatal. Neurological malformations depend on severity—mild cases may show improvement with time. Cleft palates can often be managed until surgical repair is possible. Multiple system involvement generally indicates poorer prognosis."
    },
    {
      type: "article",
      title: "Ethical Considerations",
      content: "Caring for kittens with severe congenital malformations raises ethical questions. Consider: Is the kitten suffering? Can adequate quality of life be achieved? Are you prolonging life or prolonging dying? What resources (emotional, financial, time) are required? There's no shame in choosing humane euthanasia when quality of life cannot be maintained. Consult with veterinarians and ethics committees when facing difficult decisions."
    },
    {
      type: "article",
      title: "Success Stories and Adaptability",
      content: "Many kittens with congenital malformations thrive with proper care. Cats are remarkably adaptable—three-legged cats run and play, blind cats navigate expertly, and cats with mild heart defects live normal lifespans. Social media communities showcase special needs cats living full lives. The key is matching the level of care to the specific needs and ensuring quality of life remains the priority."
    }
  ]
};