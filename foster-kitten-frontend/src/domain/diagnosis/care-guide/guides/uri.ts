// src/domain/diagnosis/care-guide/guides/uri.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const URI_CARE_GUIDE: CareGuide = {
  id: 'uri',
  definition: "Upper Respiratory Infection (URI) is a clinical syndrome affecting the nose, throat, and sinuses. In kittens, it's typically caused by viral agents (80%) such as feline herpesvirus (FHV-1) or calicivirus (FCV), though bacterial infections can occur primarily or secondarily.",
  description: "If your kitten is sneezing, has runny eyes, or seems congested, you're dealing with what we call URI—essentially the feline version of a cold. While 'URI' isn't a specific diagnosis, it's an incredibly useful term that describes a collection of respiratory symptoms commonly seen in kittens, especially those from shelters or multi-cat environments.\n\n\
  Think of URI as an umbrella term. Just like a human cold can be caused by many different viruses, feline URI can result from various pathogens. The most common culprits are feline herpesvirus (causes about 50% of cases) and feline calicivirus (about 40%), but bacteria like Chlamydia and Bordetella, or even fungi, can be involved. Often, multiple agents work together to create the symptoms you're seeing.\n\n\
  The good news is that most URI cases in otherwise healthy kittens are self-limiting—meaning they'll get better on their own with supportive care, much like a human cold. However, kittens are more vulnerable than adult cats due to their developing immune systems, and what starts as a simple cold can progress to pneumonia or other serious complications without proper care.\n\n\
  This guide will help you provide the best supportive care regardless of the specific cause, recognize when veterinary intervention is needed, and understand how to prevent spread in multi-cat households. Remember, while we treat the syndrome, your veterinarian may recommend specific tests or treatments based on your kitten's particular presentation.\n\n\
  Every sniffle doesn't require antibiotics, but every kitten with URI does need attentive care, good nutrition, and monitoring for complications. With proper support, most kittens recover fully within 1-3 weeks.",
  isContagious: true,  // Most URI causes are highly contagious between cats
  isTreatable: true,   // Symptoms are manageable, though viral causes aren't curable
  requiredSupplies: [
    "Humidifier or vaporizer for the kitten's room",
    "Saline nasal drops (pediatric, preservative-free)",
    "Soft tissues or cotton balls for cleaning discharge",
    "Thermometer for monitoring temperature",
    "Syringe or dropper for encouraging water intake",
    "High-calorie recovery food or kitten milk replacer",
    "Heating pad or warm bedding",
    "Prescribed medications (antibiotics, antivirals, eye ointments)",
    "Isolation supplies if multiple cats in home"
  ],
  symptoms: [
    {
      description: "Sneezing",
      impact: "Spreads infectious agents; indicates upper respiratory irritation",
      observation: "Frequent sneezing, sometimes in rapid succession; may see spray of discharge",
      severity: "mild",
      needsVetWhen: "If sneezing is accompanied by blood, or if it persists beyond 7-10 days"
    },
    {
      description: "Nasal discharge",
      impact: "Can progress from clear to colored; may obstruct breathing and affect appetite",
      observation: "Clear discharge initially, may become yellow/green if secondary infection; can crust around nostrils",
      severity: "moderate",
      needsVetWhen: "If discharge is bloody, extremely thick, or if kitten can't breathe through nose"
    },
    {
      description: "Eye discharge (conjunctivitis)",
      impact: "Common with herpesvirus; can lead to corneal damage if severe",
      observation: "Watery eyes progressing to thick discharge; eyes may be squinted or stuck shut",
      severity: "moderate",
      needsVetWhen: "If eyes are swollen shut, if cornea appears cloudy, or if discharge is copious"
    },
    {
      description: "Congestion and noisy breathing",
      impact: "Affects ability to smell food, leading to decreased appetite; can progress to lower respiratory infection",
      observation: "Audible congestion, mouth breathing, snoring sounds when awake",
      severity: "moderate",
      needsVetWhen: "If kitten is persistently mouth breathing or showing increased respiratory effort"
    },
    {
      description: "Decreased appetite",
      impact: "Can quickly lead to dehydration and hepatic lipidosis in young kittens",
      observation: "Reluctance to eat, especially dry food; may attempt to eat but stop quickly",
      severity: "moderate",
      needsVetWhen: "If kitten hasn't eaten for 24 hours or is losing weight"
    },
    {
      description: "Fever",
      impact: "Indicates active infection; can cause lethargy and further decrease appetite",
      observation: "Temperature over 103°F (39.4°C); warm ears, lethargy",
      severity: "moderate",
      needsVetWhen: "If fever persists over 24 hours or exceeds 104°F (40°C)"
    },
    {
      description: "Oral ulcers",
      impact: "Characteristic of calicivirus; causes pain and difficulty eating",
      observation: "Red sores on tongue, gums, or hard palate; drooling, pawing at mouth",
      severity: "moderate",
      needsVetWhen: "If ulcers prevent eating or if kitten is drooling excessively"
    },
    {
      description: "Coughing",
      impact: "May indicate lower respiratory involvement or secondary bacterial infection",
      observation: "Dry or productive cough, gagging, retching",
      severity: "severe",
      needsVetWhen: "Any persistent cough warrants veterinary evaluation to rule out pneumonia"
    },
    {
      description: "Lethargy and weakness",
      impact: "Can indicate systemic infection, dehydration, or progression to pneumonia",
      observation: "Kitten sleeps constantly, slow to respond, weak when moving",
      severity: "severe",
      needsVetWhen: "If kitten is difficult to rouse or too weak to stand"
    },
    {
      description: "Difficulty breathing",
      impact: "Medical emergency indicating lower respiratory involvement or severe upper airway obstruction",
      observation: "Open-mouth breathing at rest, abdominal effort when breathing, blue-tinged gums",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—this is a life-threatening emergency"
    }
  ],
  careInstructions: [
    {
      title: "Maintain optimal humidity and warmth",
      description: "Create a warm, humid environment to ease breathing and prevent discharge from hardening. Use a humidifier in the kitten's room, aiming for 50-60% humidity. Alternatively, bring kitten into bathroom during hot showers (not in the shower) for steam therapy 2-3 times daily for 10-15 minutes. Keep room temperature at 75-80°F. Provide warm bedding and ensure kitten stays dry after steam sessions. The moisture helps loosen secretions and makes breathing easier.",
      frequency: "Continuous humidity; steam therapy 2-3 times daily",
      importance: "essential",
      caution: "Don't over-humidify (can promote bacterial growth). Ensure good ventilation. Never leave kitten unattended in bathroom."
    },
    {
      title: "Clear nasal and eye discharge regularly",
      description: "Gently clean discharge to prevent airway obstruction and secondary infections. For nose: use saline drops (1-2 drops per nostril) to loosen crusts, wait 30 seconds, then gently wipe with soft tissue. For eyes: use separate cotton ball soaked in warm water for each eye, wipe from inner to outer corner. Remove all crusty material carefully. This helps kitten breathe and see better, improving appetite and comfort.",
      frequency: "3-4 times daily or as needed when discharge accumulates",
      importance: "essential",
      caution: "Be very gentle—nasal passages and eyes are inflamed and tender. Never insert anything into nostrils. If discharge is stuck, soften with saline first."
    },
    {
      title: "Encourage eating and hydration",
      description: "URI kittens often stop eating because they can't smell food. Offer strongly scented, warmed wet food (warming releases aroma). Try different textures and flavors—baby food (meat only, no onion/garlic), tuna juice, kitten milk replacer. Hand-feed if necessary. Ensure water intake—offer from syringe if needed (slowly, let kitten swallow). Consider appetite stimulants from vet if not eating. Dehydration and malnutrition can quickly become life-threatening in kittens.",
      frequency: "Offer food every 3-4 hours; monitor water intake continuously",
      importance: "essential",
      caution: "Never force-feed as this can cause aspiration. If kitten refuses all food for 24 hours, veterinary intervention is critical."
    },
    {
      title: "Isolate from other cats",
      description: "URI is highly contagious between cats. Isolate sick kitten in separate room with own litter box, food/water bowls, and toys. Wash hands thoroughly after handling. Change clothes if possible before handling other cats. Disinfect items with dilute bleach solution (1:32 ratio). Continue isolation until kitten has been symptom-free for 3-5 days. This prevents spread and allows sick kitten to rest without competition for resources.",
      frequency: "Continuous until fully recovered",
      importance: "essential",
      caution: "Some viruses (especially herpesvirus) can be shed intermittently for life. Good hygiene practices should continue even after recovery."
    },
    {
      title: "Administer prescribed medications",
      description: "Follow veterinary instructions exactly. Common prescriptions include: antibiotics for secondary bacterial infections (complete full course even if kitten improves), antiviral medications (famciclovir for herpesvirus), eye medications (apply after cleaning eyes), L-lysine supplement (may help with herpesvirus). Give medications at consistent times. Use pill pockets or mix with food if acceptable. Monitor for side effects and report to vet.",
      frequency: "As prescribed by veterinarian",
      importance: "essential",
      caution: "Never use human cold medications—many are toxic to cats. Don't stop antibiotics early as this promotes resistance."
    },
    {
      title: "Monitor vital signs and symptoms",
      description: "Track temperature daily (normal is 100-102.5°F). Count respiratory rate at rest (normal is 20-30 breaths/minute). Note changes in discharge color/amount. Document appetite and water intake. Watch for signs of worsening: labored breathing, persistent fever, extreme lethargy, blue gums. Keep a daily log to share with veterinarian. Early detection of complications saves lives.",
      frequency: "Temperature daily; other observations 2-3 times daily",
      importance: "essential",
      caution: "Kittens can deteriorate quickly. If you notice rapid breathing, extreme lethargy, or any breathing difficulty, seek emergency care."
    },
    {
      title: "Provide nutritional support",
      description: "URI kittens need extra calories to fight infection. Offer high-calorie recovery diets or kitten food mixed with kitten milk replacer. Try syringe feeding liquid diets if kitten won't eat solid food. Add nutritional gel supplements. Vitamin C and lysine may support immune function. B-vitamins can stimulate appetite. Work with your vet on the best nutritional plan. Good nutrition significantly impacts recovery time.",
      frequency: "Small frequent meals every 3-4 hours",
      importance: "essential",
      caution: "Introduce new foods gradually to avoid diarrhea. Some supplements can interact with medications—check with vet first."
    },
    {
      title: "Minimize stress",
      description: "Stress suppresses immune function and can worsen URI. Keep environment quiet and calm. Maintain consistent routines. Limit handling to necessary care. Provide hiding spots where kitten can rest undisturbed. Use pheromone diffusers if available. Avoid changes in environment during recovery. Play soothing music. The goal is creating a healing environment where kitten's energy goes to recovery, not stress response.",
      frequency: "Continuous throughout recovery",
      importance: "recommended",
      caution: "While minimizing handling, don't neglect necessary care or monitoring. Find the balance between rest and required interventions."
    },
    {
      title: "Prevent future episodes",
      description: "Many URI cases involve viruses that remain dormant and can reactivate during stress. After recovery: maintain good nutrition, minimize stress, keep vaccinations current (though vaccines don't prevent all URI causes), maintain good air quality and ventilation, quarantine new cats before introduction. Consider daily lysine for cats with recurrent herpesvirus. Boost immune system with quality diet and supplements as recommended by vet.",
      frequency: "Ongoing preventive care",
      importance: "recommended",
      caution: "Even vaccinated cats can get URI, though usually milder. No vaccine is 100% protective against all URI pathogens."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "URI Prevalence and Outcomes",
      content: "URI affects up to 30% of shelter cats and is the leading cause of euthanasia in shelters due to resource constraints. In foster/home settings with proper care, mortality is less than 5% in otherwise healthy kittens. Feline herpesvirus causes 40-50% of cases, calicivirus 10-40%, Chlamydia felis 5-10%, with many cases involving multiple pathogens. Recovery typically takes 7-21 days, though viral shedding may continue longer. Kittens under 8 weeks and those with concurrent disease have highest risk of complications."
    },
    {
      type: "research",
      title: "Viral Persistence and Recurrence",
      content: "Feline herpesvirus establishes lifelong latency in nerve tissue, with 80% of infected cats becoming carriers. Stress, illness, or corticosteroids can trigger reactivation. Calicivirus can be shed for weeks to months post-infection, with some cats becoming chronic carriers. This explains why URI can recur in previously affected cats and why stress management is crucial. Environmental persistence varies: herpesvirus survives <24 hours outside host, while calicivirus can persist for up to 28 days on surfaces."
    },
    {
      type: "article",
      title: "Secondary Complications",
      content: "While most URI cases resolve with supportive care, complications can include: bacterial pneumonia (especially in kittens <8 weeks), chronic rhinosinusitis, corneal ulceration or symblepharon from herpesvirus, chronic stomatitis from calicivirus, and rarely, virulent systemic calicivirus infection. Early recognition and treatment of complications significantly improves outcomes. Kittens with persistent symptoms beyond 2 weeks should be evaluated for complications or underlying immunosuppression."
    },
    {
      type: "research",
      title: "Treatment Advances",
      content: "Recent advances in URI management include: famciclovir showing efficacy against feline herpesvirus with fewer side effects than traditional antivirals, nebulization therapy for severe congestion, feline interferon omega showing promise in reducing severity and duration, and probiotics potentially reducing secondary infections. Antibiotic resistance is increasing, emphasizing importance of culture-based therapy for bacterial infections and avoiding unnecessary antibiotic use in viral cases."
    },
    {
      type: "article",
      title: "Environmental Management",
      content: "Proper environmental management significantly reduces URI spread and severity. Key factors include: maintaining humidity at 50-60% (reduces viral survival and eases breathing), ensuring 10-20 air exchanges per hour in cat areas, reducing overcrowding (stress increases susceptibility and shedding), proper sanitation with effective disinfectants (1:32 bleach solution or accelerated hydrogen peroxide), and maintaining temperature at 70-75°F. In multi-cat environments, stress reduction through environmental enrichment is as important as medical management."
    },
    {
      type: "article",
      title: "When Syndrome Becomes Specific Diagnosis",
      content: "While URI starts as a syndrome, specific diagnosis may be warranted for: severe or prolonged cases, outbreaks in catteries/shelters, cases not responding to standard treatment, or when targeting specific therapy. Diagnostic options include PCR panels for common pathogens, bacterial culture and sensitivity, and radiographs for lower respiratory involvement. However, for most cases in home settings, empirical treatment based on clinical signs is appropriate and cost-effective. The key is recognizing when basic supportive care isn't enough."
    }
  ]
};