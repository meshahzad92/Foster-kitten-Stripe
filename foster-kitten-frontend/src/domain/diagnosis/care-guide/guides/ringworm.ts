// src/domain/diagnosis/care-guide/guides/ringworm.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const RINGWORM_CARE_GUIDE: CareGuide = {
  id: 'ringworm',
  definition: "Ringworm (also called dermatophytosis) is a fungal infection of the skin, hair, and occasionally nails caused by dermatophytes, most commonly Microsporum canis in cats.",
  description: "Ringworm may sound like it’s caused by a worm, but it’s actually a fungus that affects a kitten’s\
  skin, fur, and sometimes nails. It’s very contagious and can spread easily—not just to other kittens and pets,\
  but also to people.\n\n\ Most cases in cats are caused by a specific type of fungus called Microsporum canis.\
  Kittens, long-haired cats, and those with weak immune systems are most at risk. Ringworm often looks like patches\
  of hair loss, scaly skin, or redness, but sometimes it can be harder to spot.\n\n\ The fungus spreads through direct\
  contact and also through items like bedding, brushes, or furniture. Even tiny fungal spores in the air or on surfaces\
  can cause new infections—and these spores can survive for up to 18 months in the environment. That’s why thorough cleaning\
  and disinfection is so important to stop it from coming back.\n\n\ With patience, proper care, and good hygiene, most\
  kittens recover well. Always check with a vet if you suspect ringworm—especially if you or other pets might have been\
  exposed.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Prescribed topical antifungal medications (creams, ointments, dips, or shampoos)",
    "Oral antifungal medication as prescribed by your veterinarian",
    "Disposable gloves for handling infected cats",
    "Dilute bleach solution (1:32 ratio) for environmental cleaning",
    "Vacuum cleaner with disposable bags",
    "Separate food bowls, bedding, and grooming tools for infected cats",
    "Pet clipper if recommended for long-haired cats"
  ],
  symptoms: [
    {
      description: "Circular areas of hair loss",
      impact: "Damages hair shafts causing them to break off at the skin level, resulting in patchy alopecia",
      observation: "Round, scaly patches of hair loss, typically on the face, ears, feet, and tail; may not always be ring-shaped",
      severity: "moderate",
      needsVetWhen: "If hair loss is spreading rapidly or affects multiple areas of the body"
    },
    {
      description: "Scaly or crusty skin",
      impact: "Indicates active fungal infection and inflammation in the skin",
      observation: "Red, scaly patches with raised edges; may have a crusty appearance",
      severity: "moderate",
      needsVetWhen: "If lesions become very red, inflamed, or start oozing"
    },
    {
      description: "Broken and stubby hair",
      impact: "Result of fungal invasion of hair shafts causing structural weakness",
      observation: "Hair breaks off at skin level, leaving stubble-like appearance in affected areas",
      severity: "mild",
      needsVetWhen: "If accompanied by significant scaling, redness, or discomfort"
    },
    {
      description: "Mild to severe itching",
      impact: "Can lead to self-trauma, secondary bacterial infections, and increased spore spread",
      observation: "Cat scratching, licking, or biting at affected areas more than usual",
      severity: "moderate",
      needsVetWhen: "If scratching is intense, causing wounds, or preventing normal activities"
    },
    {
      description: "Miliary dermatitis",
      impact: "Small, crusty bumps that may indicate allergic reaction to the fungus",
      observation: "Tiny scab-like lesions especially on the back; cat may be itchy",
      severity: "moderate",
      needsVetWhen: "If widespread or accompanied by significant discomfort"
    },
    {
      description: "Changes in nail appearance (rare)",
      impact: "Affects keratin in the claws, causing structural changes and potential pain when walking",
      observation: "Deformed, thickened, or brittle claws; may have scaling around the nail bed",
      severity: "moderate",
      needsVetWhen: "If cat shows signs of pain when walking or if claws appear infected"
    },
    {
      description: "Asymptomatic carriers (especially in long-haired cats)",
      impact: "Can spread infection to other animals and humans without showing clinical signs",
      observation: "Cat appears healthy but fungal culture may be positive; may have subtle scaling in coat",
      severity: "mild",
      needsVetWhen: "If other pets or humans in household develop skin lesions"
    }
  ],
  careInstructions: [
    {
      title: "Administer prescribed medications",
      description: "Follow your veterinarian's instructions for both topical and oral antifungal medications. Commonly prescribed oral medications include itraconazole, terbinafine, or griseofulvin. Topical treatments may include medicated shampoos, dips (lime sulfur), or creams. Complete the full course of treatment, which typically lasts 6 weeks or longer.",
      frequency: "As prescribed by your veterinarian; typically, oral medications daily and topical treatments 2-3 times weekly",
      importance: "essential",
      caution: "Never discontinue treatment early, even if lesions appear to be healing. Treatment should continue until fungal cultures are negative. Some medications may cause side effects such as decreased appetite or upset stomach."
    },
    {
      title: "Isolate infected cats",
      description: "Keep infected cats separate from other pets and limit their access to areas of the home that are difficult to clean. Use a dedicated room with minimal furniture and no carpet if possible. Designate specific bedding, food bowls, and litter boxes for infected cats.",
      frequency: "Throughout the treatment period until confirmed cured by your veterinarian",
      importance: "essential",
      caution: "Remember that even cats without symptoms can be carriers. Consider testing all cats in a multi-cat household."
    },
    {
      title: "Clip hair in affected areas or full-body clip",
      description: "For long-haired cats or those with widespread infection, clipping the hair short can help reduce fungal spores in the environment and improve contact of topical medications with the skin. Focus on affected areas or consider a full-body clip in severe cases.",
      frequency: "Once at the beginning of treatment; may need to be repeated if hair grows significantly during treatment",
      importance: "recommended",
      caution: "Use clean clippers and disinfect them thoroughly afterward. Be careful not to nick the skin, especially near lesions."
    },
    {
      title: "Environmental decontamination",
      description: "Thoroughly clean and disinfect the home environment to prevent reinfection. Vacuum all surfaces daily and dispose of vacuum bags immediately. Use a dilute bleach solution (1:32 ratio, approximately 1/2 cup bleach per gallon of water) on hard surfaces. Wash all bedding, toys, and other washable items in hot water with detergent.",
      frequency: "Daily vacuuming; weekly thorough cleaning of all surfaces",
      importance: "essential",
      caution: "Keep cats away from freshly bleached areas until dry. Ensure adequate ventilation when using bleach or other disinfectants."
    },
    {
      title: "Use protective measures for humans",
      description: "Wear disposable gloves when handling infected cats or cleaning their environment. Wash hands thoroughly with soap and water after any contact. Avoid close face-to-face contact with infected cats.",
      frequency: "Every time you handle the infected cat or clean its environment",
      importance: "essential",
      caution: "Children, elderly people, and those with compromised immune systems should avoid contact with infected cats until they are cured."
    },
    {
      title: "Follow-up veterinary testing",
      description: "Return to your veterinarian for follow-up fungal cultures to determine if the infection has been cleared. Treatment should continue until at least two consecutive negative cultures are obtained, usually taken 2-4 weeks apart.",
      frequency: "As recommended by your veterinarian, typically every 2-4 weeks during treatment",
      importance: "essential",
      caution: "Even if the skin appears normal, the fungus may still be present. Never discontinue treatment without veterinary confirmation that the infection is cleared."
    },
    {
      title: "Monitor for treatment side effects",
      description: "Watch for potential side effects of antifungal medications, which may include decreased appetite, vomiting, diarrhea, or lethargy. Some medications may affect liver function, especially with prolonged use.",
      frequency: "Daily throughout the treatment period",
      importance: "essential",
      caution: "Contact your veterinarian immediately if you notice significant side effects or changes in your cat's behavior or appetite."
    },
    {
      title: "Prevent stress and maintain good nutrition",
      description: "Stress can suppress the immune system and delay recovery. Provide a quiet, comfortable environment for your cat. Ensure a balanced, high-quality diet to support immune function and skin health during recovery.",
      frequency: "Continuous throughout treatment",
      importance: "recommended"
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence and Risk Factors",
      content: "Ringworm affects approximately 4-10% of owned cats, with higher rates (30% or more) in shelter and colony environments. Kittens under one year of age, elderly cats, long-haired breeds, and immunocompromised cats are at highest risk. Cats living in warm, humid environments also have increased risk of infection."
    },
    {
      type: "research",
      title: "Environmental Persistence",
      content: "Fungal spores from Microsporum canis can remain viable in the environment for up to 18 months under favorable conditions. Spores can survive on bedding, furniture, carpets, brushes, and other surfaces, making thorough environmental decontamination essential to prevent reinfection."
    },
    {
      type: "article",
      title: "Zoonotic Potential",
      content: "Microsporum canis is zoonotic, meaning it can spread from cats to humans, especially children, elderly, and immunocompromised individuals. In humans, ringworm typically appears as a round, red, raised ring with a clearing center. Any suspected human infection should be evaluated by a physician."
    },
    {
      type: "research",
      title: "Diagnostic Methods",
      content: "While Wood's lamp examination (ultraviolet light) can help identify some cases of Microsporum canis infection by causing hair shafts to fluoresce yellow-green, only about 50% of M. canis strains will fluoresce. Fungal culture remains the gold standard for diagnosis, though results may take up to 3 weeks."
    },
    {
      type: "article",
      title: "Asymptomatic Carriers",
      content: "Some cats, particularly long-haired breeds, may be asymptomatic carriers of ringworm. These cats appear healthy but harbor the fungus in their coat and can transmit it to other animals and humans. Routine screening in multi-cat households may be necessary during outbreaks."
    }
  ]
};