// src/domain/diagnosis/care-guide/guides/giardia.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const GIARDIA_CARE_GUIDE: CareGuide = {
  id: 'giardia',
  definition: "Giardia is a single-celled protozoan parasite that infects the intestines of cats, causing an infection called giardiasis.",
  description: "Giardia is a tiny parasite that can live in a kitten’s small intestine.\
  It has two forms: one that actively feeds inside the gut and another tougher form\
  (called a cyst) that gets passed in the kitten’s poop. These cysts can survive for\
  months—especially in cool, damp places like litter boxes, floors, or shared play areas.\n\n\
  Some kittens may carry Giardia without showing any signs, but others can develop diarrhea,\
  have trouble absorbing nutrients, and lose weight. Kittens—especially very young or sick\
  ones—are more likely to show symptoms.\n\n Giardia spreads when kittens accidentally swallow the\
  parasite’s cysts. This can happen if they drink dirty water, eat food that’s been contaminated,\
  or groom themselves after coming into contact with poop or dirty surfaces.\n\n Keeping the environment\
  clean and being alert to changes in stool or appetite can help you catch and manage Giardia early.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Prescribed antiprotozoal medication (metronidazole or fenbendazole)",
    "Clean water supply",
    "Veterinarian-recommended food",
    "Disposable gloves for handling feces",
    "Disinfectant (quaternary ammonium compounds or diluted bleach)",
    "Separate litter boxes for multiple cats (one litterbox per cat is optimal)",
    "Unscented baby wipes",
    "Towels and blow dryer",
  ],
  symptoms: [
    {
      description: "Diarrhea",
      impact: "Leads to dehydration, discomfort, and potential nutrient deficiencies",
      observation: "Soft to watery stools that may be pale, fatty, foul-smelling, and contain mucus; typically does not contain blood",
      severity: "moderate",
      needsVetWhen: "Diarrhea persists for more than 24-48 hours, or if the cat appears lethargic or dehydrated"
    },
    {
      description: "Weight loss",
      impact: "Indicates malnutrition due to malabsorption and decreased appetite",
      observation: "Gradual weight loss despite normal or only slightly decreased appetite; more severe in kittens who may fail to gain weight",
      severity: "severe",
      needsVetWhen: "Any weight loss in kittens or significant weight loss in adult cats over a short period"
    },
    {
      description: "Vomiting",
      impact: "Further contributes to dehydration and electrolyte imbalances",
      observation: "Occasional vomiting may occur, though less common than diarrhea",
      severity: "moderate",
      needsVetWhen: "Vomiting more than twice in 24 hours or accompanied by other concerning symptoms"
    },
    {
      description: "Decreased appetite",
      impact: "Contributes to weight loss and potential nutritional deficiencies",
      observation: "Cat may show less interest in food or eat smaller amounts than usual",
      severity: "moderate",
      needsVetWhen: "Complete loss of appetite for more than 12 hours for kittens (24 hours for cats).\
      Neonates (0-4 weeks) cannot maintain blood sugar without frequent meals (every 2–4 hours).\
      It is an emergency if a neonate does not eat within 4-6 hours"
    },
    {
      description: "Excess gas",
      impact: "Indicates digestive disturbances and can cause discomfort",
      observation: "Increased flatulence; abdomen may appear bloated",
      severity: "mild",
      needsVetWhen: "When accompanied by other symptoms or causing visible discomfort"
    },
    {
      description: "Lethargy",
      impact: "Indicates overall illness and possible dehydration",
      observation: "Decreased energy and activity levels, sleeping more than usual",
      severity: "moderate",
      needsVetWhen: "Severe lethargy, especially if accompanied by other symptoms"
    },
    {
      description: "Dehydration",
      impact: "Can quickly become life-threatening, especially in kittens",
      observation: "Skin tenting (when pinched, skin returns slowly to normal position); dry gums; sunken eyes",
      severity: "severe",
      needsVetWhen: "Any signs of moderate to severe dehydration require immediate veterinary attention"
    },
    {
      description: "Irritated perianal region",
      impact: "Indicates frequent defecation and potential self-reinfection during grooming",
      observation: "Redness or irritation around the anus; excessive grooming of the area",
      severity: "mild",
      needsVetWhen: "When causing significant discomfort or if the area becomes infected"
    }
  ],
  careInstructions: [
    {
      title: "Administer prescribed medication",
      description: "Give antiprotozoal medication exactly as prescribed by your veterinarian. Common treatments include metronidazole (25 mg/kg twice daily for 5-7 days) or fenbendazole (50 mg/kg daily for 5 days). Complete the full course of medication even if symptoms improve.",
      frequency: "As prescribed by your veterinarian",
      importance: "essential",
      caution: "Never use medication prescribed for other animals or humans. Some medications may be bitter; follow your veterinarian's advice on administration techniques."
    },
    {
      title: "Maintain proper hydration",
      description: "Ensure fresh, clean water is always available. If your cat is not drinking well, try a pet water fountain or flavor the water slightly with a small amount of low-sodium chicken broth (no onions or garlic). For severely dehydrated cats, your veterinarian may administer subcutaneous fluids.",
      frequency: "Fresh water available at all times; monitor intake throughout the day",
      importance: "essential",
      caution: "If your cat is not drinking or shows signs of dehydration (skin tenting, lethargy), contact your veterinarian immediately."
    },
    {
      title: "Provide veterinnarian-recommended diet",
      description: "Feed small, frequent meals. Your veterinarian may recommend a prescription gastrointestinal diet.",
      frequency: "Small amounts offered 3-4 times daily during recovery",
      importance: "essential",
      caution: "Introduce any new foods gradually to avoid further digestive upset. Avoid dairy products, as many cats are lactose intolerant."
    },
    {
      title: "Practice proper litter box hygiene",
      description: "Clean litter boxes at least once daily to remove feces promptly. Dispose of waste in sealed bags and disinfect litter boxes weekly with a quaternary ammonium disinfectant or diluted bleach (1:32 solution, about 1/2 cup per gallon of water).",
      frequency: "Daily cleaning; weekly disinfection",
      importance: "essential",
      caution: "Wear disposable gloves when cleaning litter boxes. Pregnant women should avoid this task due to the risk of other zoonotic parasites."
    },
    {
      title: "Bathe infected cat",
      description: "Gently bathe your cat, especially the perianal region, to remove cysts from the fur that could be ingested during grooming. Use lukewarm water and veterinarian-recommended pet shampoo, focusing on the hindquarters, tail, and perianal area.",
      frequency: "Once after diagnosis and as needed if soiling occurs",
      importance: "recommended",
      caution: "Ensure the kitten is completely dry after bathing to prevent chilling. Use caution. Bathing is stressful and minimizing stress is critical to kitten recovery."
    },
    {
      title: "Clean and disinfect environment",
      description: "Clean and disinfect food and water bowls daily. Wash bedding and other washable items the cat has contact with in hot water. Surfaces can be disinfected with quaternary ammonium compounds, steam cleaning, or a 1:32 bleach solution (not mixed with other cleaners).",
      frequency: "Weekly or more frequently if reinfection occurs",
      importance: "essential",
      caution: "Keep cats away from freshly disinfected surfaces until they are completely dry. Ensure proper ventilation when using disinfectants."
    },
    {
      title: "Isolate infected kittens",
      description: "If you have multiple kittens, separate the infected kitten during treatment to prevent transmission. Use separate litter boxes, food dishes, and bedding for each kitten.",
      frequency: "Throughout treatment period",
      importance: "recommended",
      caution: "Kittens are social and rely on each other for warmth. Stress from isolation will affect kitens; provide warm, attention, and enrichment while maintaining separation."
    },
    {
      title: "Monitor for recurring symptoms",
      description: "Watch for returning symptoms after treatment, as reinfection is common. Monitor stool consistency, energy levels, and weight. Follow up with your veterinarian as recommended for repeat testing.",
      frequency: "Daily observation; follow-up testing as directed by your veterinarian",
      importance: "recommended",
      caution: "Be aware that cyst shedding can be intermittent, so negative test results don't always mean the infection is cleared."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence in Cat Populations",
      content: "Giardia infection rates vary widely, with surveys reporting approximately 4-10% prevalence in household cats and higher rates (up to 30% or more) in shelter, rescue, and cattery environments. Young cats under one year of age tend to have higher infection rates."
    },
    {
      type: "research",
      title: "Zoonotic Potential",
      content: "Cats most commonly carry Assemblage F of Giardia, which is host-adapted and rarely infects humans. However, cats can occasionally harbor Assemblages A or B, which can potentially infect humans. Good hygiene is important, especially for immunocompromised individuals, though direct transmission from cats to humans is considered uncommon."
    },
    {
      type: "research",
      title: "Environmental Resistance",
      content: "Giardia cysts can survive for months in cool, damp environments but are susceptible to desiccation (drying out). They are resistant to many common disinfectants but can be killed by quaternary ammonium compounds, steam cleaning, or properly diluted bleach. Cysts are immediately infectious when passed in feces."
    },
    {
      type: "article",
      title: "Testing Considerations",
      content: "Since Giardia cysts are shed intermittently, false negatives can occur with single fecal examinations. Multiple samples over several days may be needed for diagnosis. Antigen tests and specialized fecal flotation techniques using zinc sulfate can improve detection."
    },
    {
      type: "article",
      title: "Treatment Challenges",
      content: "Treatment failure or recurrence is common with Giardia infections. This may be due to reinfection from the environment, resistance to medication, or concurrent conditions that predispose the cat to infection. Multiple treatment courses or combination therapy may be needed in some cases."
    }
  ]
};