// src/domain/diagnosis/care-guide/guides/coccidia.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const COCCIDIA_CARE_GUIDE: CareGuide = {
  id: 'coccidia',
  definition: "Coccidia are single-celled (protozoan) parasites that infect the intestinal tract of cats, commonly of the genus Isospora (also called Cystoisospora).",
  description: "Coccidia are tiny parasites that can live and grow inside a kitten’s intestines. They’re so\
  small you can’t see them without a microscope, but they can still cause big problems for young or fragile kittens.\n\n\
  Once a kitten is infected, the parasites multiply in their gut and produce eggs (called oocysts) that are passed in the poop.\
  These eggs can survive in the environment—like litter boxes or bedding—for months or even up to a year, which makes careful\
  cleaning really important.\n\n\
  Healthy adult cats often don’t get very sick from coccidia because their immune systems are stronger.\
  But kittens and cats with weaker immune systems can have diarrhea, dehydration, and trouble gaining weight.\n\n\
  The most common type of coccidia in cats is called Isospora felis. It only affects cats. It can’t\
  spread to people, dogs, or other non-cat animals.\n\n\
  If you notice persistent diarrhea or a kitten that’s not thriving, talk to your vet. With the right medication\
 and good hygiene, kittens usually recover well.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Prescribed antiprotozoal medication (sulfadimethoxine/Albon or ponazuril)",
    "Cleaning supplies for litter boxes",
    "Disposable gloves for handling feces",
    "Clean bedding that can be washed frequently",
    "Separate food and water bowls if multiple cats",
    "Disinfectant cleaning solution",
    "Steam cleaner for surfaces (optional)",
    "Probiotics as recommended by veterinarian"
  ],
  symptoms: [
    {
      description: "Diarrhea",
      impact: "Can lead to dehydration, electrolyte imbalances, and weakness",
      observation: "Watery stools, sometimes containing blood or mucus; increased frequency of defecation",
      severity: "moderate",
      needsVetWhen: "Diarrhea persists for more than 24 hours, contains blood, or if kitten appears lethargic or dehydrated"
    },
    {
      description: "Loss of appetite",
      impact: "Can lead to weight loss, weakness, and delayed recovery",
      observation: "Refusing food, showing interest but not eating, or eating much less than usual",
      severity: "moderate",
      needsVetWhen: "Any kitten under 12 weeks refuses food for more than 12 hours, or older cats for more than 24 hours"
    },
    {
      description: "Vomiting",
      impact: "Contributes to dehydration and prevents adequate nutrition",
      observation: "Retching and expulsion of stomach contents; may appear occasional to frequent",
      severity: "moderate",
      needsVetWhen: "Vomiting more than twice in 24 hours, or if accompanied by other symptoms like lethargy"
    },
    {
      description: "Dehydration",
      impact: "Can quickly become life-threatening, especially in kittens",
      observation: "Skin tenting (when pinched, skin returns slowly to normal position); dry gums; sunken eyes; lethargy",
      severity: "severe",
      needsVetWhen: "Any signs of dehydration in kittens under 12 weeks, or moderate to severe dehydration in older cats"
    },
    {
      description: "Weight loss",
      impact: "Indicates ongoing illness and malnutrition, can lead to developmental issues in kittens",
      observation: "Visible thinness, protruding spine or ribs, loose skin, failure to gain weight appropriately in kittens",
      severity: "moderate",
      needsVetWhen: "Any weight loss in kittens, or significant weight loss over a short period in adult cats"
    },
    {
      description: "Abdominal pain",
      impact: "Indicates intestinal inflammation and discomfort",
      observation: "Crying when defecating, hunched posture, sensitivity when abdomen is touched, restlessness",
      severity: "moderate",
      needsVetWhen: "Signs of significant discomfort, especially if accompanied by other symptoms"
    },
    {
      description: "Mucus in stool",
      impact: "Indicates intestinal inflammation and irritation",
      observation: "Slimy or gelatinous coating on feces; sometimes strings of mucus in diarrhea",
      severity: "mild",
      needsVetWhen: "When accompanied by other symptoms like diarrhea, blood in stool, or lethargy"
    },
    {
      description: "Lethargy and weakness",
      impact: "Indicates severity of infection and possible progression to more serious condition",
      observation: "Decreased activity, sleeping more than usual, lack of interest in play or surroundings",
      severity: "severe",
      needsVetWhen: "Any kitten showing lethargy should be seen right away; adult cats if lethargy persists more than 24 hours"
    }
  ],
  careInstructions: [
    {
      title: "Administer prescribed medication",
      description: "Give antiprotozoal medication exactly as prescribed by your veterinarian. The most common treatments are sulfadimethoxine (Albon) given for 5-10 days, or in some cases, ponazuril which may be given for fewer doses. Complete the full course even if symptoms improve.",
      frequency: "As prescribed by your veterinarian; typically once or twice daily",
      importance: "essential",
      caution: "Never use medication prescribed for other animals or people. Only use medications under veterinary guidance."
    },
    {
      title: "Maintain hydration",
      description: "Ensure fresh water is always available. If your cat isn't drinking well, try offering water from a syringe (without needle) placed at the corner of the mouth, or pet fountains. For severe dehydration, veterinary-administered subcutaneous or intravenous fluids may be necessary.",
      frequency: "Fresh water available at all times, monitor intake throughout the day",
      importance: "essential",
      caution: "Never force water into a cat's mouth as it can enter the lungs. If you suspect dehydration (skin tents when pinched, gums feel tacky), contact your veterinarian immediately."
    },
    {
      title: "Practice proper litter box hygiene",
      description: "Clean litter boxes daily to prevent oocysts from becoming infective in the environment. Dispose of feces in sealed bags and wash hands thoroughly after cleaning litter boxes. Use separate cleaning tools for the litter box area.",
      frequency: "At least once daily; more often when treating active infection",
      importance: "essential",
      caution: "Wear disposable gloves when cleaning litter boxes and wash hands thoroughly afterward. Pregnant women should avoid cleaning litter boxes due to the risk of other zoonotic parasites."
    },
    {
      title: "Isolate infected cats",
      description: "Separate infected cats from other cats to prevent disease spread. Use dedicated food bowls, bedding, and litter boxes for sick cats. Pay special attention to hygiene when moving between infected and non-infected cats.",
      frequency: "Throughout the treatment period and for 1-2 weeks after symptoms resolve",
      importance: "essential",
      caution: "Be especially careful with young kittens, elderly cats, or cats with compromised immune systems, as they are more susceptible to severe infection."
    },
    {
      title: "Provide supportive nutrition",
      description: "Offer easily digestible, high-quality food. For cats with decreased appetite, try warming food slightly to enhance aroma, offer different textures, or try highly palatable recovery foods recommended by your veterinarian. Small, frequent meals may be easier for sick cats to manage.",
      frequency: "Small amounts offered 4-6 times daily during recovery",
      importance: "essential",
      caution: "Never force-feed a struggling cat as this can cause aspiration. If your cat refuses to eat for more than 24 hours (12 hours for kittens), contact your veterinarian."
    },
    {
      title: "Disinfect the environment",
      description: "Coccidia oocysts are resistant to many disinfectants but can be killed with ammonia-based products (only when cats are not present), steam cleaning, or thorough cleaning with hot water. Clean all surfaces, bedding, and bowls thoroughly and allow to dry completely.",
      frequency: "Weekly deep cleaning; daily maintenance cleaning",
      importance: "recommended",
      caution: "Ensure proper ventilation when using disinfectants and keep cats away from freshly cleaned surfaces until they're dry and all fumes have dissipated."
    },
    {
      title: "Monitor weight and recovery",
      description: "Weigh kittens regularly to ensure they're gaining appropriately. For adult cats, monitor for continued weight loss. Keep track of stool consistency and frequency as well as appetite, energy level, and overall demeanor.",
      frequency: "Daily for kittens; every few days for adult cats",
      importance: "recommended",
      caution: "Any weight loss or failure to gain weight in kittens warrants veterinary attention."
    },
    {
      title: "Use probiotics as recommended",
      description: "Your veterinarian may recommend probiotics to help restore normal gut flora. These can help alleviate digestive upset and may speed recovery by supporting the intestinal microbiome during and after treatment.",
      frequency: "As prescribed by your veterinarian",
      importance: "recommended"
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence in Cat Populations",
      content: "Coccidia is one of the most common intestinal parasites in cats worldwide. The prevalence varies from 4-30% in owned cats and can reach up to 75% in shelter and stray cat populations. In kittens under one year of age, prevalence can be as high as 25-30%."
    },
    {
      type: "research",
      title: "Oocyst Resistance",
      content: "Coccidia oocysts are extremely hardy in the environment. Once sporulated (mature), they can survive for up to a year in suitable environmental conditions. They are resistant to most common disinfectants, but can be killed by ammonia-based products, thorough steam cleaning, or very high temperatures."
    },
    {
      type: "article",
      title: "Species Specificity",
      content: "The common Isospora (Cystoisospora) species that infect cats are host-specific, meaning they cannot infect humans or other animals. However, cats can sometimes carry other coccidia-like organisms (Toxoplasma, Cryptosporidium) that can potentially affect humans, particularly those who are immunocompromised or pregnant."
    },
    {
      type: "research",
      title: "Life Cycle Understanding",
      content: "Coccidia have a complex life cycle completed within the cat. After ingestion, the parasite invades intestinal cells where it multiplies, damaging the cells and causing clinical signs. Oocysts shed in feces are not immediately infective but require 12-24 hours in the environment to sporulate and become infectious to other cats."
    },
    {
      type: "article",
      title: "Immunity Development",
      content: "Most adult cats develop immunity to coccidia after exposure, which is why clinical disease is most common in kittens or immunocompromised cats. However, even immune cats may shed small numbers of oocysts during times of stress, serving as a source of infection for more susceptible cats."
    }
  ]
};