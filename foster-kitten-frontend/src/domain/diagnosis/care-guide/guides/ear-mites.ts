// src/domain/diagnosis/care-guide/guides/ear-mites.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const EAR_MITES_CARE_GUIDE: CareGuide = {
  id: 'ear-mites',
  definition: "Otodectic mange, commonly called ear mites, is a parasitic infestation of the ear canal caused by Otodectes cynotis. These microscopic mites feed on ear wax and skin oils, causing intense irritation and a characteristic dark, coffee-ground-like discharge.",
  description: "Ear mites are one of the most common ear problems in kittens, especially those from shelters or outdoor environments. These tiny, spider-like parasites are barely visible to the naked eye but cause tremendous discomfort as they crawl and feed inside your kitten's ears.\n\n\
  The good news is that ear mites are very treatable! Modern medications can eliminate them effectively, though treatment typically takes several weeks to ensure all mites and their eggs are destroyed. The characteristic dark, crumbly discharge that looks like coffee grounds is actually a mixture of mite waste, wax, blood, and skin debris.\n\n\
  Ear mites are highly contagious between animals (cats, dogs, ferrets, and rabbits) through direct contact. All pets in the household will need treatment, even if they're not showing symptoms. The mites don't survive long off the host, but they can temporarily live in bedding or furniture.\n\n\
  While ear mites themselves aren't life-threatening, the intense itching can lead to serious complications. Kittens may scratch so vigorously they create wounds around their ears, and violent head shaking can cause blood vessels in the ear flap to rupture (aural hematoma). Secondary bacterial infections are also common.\n\n\
  With proper treatment and a bit of patience, your kitten will soon be mite-free and much more comfortable. Most kittens show improvement within days of starting treatment, though it's crucial to complete the full course to prevent reinfestation.",
  isContagious: true,  // Highly contagious between animals
  isTreatable: true,
  requiredSupplies: [
    "Veterinary-prescribed ear mite medication (drops, ointment, or systemic treatment)",
    "Ear cleaning solution (veterinary-approved)",
    "Cotton balls or gauze pads (never use cotton swabs in the ear canal)",
    "Soft cloths for wiping discharge from outer ear",
    "E-collar or protective clothing if scratching is severe",
    "Treats for positive reinforcement during treatment",
    "Towel for wrapping kitten during treatment if needed",
    "Gloves for handling (optional but recommended)"
  ],
  symptoms: [
    {
      description: "Dark, coffee-ground-like discharge",
      impact: "Classic sign of ear mites; the discharge is mite debris mixed with wax and blood",
      observation: "Dark brown or black crumbly material in ear canal, often with foul odor; may overflow onto outer ear",
      severity: "moderate",
      needsVetWhen: "Always requires veterinary diagnosis to confirm mites and rule out other infections"
    },
    {
      description: "Intense ear scratching",
      impact: "Causes trauma to ears and surrounding skin; can lead to wounds and secondary infections",
      observation: "Kitten frantically scratching at ears with hind legs, often crying out; may see scratch wounds around ears",
      severity: "moderate",
      needsVetWhen: "If scratching causes open wounds or bleeding, or if kitten seems in severe distress"
    },
    {
      description: "Violent head shaking",
      impact: "Can cause aural hematoma (blood-filled swelling of ear flap) from ruptured blood vessels",
      observation: "Frequent, vigorous head shaking as if trying to dislodge something from ears",
      severity: "moderate",
      needsVetWhen: "If ear flap becomes swollen or puffy (possible hematoma), needs immediate attention"
    },
    {
      description: "Strong, unpleasant odor from ears",
      impact: "Indicates active infestation and possible secondary infection",
      observation: "Musty, waxy, or foul smell emanating from the ears, noticeable when close to kitten",
      severity: "mild",
      needsVetWhen: "If odor is very strong or persists after treatment begins"
    },
    {
      description: "Red, inflamed ear canal",
      impact: "Inflammation from mite irritation and scratching; painful for the kitten",
      observation: "Inner ear appears red, swollen, or raw; kitten may cry when ears are touched",
      severity: "moderate",
      needsVetWhen: "If inflammation is severe or if there's bleeding in the ear canal"
    },
    {
      description: "Hair loss around ears",
      impact: "Results from excessive scratching; may develop secondary skin infections",
      observation: "Bald patches or thinning fur around ears and on neck from scratching",
      severity: "mild",
      needsVetWhen: "If skin becomes broken, infected, or shows signs of spreading infection"
    },
    {
      description: "Hearing impairment",
      impact: "Temporary hearing loss from blocked ear canals; usually resolves with treatment",
      observation: "Kitten doesn't respond to sounds normally, seems disoriented, or startles easily",
      severity: "moderate",
      needsVetWhen: "If hearing doesn't improve after treatment or if accompanied by balance problems"
    },
    {
      description: "Balance problems or head tilt",
      impact: "May indicate spread to middle/inner ear or severe inflammation affecting balance",
      observation: "Kitten walks in circles, tilts head persistently to one side, or seems uncoordinated",
      severity: "severe",
      needsVetWhen: "Immediately—this could indicate a more serious middle or inner ear infection"
    },
    {
      description: "Wounds or scabs around ears",
      impact: "Self-inflicted trauma from scratching; risk of bacterial infection",
      observation: "Open scratches, scabs, or crusty areas on and around the ears and neck",
      severity: "moderate",
      needsVetWhen: "If wounds are deep, bleeding, showing signs of infection (pus, swelling, heat)"
    }
  ],
  careInstructions: [
    {
      title: "Administer prescribed ear mite medication",
      description: "Follow your veterinarian's exact instructions for medication application. Options include: ear drops/ointments (applied directly into ear canal), systemic treatments (Revolution/selamectin, Advantage Multi/moxidectin), or injectable ivermectin (for severe cases). Clean ears before applying topical medications only if directed by your vet. For ear drops: gently pull ear flap up and back, apply prescribed number of drops, massage ear base gently for 30 seconds to distribute medication.",
      frequency: "Varies by medication—daily to monthly depending on product; typically requires 3-4 weeks total treatment",
      importance: "essential",
      caution: "Never use over-the-counter ear mite treatments without veterinary approval—many are ineffective or potentially harmful. Complete the full treatment course even if symptoms improve. Some medications aren't safe for kittens under 8 weeks."
    },
    {
      title: "Clean ears as directed",
      description: "If instructed by your veterinarian, gently clean the outer ear and ear flap with approved ear cleaner and cotton balls. Apply cleaner to cotton ball (not directly in ear unless directed), wipe away visible discharge from outer ear, and use fresh cotton for each ear to prevent cross-contamination. Never insert anything into the ear canal—this can push debris deeper and damage the eardrum.",
      frequency: "As directed by veterinarian—some prefer cleaning before each medication application, others recommend minimal cleaning",
      importance: "recommended",
      caution: "Stop cleaning if kitten shows extreme pain or if you see blood. Never use cotton swabs, hydrogen peroxide, or alcohol in ears. Excessive cleaning can irritate the ear further."
    },
    {
      title: "Treat all pets in household",
      description: "Ear mites spread easily between pets through close contact. All dogs, cats, ferrets, and rabbits in the home need examination and likely treatment, even if not showing symptoms. Some pets may be asymptomatic carriers. Your vet may recommend prophylactic treatment for all pets to prevent reinfestation.",
      frequency: "Same treatment schedule as affected kitten",
      importance: "essential",
      caution: "Different species may require different medications—never share treatments between species without veterinary guidance. Rabbits and ferrets are particularly susceptible."
    },
    {
      title: "Prevent self-trauma",
      description: "If your kitten is scratching excessively, consider using an e-collar (cone) or soft recovery suit to prevent further damage to ears and surrounding skin. Trim nails to minimize scratch damage. Apply any prescribed anti-itch medications or soothing treatments. Provide distraction with toys and play when kitten seems itchy.",
      frequency: "Continuous until itching subsides, usually within a few days of starting treatment",
      importance: "recommended",
      caution: "Ensure e-collar or clothing doesn't prevent eating, drinking, or using litter box. Some kittens become very stressed with e-collars—monitor closely."
    },
    {
      title: "Clean environment",
      description: "While mites don't survive long off the host, environmental cleaning helps prevent reinfestation. Wash all bedding in hot water weekly during treatment. Vacuum areas where pets rest, dispose of vacuum bag/empty canister immediately. Clean and disinfect grooming tools. Replace or thoroughly clean any fabric toys.",
      frequency: "Weekly during treatment period, thorough cleaning at start and end of treatment",
      importance: "recommended",
      caution: "Focus on areas where pets spend most time. Mites die within a few days without a host, so extreme measures aren't necessary."
    },
    {
      title: "Monitor treatment progress",
      description: "Watch for improvement in symptoms: less scratching and head shaking (usually within 3-7 days), decrease in discharge amount and odor, reduced inflammation in ears. Continue monitoring even after symptoms resolve. Keep a diary of symptoms to track progress and report to vet.",
      frequency: "Daily observation during treatment period",
      importance: "essential",
      caution: "If symptoms worsen or don't improve within a week, return to veterinarian. Some mites may be resistant to certain medications."
    },
    {
      title: "Follow-up veterinary care",
      description: "Schedule recheck appointment as recommended (usually 3-4 weeks after starting treatment). Vet will examine ears to confirm mites are eliminated and check for any complications. Additional treatment may be needed if mites persist or if secondary infections developed. Discuss ongoing prevention strategies.",
      frequency: "As scheduled by your veterinarian, typically one recheck after treatment completion",
      importance: "essential",
      caution: "Don't skip follow-up even if kitten seems better—microscopic examination is needed to confirm complete elimination of mites."
    },
    {
      title: "Provide comfort measures",
      description: "Make your kitten as comfortable as possible during treatment. Offer extra attention and gentle play to distract from ear discomfort. Use warm compresses on the outer ear (not in the canal) if veterinarian approves. Ensure quiet resting areas away from loud noises that might hurt sensitive ears. Reward cooperation during treatment with special treats.",
      frequency: "Throughout treatment period",
      importance: "recommended",
      caution: "Avoid loud noises or rough play that might cause head shaking. Be gentle around the head and ears area."
    },
    {
      title: "Prevent future infestations",
      description: "Maintain regular ear checks as part of grooming routine. Keep ears clean and dry (moisture promotes mite growth). Use monthly parasite prevention that includes ear mite protection if recommended by your vet. Limit contact with unknown animals. Quarantine new pets and have them checked before introducing to household.",
      frequency: "Ongoing preventive care",
      importance: "recommended",
      caution: "Regular prevention is especially important for cats who go outdoors or have contact with other animals."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Ear Mite Prevalence",
      content: "Ear mites account for 50-80% of all ear disease in cats, with highest prevalence in kittens and outdoor cats. Studies show up to 25% of shelter cats may have ear mites. Kittens are particularly susceptible due to their developing immune systems and close contact with littermates and mothers. In multi-cat households, transmission rate approaches 100% without treatment."
    },
    {
      type: "research",
      title: "Life Cycle and Transmission",
      content: "Otodectes cynotis completes its entire 3-week life cycle on the host. Eggs hatch in 4 days, develop through larval and nymphal stages, reaching adulthood in 3 weeks. Mites can survive off the host for limited periods (days to weeks depending on humidity). Transmission occurs through direct contact—mites can crawl from one animal to another during play, grooming, or sleeping together."
    },
    {
      type: "article",
      title: "Modern Treatment Advances",
      content: "Newer systemic treatments have revolutionized ear mite management. Selamectin (Revolution) and moxidectin (Advantage Multi) provide month-long protection with a single application. These are often preferred over daily ear drops, especially for difficult-to-handle cats. Single-dose treatments like milbemycin have shown 90%+ efficacy. These systemic options also treat other parasites simultaneously."
    },
    {
      type: "research",
      title: "Complications and Secondary Issues",
      content: "While ear mites themselves aren't dangerous, complications can be serious. Aural hematomas occur in 5-10% of cases from violent head shaking. Secondary bacterial infections (often Staphylococcus or Pseudomonas) develop in 30% of cases. Chronic infestations can lead to ear canal thickening and permanent hearing impairment. Middle ear infections (otitis media) occur rarely but require aggressive treatment."
    },
    {
      type: "article",
      title: "Zoonotic Potential",
      content: "While Otodectes cynotis strongly prefers animal hosts, temporary human infestation is possible. Humans may develop transient dermatitis with small red bumps and itching, typically on arms or torso. This is self-limiting as mites cannot complete their life cycle on humans. Good hygiene when treating infected pets usually prevents human exposure."
    },
    {
      type: "research",
      title: "Resistance and Treatment Failures",
      content: "True resistance to ear mite medications is rare. Treatment failures usually result from: incomplete treatment courses, failure to treat all pets, misdiagnosis (bacterial/yeast infections mistaken for mites), or reinfestation from environment. Some products have variable efficacy—studies show some OTC treatments have less than 50% cure rate compared to 90%+ for prescription medications."
    }
  ]
};