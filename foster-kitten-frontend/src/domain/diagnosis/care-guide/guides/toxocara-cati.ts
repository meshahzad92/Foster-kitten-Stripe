// src/domain/diagnosis/care-guide/guides/toxocara-cati.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const TOXOCARA_CATI_CARE_GUIDE: CareGuide = {
  id: 'toxocara-cati',
  definition: "Toxocara cati (commonly known as roundworm) is a common parasitic infection in cats\
   caused by a nematode that inhabits the small intestine.",
  description: "Toxocara cati is one of the most common intestinal parasites affecting cats globally.\
   Adult worms live in the small intestine, and eggs are passed in the feces. Cats can become infected\
    by ingesting eggs from contaminated soil or by eating infected rodents and other prey. \
    Kittens most commonly acquire infection through their mother's milk. Adult cats can carry\
    the infection without looking or acting sick, but it can cause stomach problems like diarrhea\
    or vomiting in kittens. Toxocara cati can also be passed to humans. If someone accidentally swallows\
    parasite eggs from contaminated areas—like soil, litter boxes, or unwashed hands—they may develop\
    health problems in the body or eyes. Children are especially at risk, so good hygiene and\
    regular cleaning are important.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Deworming medication as prescribed by your veterinarian",
    "Disposable gloves for cleaning litter boxes",
    "Separate cleaning supplies for litter areas",
    "Litter that can be safely disposed of",
    "Disinfectant for cleaning the environment",
  ],
  symptoms: [
    {
      description: "Pot-bellied appearance",
      impact: "Indicates the presence of a large number of worms in the intestines, which can lead to poor nutrient absorption and malnutrition",
      observation: "Distended, rounded abdomen that appears disproportionately large, especially in kittens",
      severity: "moderate",
      needsVetWhen: "When accompanied by lethargy, poor growth, or when worms are visible in stool or vomit"
    },
    {
      description: "Vomiting (sometimes with visible worms)",
      impact: "Can lead to dehydration and discomfort; indicates significant worm burden",
      observation: "Cats may vomit up adult worms, which appear as white or cream-colored, spaghetti-like structures 3-7 inches long",
      severity: "moderate",
      needsVetWhen: "If vomiting occurs frequently, cat is lethargic, or visible worms are present in vomit"
    },
    {
      description: "Diarrhea",
      impact: "Can lead to dehydration, discomfort, and poor nutrient absorption",
      observation: "Loose, frequent stools that may contain mucus, blood, or visible worms",
      severity: "moderate",
      needsVetWhen: "If diarrhea persists for more than 24 hours, contains blood, or if kitten/cat appears lethargic"
    },
    {
      description: "Poor growth and development in kittens",
      impact: "Worms compete for nutrients, which can impair proper development",
      observation: "Kitten may be smaller than littermates, have poor weight gain despite good appetite",
      severity: "moderate",
      needsVetWhen: "When weight gain is significantly less than expected for age"
    },
    {
      description: "Dull coat and general unthriftiness",
      impact: "Indicates malnutrition due to parasites consuming nutrients meant for the host",
      observation: "Coat lacks shine and may appear rough; cat may appear generally unhealthy",
      severity: "mild",
      needsVetWhen: "When accompanied by other symptoms or when condition does not improve with good diet"
    },
    {
      description: "Coughing (uncommon)",
      impact: "Indicates larval migration through the lungs, which can cause tissue damage and inflammation",
      observation: "Intermittent coughing, especially in kittens with heavy parasite loads",
      severity: "moderate",
      needsVetWhen: "If coughing is persistent or accompanied by difficulty breathing"
    },
    {
      description: "Visible worms in feces",
      impact: "Indicates active infection and environmental contamination",
      observation: "White or cream-colored, spaghetti-like worms in stool, usually 3-7 inches long",
      severity: "moderate",
      needsVetWhen: "At earliest convenience for proper deworming treatment"
    }
  ],
  careInstructions: [
    {
      title: "Administer deworming medication",
      description: "Give deworming medication exactly as prescribed by your veterinarian. Most treatments will need to be repeated 2-4 weeks after the initial dose to kill worms that were migrating during the first treatment. Kittens typically need multiple treatments starting at 2-3 weeks of age and continuing every 2 weeks until they begin a regular monthly preventative.",
      frequency: "As prescribed by your veterinarian; typically requires at least two treatments 2-4 weeks apart",
      importance: "essential",
      caution: "Only use medication prescribed by your veterinarian, as dosages are weight-specific. Some over-the-counter dewormers may be ineffective or potentially harmful."
    },
    {
      title: "Practice proper litter box hygiene",
      description: "Clean litter boxes promptly to prevent eggs from becoming infective in the environment. Dispose of feces in sealed bags and wash hands thoroughly after cleaning litter boxes. If possible, dedicate specific tools for litter box cleaning that aren't used elsewhere in the home.",
      frequency: "Daily cleaning; complete litter change weekly",
      importance: "essential",
      caution: "Wear disposable gloves when cleaning litter boxes and wash hands thoroughly afterward. Pregnant women should avoid cleaning litter boxes due to the risk of other zoonotic parasites."
    },
    {
      title: "Limit outdoor access and hunting",
      description: "Since cats can acquire roundworms by ingesting infected rodents or other prey, limiting outdoor access and hunting opportunities can reduce the risk of reinfection.",
      frequency: "Continuous",
      importance: "recommended",
      caution: "Even indoor-only cats can become infected if eggs are brought into the home on shoes or clothing."
    },
    {
      title: "Maintain good nutrition",
      description: "Provide a balanced, high-quality diet to support your cat's immune system and recovery. Ensure fresh water is always available, as diarrhea can lead to dehydration.",
      frequency: "Continuous",
      importance: "recommended"
    },
    {
      title: "Monitor weight and growth in kittens",
      description: "Regularly weigh kittens to ensure they're gaining weight appropriately. Good weight gain is a sign that the treatment is working effectively.",
      frequency: "Weekly for young kittens; monthly for older kittens",
      importance: "recommended"
    },
    {
      title: "Environmental cleaning",
      description: "Clean areas where the cat has access: bedding, litterbox etc. In general, keeping\
      kittens in a small room helps reduce the risk of widespread contamination. Do not let kittens roam\
      and romp about various rooms. Eggs are resistant to most household disinfectants, so focus on\
      physical removal through cleaning. Disinfectants will help detach eggs from surfaces,\
      allowing you to wipe them up.",
      frequency: "Weekly",
      importance: "recommended",
      caution: "Eggs can remain viable in the environment for months to years. Focus on removal rather than disinfection."
    },
    {
      title: "Prevent reinfection",
      description: "Keep your cat on a regular parasite prevention program that includes protection against roundworms. Many monthly heartworm preventatives also control intestinal parasites including roundworms.",
      frequency: "Monthly (typically)",
      importance: "essential"
    },
    {
      title: "Follow-up testing",
      description: "After treatment, have your veterinarian perform a follow-up fecal examination to ensure the infection has been cleared. This is particularly important for kittens that show persistent symptoms.",
      frequency: "2-4 weeks after completing treatment",
      importance: "recommended"
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence of Toxocara cati",
      content: "Toxocara cati is one of the most common intestinal parasites in cats worldwide, with prevalence rates varying from 4% to 30% in owned cats and reaching up to 75% in some shelter and stray cat populations. In kittens under one year of age, prevalence can be as high as 25-30%."
    },
    {
      type: "research",
      title: "Treating Pregnant and Nursing Queens",
      content: "Research indicates that treating pregnant queens late in gestation and during lactation can help reduce, but not eliminate, transmission to kittens. Certain dewormers like fenbendazole and emodepside have been shown to reduce vertical transmission when given to the mother."
    },
    {
      type: "article",
      title: "Zoonotic Potential",
      content: "Humans can be infected by accidentally ingesting Toxocara eggs from contaminated environments or by handling contaminated soil and then transferring eggs to the mouth. This can lead to conditions known as visceral larva migrans (affecting organs) or ocular larva migrans (affecting the eyes), which can be serious, especially in children."
    },
    {
      type: "article",
      title: "Understanding the Roundworm Life Cycle",
      content: "Adult Toxocara cati worms live in the cat's small intestine, where females can produce up to 200,000 eggs per day. These eggs pass in the feces but are not immediately infective. They require 2-4 weeks in the environment to develop to the infective stage. When ingested by a cat, the larvae hatch and migrate through the liver and lungs before returning to the intestine to mature into adults, with a prepatent period of approximately 8 weeks."
    },
    {
      type: "video",
      title: "Proper Cleaning to Reduce Environmental Contamination",
      content: "Learn effective cleaning methods to reduce environmental contamination with Toxocara eggs. This resource emphasizes that eggs are resistant to most disinfectants and can remain viable in soil for years, making physical removal through cleaning the most effective approach."
    }
  ]
};