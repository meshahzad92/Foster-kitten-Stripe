// src/domain/diagnosis/care-guide/guides/panleukopenia.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const PANLEUKOPENIA_CARE_GUIDE: CareGuide = {
  id: 'panleukopenia',
  definition: "Feline Panleukopenia (also called feline distemper) is a highly contagious, potentially fatal disease caused by the feline panleukopenia virus (FPV, also called feline parvovirus).",
  description: `Feline panleukopenia is a very serious and fast-acting virus that can be life-threatening for kittens. It attacks parts of the body where cells grow quickly—like the intestines, bone marrow, and even unborn kittens. It also causes a big drop in white blood cells, which weakens the immune system and makes it hard for the kitten to fight off illness.\n\nThis virus is especially dangerous for young kittens, and without supportive care, many don’t survive. But there is hope: with intensive care, warmth, hydration, and close monitoring, some kittens do pull through. There’s no medicine that directly kills the virus, but if a kitten can make it through the first five days, their chances of recovering improve a lot.\n\nIf you suspect panleukopenia, reach out to a vet immediately. Early action can make all the difference.`,
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Clean cloths for wiping discharge",
    "Electrolyte solutions",
    "Easily digestible food",
    "Separate food and water bowls for infected cats",
    "Disinfectant solution (bleach dilution 1:32)",
    "Isolation area for sick cats",
    "Disposable gloves",
    "Thermometer"
  ],
  symptoms: [
    {
      description: "High fever",
      impact: "Indicates the body is fighting infection; causes lethargy and decreased appetite",
      observation: "Cat feels warm to touch, especially ears and paw pads; may seek cool surfaces; decreased activity",
      severity: "moderate",
      needsVetWhen: "Any fever in kittens under 8 weeks, or fever persisting more than 24 hours in older cats"
    },
    {
      description: "Severe diarrhea",
      impact: "Leads to dehydration, electrolyte imbalances, and weakness",
      observation: "Watery, sometimes bloody stool; frequent, urgent attempts to defecate; soiling around tail area",
      severity: "severe",
      needsVetWhen: "Diarrhea persists more than 24 hours, contains blood, or is accompanied by vomiting or lethargy"
    },
    {
      description: "Vomiting",
      impact: "Contributes to dehydration and prevents adequate nutrition",
      observation: "Retching and expulsion of stomach contents; may appear forceful; may be frequent",
      severity: "severe",
      needsVetWhen: "Vomiting more than twice in 24 hours, or if accompanied by other symptoms like lethargy"
    },
    {
      description: "Loss of appetite",
      impact: "Can lead to rapid weight loss, weakness, and slowed recovery",
      observation: "Refuses food completely or shows interest but does not eat; may sit by water bowl without drinking",
      severity: "severe",
      needsVetWhen: "Any kitten under 12 weeks refuses food for more than 12 hours, or older cats for more than 24 hours"
    },
    {
      description: "Dehydration",
      impact: "Can quickly become life-threatening, especially in kittens",
      observation: "Skin tenting (when pinched, skin returns slowly to normal position); dry gums; sunken eyes",
      severity: "emergency",
      needsVetWhen: "Immediately if dehydration is suspected, especially in kittens under 12 weeks"
    },
    {
      description: "Lethargy and weakness",
      impact: "Indicates severe illness and possible progression to shock",
      observation: "Extremely inactive; unresponsive or minimally responsive; inability to stand",
      severity: "emergency",
      needsVetWhen: "Immediate veterinary care is needed if cat is minimally responsive or unable to stand"
    },
    {
      description: "Nasal discharge",
      impact: "May indicate secondary respiratory infection developing due to compromised immune system",
      observation: "Clear to colored discharge from nose; sneezing; congestion",
      severity: "moderate",
      needsVetWhen: "If discharge becomes thick, yellow/green, or breathing appears labored"
    },
    {
      description: "Neurological signs in kittens",
      impact: "Indicates cerebellar damage from in-utero or neonatal infection, usually permanent",
      observation: "Uncoordinated walking with exaggerated 'goose-stepping' gait; head tremors; falling over",
      severity: "severe",
      needsVetWhen: "Immediate assessment needed for any neurological signs"
    }
  ],
  careInstructions: [
    {
      title: "Strict isolation",
      description: "Keep infected cats completely separated from other cats. Use dedicated food bowls, litter boxes, and bedding. Wear disposable gloves and change clothes after handling sick cats to prevent spreading the virus.",
      frequency: "Continuous until fully recovered and no longer shedding virus (typically 4-6 weeks after recovery)",
      importance: "essential",
      caution: "The virus can survive in the environment for up to a year. Maintain strict hygiene protocols even after the cat appears to have recovered."
    },
    {
      title: "Provide fluid therapy",
      description: "Dehydration is a major concern. Provide subcutaneous fluids if prescribed by your veterinarian. For mild cases, ensure fresh water is always available and encourage drinking by offering water through a syringe (place at corner of mouth, never force).",
      frequency: "As directed by veterinarian; typically multiple times daily",
      importance: "essential",
      caution: "Never force fluids into a cat's mouth as this can cause aspiration. If the cat cannot maintain hydration, immediate veterinary care with IV fluids is necessary."
    },
    {
      title: "Administer medications as prescribed",
      description: "Follow your veterinarian's instructions exactly for antibiotics (to prevent secondary infections), anti-nausea medications, and other prescribed treatments. Complete the full course of antibiotics even if symptoms improve.",
      frequency: "As prescribed by your veterinarian",
      importance: "essential",
      caution: "Never use medications prescribed for other animals or people. Some human medications are toxic to cats."
    },
    {
      title: "Monitor temperature",
      description: "Check rectal temperature regularly in sick cats. Normal temperature is 100.5-102.5°F (38-39.2°C). Report significant changes to your veterinarian.",
      frequency: "2-3 times daily during acute illness",
      importance: "essential",
      caution: "High fever (above 104°F/40°C) or hypothermia (below 99°F/37.2°C) requires immediate veterinary attention."
    },
    {
      title: "Support nutrition",
      description: "Offer small, frequent meals of highly digestible, aromatic foods. Warming food slightly can increase appetite. In severe cases, syringe feeding of recovery formula might be necessary if approved by your veterinarian.",
      frequency: "Small amounts every 2-4 hours while cat is awake",
      importance: "essential",
      caution: "Never force-feed a cat that is actively vomiting. Always follow your veterinarian's advice about when to begin feeding a sick cat."
    },
    {
      title: "Clean up bodily fluids promptly",
      description: "Clean and disinfect any areas soiled with vomit, diarrhea, or other bodily fluids immediately. Use a 1:32 dilution of household bleach (1/2 cup bleach in 1 gallon of water) applied for at least 10 minutes to kill the virus.",
      frequency: "Immediately after any accident occurs",
      importance: "essential",
      caution: "The virus is extremely hardy and can survive for up to a year in the environment. Thorough disinfection is critical to prevent spread to other cats."
    },
    {
      title: "Provide supportive warmth",
      description: "Maintain a warm environment for sick cats, especially kittens. Use a heating pad designed for pets set on low and wrapped in a towel, ensuring the cat can move away from the heat source if desired.",
      frequency: "Continuous, checking frequently",
      importance: "recommended",
      caution: "Always wrap heating devices in towels and never apply direct heat to prevent burns. Check frequently to ensure it's not too hot."
    },
    {
      title: "Monitor for secondary infections",
      description: "Watch for signs of secondary bacterial infections due to the compromised immune system. These might include respiratory symptoms, worsening diarrhea, or developing skin issues.",
      frequency: "Daily during recovery",
      importance: "recommended",
      caution: "Any new symptoms during recovery should be reported to your veterinarian, as they may indicate a secondary infection requiring additional treatment."
    },
    {
      title: "Vitamin supplementation",
      description: "B-vitamin supplements may be recommended by your veterinarian, particularly to prevent thiamine deficiency which can occasionally develop in cats with panleukopenia.",
      frequency: "As directed by veterinarian",
      importance: "recommended"
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Mortality Rates",
      content: "Without treatment, mortality rates from feline panleukopenia can reach 90%, especially in kittens under 8 weeks of age. With intensive supportive care, survival rates improve significantly, particularly if the cat survives the first 5 days of clinical illness."
    },
    {
      type: "research",
      title: "Virus Persistence",
      content: "The feline panleukopenia virus is extremely stable in the environment and can survive for up to a year in suitable conditions. It is resistant to many common disinfectants but can be killed by products containing formaldehyde, sodium hypochlorite (bleach), or peracetic acid."
    },
    {
      type: "history",
      title: "Cerebellar Hypoplasia",
      content: "Kittens infected before birth or in the first few weeks of life may develop cerebellar hypoplasia, causing permanent neurological symptoms like unusual gait or tremors. Despite these symptoms, affected cats can adapt well and lead happy lives."
    },
    {
      type: "article",
      title: "Maternal Antibody Protection",
      content: "Kittens from vaccinated queens receive temporary immunity through antibodies in the mother's milk. This protection typically lasts 8-12 weeks but can vary widely between kittens even in the same litter, which is why a series of vaccinations is important."
    },
    {
      type: "research",
      title: "Vaccination Efficacy",
      content: "Vaccines against feline panleukopenia are highly effective and provide long-lasting, possibly lifelong, immunity in most cats. Current vaccines also appear to provide cross-protection against variants of canine parvovirus that can infect cats."
    }
  ]
};