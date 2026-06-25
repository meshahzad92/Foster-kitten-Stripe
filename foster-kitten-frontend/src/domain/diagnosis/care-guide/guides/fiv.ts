// src/domain/diagnosis/care-guide/guides/fiv.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const FIV_CARE_GUIDE: CareGuide = {
  id: 'fiv',
  definition: "Feline Immunodeficiency Virus (FIV) is a lentivirus that attacks the immune system of cats, similar to HIV in humans but species-specific. It progressively weakens the immune system, making cats more susceptible to secondary infections.",
  description: "FIV is often called 'feline AIDS,' but it's important to know that FIV-positive cats can live long, healthy lives with proper care. The virus is primarily spread through deep bite wounds, which is why it's more common in outdoor, unneutered male cats who fight.\n\n\
  Unlike FeLV, FIV progresses slowly. Many infected cats show no symptoms for years. The virus works by gradually destroying certain white blood cells (CD4+ T-lymphocytes), which are crucial for fighting infections. This doesn't mean your kitten is 'sick'—it means their immune system needs extra support.\n\n\
  FIV cannot be transmitted to humans or other non-feline pets. It's also not easily spread between cats through casual contact like grooming, sharing food bowls, or using the same litter box. The virus is fragile outside the body and dies quickly.\n\n\
  With proper management, FIV-positive cats often live normal lifespans. The key is preventing secondary infections through good nutrition, stress reduction, indoor living, and prompt veterinary care for any health issues. Many FIV-positive cats live into their teens without major complications.\n\n\
  Remember: an FIV diagnosis is not a death sentence. It's a manageable condition that requires some lifestyle adjustments and vigilant care, but your kitten can still enjoy a full, happy life.",
  isContagious: true,  // But only to other cats through deep bites
  isTreatable: false,  // No cure, but manageable
  requiredSupplies: [
    "High-quality, balanced cat food (preferably with immune support)",
    "Fresh water fountains or multiple water sources",
    "Indoor enrichment toys and climbing structures",
    "Stress-reducing items (pheromone diffusers, hiding spots)",
    "First aid supplies for minor wounds",
    "Thermometer for monitoring temperature",
    "Separate food/water bowls if multiple cats in household",
    "Regular flea and parasite prevention products"
  ],
  symptoms: [
    {
      description: "Enlarged lymph nodes",
      impact: "Early sign of immune system activation; may persist for months after initial infection",
      observation: "Swollen nodes felt under jaw, in front of shoulders, or behind knees; usually not painful",
      severity: "mild",
      needsVetWhen: "If nodes become very large, hard, or painful, or if accompanied by other symptoms"
    },
    {
      description: "Recurring minor infections",
      impact: "Indicates weakened immune system; can affect various body systems",
      observation: "Frequent upper respiratory infections, eye infections, skin infections, or urinary tract infections that keep coming back",
      severity: "moderate",
      needsVetWhen: "Any infection that doesn't improve within 3-5 days or worsens despite treatment"
    },
    {
      description: "Gingivitis and dental disease",
      impact: "One of the most common problems in FIV cats; can cause pain and difficulty eating",
      observation: "Red, inflamed gums, bad breath, drooling, difficulty eating, or pawing at mouth",
      severity: "moderate",
      needsVetWhen: "If cat stops eating, has visible tartar buildup, loose teeth, or bleeding gums"
    },
    {
      description: "Chronic diarrhea",
      impact: "Can lead to dehydration, weight loss, and nutrient deficiencies",
      observation: "Loose stools lasting more than a few days, possibly with mucus or blood",
      severity: "moderate",
      needsVetWhen: "If diarrhea persists more than 48 hours, contains blood, or cat becomes lethargic"
    },
    {
      description: "Poor coat condition",
      impact: "Reflects overall health status and possible nutritional deficiencies",
      observation: "Dull, dry coat, excessive shedding, dandruff, or patchy hair loss",
      severity: "mild",
      needsVetWhen: "If accompanied by skin lesions, severe hair loss, or other symptoms"
    },
    {
      description: "Weight loss",
      impact: "May indicate chronic infection, cancer, or other complications",
      observation: "Gradual loss of body weight despite normal or increased appetite; spine and ribs becoming prominent",
      severity: "moderate",
      needsVetWhen: "Any unexplained weight loss, especially if rapid or accompanied by other symptoms"
    },
    {
      description: "Fever of unknown origin",
      impact: "Sign of active infection or inflammation; requires investigation",
      observation: "Temperature over 103°F (39.4°C), lethargy, decreased appetite, warm ears",
      severity: "moderate",
      needsVetWhen: "Any fever lasting more than 24 hours or accompanied by other symptoms"
    },
    {
      description: "Behavioral changes",
      impact: "May indicate neurological involvement or general illness",
      observation: "Confusion, aggression, hiding, changes in litter box habits, or altered sleep patterns",
      severity: "moderate",
      needsVetWhen: "Sudden personality changes, seizures, or signs of pain"
    },
    {
      description: "Chronic eye problems",
      impact: "Common in FIV cats; can lead to vision problems if untreated",
      observation: "Recurring conjunctivitis, cloudiness, discharge, squinting, or redness",
      severity: "moderate",
      needsVetWhen: "Any eye problem that doesn't improve with treatment or affects vision"
    },
    {
      description: "Slow wound healing",
      impact: "Indicates compromised immune function; increases infection risk",
      observation: "Minor wounds taking weeks to heal, frequent abscesses, or wounds that won't close",
      severity: "moderate",
      needsVetWhen: "Any wound showing signs of infection or not improving within a week"
    }
  ],
  careInstructions: [
    {
      title: "Keep your cat indoors",
      description: "Indoor living is essential for FIV-positive cats. It protects them from exposure to infectious diseases their weakened immune system can't fight, prevents transmission to other cats through fighting, and eliminates risks from cars, predators, and toxins. Create an enriching indoor environment with climbing trees, window perches, interactive toys, and puzzle feeders to keep your cat mentally stimulated.",
      frequency: "Permanent lifestyle change",
      importance: "essential",
      caution: "If your cat is used to going outside, transition gradually. Consider building a secure 'catio' or using a harness for supervised outdoor time. Never allow unsupervised outdoor access."
    },
    {
      title: "Schedule regular veterinary checkups",
      description: "FIV-positive cats need veterinary exams every 6 months, even when appearing healthy. These visits should include complete physical exam, weight monitoring, dental assessment, and blood work (CBC, chemistry panel) annually or as recommended. Early detection of problems is crucial since FIV cats may not show obvious signs of illness until conditions are advanced.",
      frequency: "Every 6 months minimum; more often if health issues arise",
      importance: "essential",
      caution: "Don't wait for obvious symptoms—FIV cats often hide illness well. Keep a health diary noting any changes in appetite, behavior, or bathroom habits to discuss with your vet."
    },
    {
      title: "Maintain excellent nutrition",
      description: "Feed a high-quality, balanced commercial diet. Avoid raw food diets due to increased risk of foodborne pathogens. Consider diets with added antioxidants and omega-3 fatty acids for immune support. Always provide fresh, clean water—many FIV cats benefit from water fountains to encourage hydration. Monitor food intake closely as changes in appetite often signal health issues.",
      frequency: "Daily feeding routine with consistent monitoring",
      importance: "essential",
      caution: "Never feed raw meat, eggs, or unpasteurized dairy products. Avoid sudden diet changes which can cause digestive upset. Consult your vet before adding any supplements."
    },
    {
      title: "Practice excellent hygiene and parasite control",
      description: "Keep litter boxes scrupulously clean (scoop daily, full change weekly) to prevent bacterial growth. Use monthly flea and parasite prevention year-round, as FIV cats are more susceptible to parasite-related diseases. Regular grooming helps you spot skin problems early and reduces hairballs. Trim nails regularly to prevent injury and infection from scratching.",
      frequency: "Daily litter maintenance; monthly parasite prevention; weekly grooming",
      importance: "essential",
      caution: "Wear gloves when cleaning litter if you're immunocompromised. Don't skip parasite prevention even for indoor cats—fleas and parasites can come inside on clothing or other pets."
    },
    {
      title: "Monitor for and address secondary infections promptly",
      description: "Watch for signs of infection: sneezing, coughing, eye discharge, diarrhea, skin problems, or changes in urination. Take temperature if cat seems unwell (normal is 100-102.5°F). Don't 'wait and see' with FIV cats—seek veterinary care promptly for any health concerns. Keep a first aid kit with supplies for minor wound care.",
      frequency: "Daily observation; immediate action for any symptoms",
      importance: "essential",
      caution: "FIV cats may not show typical signs of illness until infections are advanced. When in doubt, consult your veterinarian. Never give human medications without veterinary approval."
    },
    {
      title: "Reduce stress",
      description: "Stress weakens the immune system further. Maintain consistent routines for feeding, play, and sleep. Provide multiple hiding spots and elevated perches where your cat can retreat. Use pheromone diffusers (Feliway) in multi-cat households or during changes. Minimize household disruptions and introduce any changes gradually. Ensure each cat has their own resources to prevent competition.",
      frequency: "Ongoing environmental management",
      importance: "essential",
      caution: "Major stressors like moving, new pets, or household changes should be managed carefully. Consider anti-anxiety medications for unavoidable stressful events."
    },
    {
      title: "Maintain dental health",
      description: "FIV cats are prone to severe dental disease. Brush teeth daily if possible, or use dental treats/water additives as recommended by your vet. Schedule professional dental cleanings as needed—usually annually but may be more frequent. Watch for signs of dental pain: drooling, dropping food, bad breath, or pawing at mouth. Dental disease can lead to systemic infections in immunocompromised cats.",
      frequency: "Daily dental care; professional cleanings as recommended",
      importance: "essential",
      caution: "Dental procedures require anesthesia—ensure your vet is aware of FIV status for proper protocols. Don't ignore dental problems as they can become severe quickly."
    },
    {
      title: "Manage multi-cat households carefully",
      description: "FIV is primarily spread through deep bite wounds, not casual contact. Cats who don't fight can safely live together. However, monitor interactions closely and separate during feeding to prevent competition. Provide multiple resources (litter boxes, water stations, resting areas) to reduce conflict. If serious fighting occurs, permanent separation may be necessary.",
      frequency: "Ongoing monitoring and management",
      importance: "recommended",
      caution: "Introduce new cats very slowly and carefully. Consider FIV testing for all household cats. Spay/neuter all cats to reduce aggression and territorial behavior."
    },
    {
      title: "Consider immune support supplements",
      description: "Some supplements may help support immune function, though evidence is limited. Options include: L-lysine for herpesvirus flare-ups, probiotics for digestive health, and omega-3 fatty acids for anti-inflammatory effects. Antioxidants like vitamin E and C may provide some benefit. Always consult your veterinarian before starting any supplements.",
      frequency: "As directed by your veterinarian",
      importance: "optional",
      caution: "Supplements are not a substitute for proper medical care. Some supplements can interact with medications or be harmful in excess. Only use products specifically formulated for cats."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "FIV Prevalence and Transmission",
      content: "FIV affects 2-5% of cats globally, with higher rates in free-roaming, unneutered males. The virus is primarily transmitted through deep bite wounds, with transmission risk per bite estimated at 1-5%. Casual contact (grooming, sharing bowls) poses minimal risk. Vertical transmission (mother to kitten) is rare (<5%) unlike FeLV. Most infected cats are diagnosed between 5-10 years old, reflecting the slow progression and outdoor lifestyle risks."
    },
    {
      type: "research",
      title: "Life Expectancy and Disease Progression",
      content: "Studies show FIV-positive cats can have near-normal lifespans with proper care. The infection progresses through three stages: acute (weeks), asymptomatic (years to decades), and terminal (months to years). Many cats remain in the asymptomatic stage for their entire lives. Factors affecting progression include viral strain, age at infection, concurrent diseases, and overall health management. Indoor FIV+ cats have median survival times similar to uninfected cats."
    },
    {
      type: "article",
      title: "FIV Testing and Diagnosis",
      content: "FIV diagnosis requires antibody testing (ELISA or Western blot). Kittens under 6 months may test positive due to maternal antibodies without being infected—retest after 6 months. False positives can occur with recent vaccination (though FIV vaccines are rarely used now). Confirmatory testing is recommended for all positive results. PCR testing can detect actual virus but is more expensive and not always necessary."
    },
    {
      type: "research",
      title: "Secondary Diseases in FIV Cats",
      content: "Common secondary conditions include: chronic gingivostomatitis (50% of FIV+ cats), chronic upper respiratory infections (30%), chronic diarrhea (20%), and various cancers, especially lymphoma (6x higher risk). Neurological disease affects 5% of cases. Many conditions are manageable with prompt treatment. Regular monitoring helps detect problems early when treatment is most effective."
    },
    {
      type: "article",
      title: "Myths and Misconceptions",
      content: "Common myths about FIV include: it's highly contagious (it's not—requires deep bites), infected cats should be euthanized (they can live long, quality lives), FIV cats can't live with other cats (peaceful cats coexist safely), it's the same as FeLV (different viruses with different outcomes), and humans can catch it (FIV is species-specific). Education helps reduce stigma and improves outcomes for FIV-positive cats."
    },
    {
      type: "research",
      title: "Treatment Developments",
      content: "While no cure exists, research continues on antiviral treatments. Some antiretrovirals used in human HIV treatment (like AZT) have been tried in cats with mixed results and significant side effects. Immunomodulators like interferon may help some cats. Most treatment focuses on managing secondary infections and maintaining quality of life. Experimental treatments should only be considered under specialist guidance."
    }
  ]
};