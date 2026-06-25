// src/domain/diagnosis/care-guide/guides/fvr.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const FVR_CARE_GUIDE: CareGuide = {
  id: 'fvr',
  definition: "Feline Viral Rhinotracheitis (FVR) is a common and highly contagious respiratory infection in cats caused by feline herpesvirus type-1 (FHV-1).",
  description: "FVR is a common virus that affects a kitten’s breathing and\
  eyes—causing sneezing, nasal congestion, and eye discharge. Once a kitten is\
  infected, the virus stays in their body for life, even if they seem completely\
  better. It can flare up again, especially during times of stress like weaning,\
  moving to a new home, or after surgery. FVR can be more serious in young kittens\
  because their immune systems are still growing. While there’s no cure for the virus\
  itself, loving, supportive care makes a big difference. With rest, warmth, hydration,\
  and sometimes vet-prescribed medications, most kittens bounce back well and go on to\
  live happy, healthy lives.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Clean cloths or cotton balls for wiping discharge",
    "Saline solution (non-medicated)",
    "Humidifier or steamy bathroom",
    "Soft, moist, strong-smelling food",
    "Separate food/water bowls if multiple cats",
    "Clean bedding that can be easily washed"
  ],
  symptoms: [
    {
      description: "Sneezing and nasal congestion",
      impact: "Makes breathing difficult and reduces sense of smell, which can lead to decreased appetite",
      observation: "Frequent sneezing fits, especially when active; noisy breathing; mouth breathing; pawing at nose",
      severity: "moderate",
      needsVetWhen: "Breathing becomes labored, cat stops eating for more than 24 hours, or kitten under 12 weeks shows any signs of respiratory distress"
    },
    {
      description: "Eye discharge and conjunctivitis (red, inflamed eyes)",
      impact: "Causes discomfort, temporary vision impairment, and potential corneal damage if untreated",
      observation: "Watery or thick yellow/green discharge; squinting; rubbing eyes; red, swollen tissue around eyes",
      severity: "moderate",
      needsVetWhen: "Discharge becomes thick and yellow/green, eyes remain closed with crusting, or if you notice cloudiness in the eye"
    },
    {
      description: "Nasal discharge",
      impact: "Blocks airways making breathing and smelling difficult, which affects appetite",
      observation: "Clear discharge initially, may become thick and yellow/green as infection progresses",
      severity: "moderate",
      needsVetWhen: "Discharge becomes thick, yellow/green, or has an unpleasant odor, or if breathing is severely affected"
    },
    {
      description: "Fever",
      impact: "Indicates the body is fighting infection; causes lethargy and decreased appetite",
      observation: "Cat feels warm to touch, especially ears and paw pads; may seek cool surfaces; decreased activity",
      severity: "moderate",
      needsVetWhen: "Kitten seems very lethargic, refuses food for more than 24 hours, or shows signs of dehydration (skin doesn't spring back when gently pinched)"
    },
    {
      description: "Loss of appetite",
      impact: "Can lead to dehydration, weight loss, and delayed recovery, especially dangerous in kittens",
      observation: "Refusing food, showing interest but not eating, or eating much less than usual",
      severity: "severe",
      needsVetWhen: "Any kitten under 12 weeks refuses food for more than 12 hours, or older cats for more than 24 hours"
    },
    {
      description: "Corneal ulcers",
      impact: "Painful eye condition that can lead to permanent scarring or vision loss if untreated",
      observation: "Excessive squinting, cloudy appearance to eye, keeping eye completely closed, evident discomfort",
      severity: "severe",
      needsVetWhen: "Immediately - corneal ulcers are painful and require veterinary treatment with appropriate medications"
    },
    {
      description: "Lethargy and weakness",
      impact: "Makes kittens vulnerable to secondary infections and slows recovery",
      observation: "Decreased activity, sleeping more than usual, not playing or responding normally",
      severity: "severe",
      needsVetWhen: "Kitten seems extremely lethargic, cannot be roused easily, or shows signs of weakness like stumbling"
    }
  ],
  careInstructions: [
    {
      title: "Clean eye and nasal discharge",
      description: "Gently wipe away discharge from eyes and nose using a clean, damp cloth or cotton ball moistened with warm water. Use a fresh portion for each eye to avoid spreading infection. Clean from inner corner outward.",
      frequency: "2-4 times daily or whenever significant discharge accumulates",
      importance: "essential",
      caution: "Never use soap or shampoo near the eyes. Be gentle to avoid causing discomfort."
    },
    {
      title: "Provide humidity",
      description: "Increase environmental humidity to help loosen nasal congestion and make breathing easier. Use a humidifier in the room where your kitten rests, or bring your kitten into the bathroom while you run a hot shower for 10-15 minutes (keep your kitten away from the water).",
      frequency: "2-3 times daily for steam sessions; continuous humidifier if possible",
      importance: "essential",
      caution: "Ensure the cat cannot access hot water and that the room doesn't become too hot."
    },
    {
      title: "Encourage food intake",
      description: "Since congested kittens lose their sense of smell, their appetites are less likely to be stimulated \
      by the smell of food. To help them, offer strong-smelling, veterinarian-recommended foods warmed to room temperature. \
      Try wet food with extra water or meat broth mixed in. You may need to hand-feed or place food on your finger to encourage eating.",
      frequency: "Offer small amounts frequently throughout the day",
      importance: "essential",
      caution: "Never force-feed your kitten as this can cause aspiration. If your kitten refuses to eat for more than 12 hours (24 hours for cats), contact your veterinarian."
    },
    {
      title: "Maintain hydration",
      description: "Ensure fresh water is always available. If your cat isn't drinking well, try offering water from your finger or a syringe (without needle) placed at the corner of the mouth. Let them lick it at their own pace. Consider pet fountains as moving water may entice drinking.",
      frequency: "Offer fresh water multiple times daily, monitor intake",
      importance: "essential",
      caution: "Never force water into a kitten's mouth as it can enter the lungs. If you suspect dehydration (skin stays tented when pinched, gums feel tacky), contact your veterinarian immediately."
    },
    {
      title: "Create a low-stress environment",
      description: "Stress can worsen symptoms and delay recovery. Provide a quiet, warm resting area away from household traffic. Keep sick cats separated from other animals if possible. Maintain a consistent routine and minimize handling to essential care.",
      frequency: "Continuous",
      importance: "essential"
    },
    {
      title: "Administer medications as prescribed",
      description: "Your veterinarian may prescribe antibiotics for secondary bacterial infections, antiviral medications, or eye medications. Follow dosing instructions exactly. For eye medications, apply after cleaning discharge. For oral medications, follow with a small amount of food or water.",
      frequency: "As prescribed by your veterinarian",
      importance: "essential",
      caution: "Complete the full course of antibiotics even if symptoms improve. Never use medications prescribed for other animals or people or home remedies endorsed by non-veterinarians."
    },
    {
      title: "Provide supportive warmth",
      description: "Keep recovering cats warm, especially kittens who need additional external heat. Use a heating pad designed for pets set on low and wrapped in a towel, ensuring the cat can move away from the heat source if desired. Alternatively, a warm water bottle wrapped in a towel works well.",
      frequency: "Continuous, but check frequently",
      importance: "recommended",
      caution: "Always wrap heating devices in towels and never apply direct heat. Kitten's may burn or overheat quickly. Check frequently to ensure the heat source is not too hot."
    },
    {
      title: "Practice good hygiene to prevent spread",
      description: "FVR is highly contagious to other cats. Wash hands thoroughly before and after handling infected cats. Use dedicated food bowls, litter boxes, and bedding for sick cats. Wash bedding in hot water with detergent. Clean surfaces with diluted bleach solution (1:32 ratio). Be careful with bleach around kittens. Kittens are very sensitive.",
      frequency: "After each interaction with infected cat",
      importance: "essential",
      caution: "Keep infected cats isolated from other cats, especially kittens, pregnant cats, or immunocompromised cats."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence in Cat Populations",
      content: "FVR is extremely common in multi-cat environments like shelters and catteries, with infection rates approaching 80-90% in some populations. Nearly all cats will be exposed to the virus at some point in their lives."
    },
    {
      type: "research",
      title: "L-lysine Supplementation",
      content: "Some studies have investigated L-lysine supplementation for managing FHV-1 infections. While results are mixed, some veterinarians may recommend L-lysine to help reduce the frequency and severity of recurrences. Always consult with your veterinarian before starting any supplements."
    },
    {
      type: "article",
      title: "Long-term Management of Carrier Cats",
      content: "Since FHV-1 remains in a cat's system for life, managing stress is crucial for preventing flare-ups. Maintaining a consistent routine, providing engaging environmental enrichment, and minimizing major changes in the household can help reduce recurrences."
    },
    {
      type: "video",
      title: "How to Administer Eye Medications",
      content: "Proper technique for applying eye medications is important for effective treatment. This resource demonstrates the correct approach to administering eye drops and ointments to cats."
    }
  ]
};