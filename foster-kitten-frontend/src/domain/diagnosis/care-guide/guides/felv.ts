// src/domain/diagnosis/care-guide/guides/felv.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const FELV_CARE_GUIDE: CareGuide = {
  id: 'felv',
  definition: "Feline Leukemia Virus (FeLV) is a retrovirus that suppresses the immune system and can cause anemia, lymphoma, and other cancers. It's one of the most significant infectious diseases affecting cats, though many infected cats can live quality lives with proper care.",
  description: "Learning that your kitten has FeLV can feel overwhelming, but it's important to know that this diagnosis isn't an immediate death sentence. While FeLV is a serious condition that requires careful management, many cats live comfortable lives for months to years after diagnosis. Understanding what FeLV means and how to provide the best care can make all the difference.\n\n\
  FeLV is different from FIV—it tends to progress more quickly and has different health implications. The virus attacks the immune system and bone marrow, leading to anemia, increased susceptibility to infections, and higher cancer risk. However, the course of disease varies dramatically between cats. Some develop problems within months, while others remain relatively healthy for years.\n\n\
  About 30% of cats exposed to FeLV will successfully fight off the infection and become immune. Another 30% become persistently infected but may remain asymptomatic for extended periods. The remaining cats develop regressive infections—they appear to clear the virus but it remains dormant and may reactivate during stress.\n\n\
  The most crucial things you can provide are: excellent nutrition to support the immune system, stress-free indoor living to prevent exposure to additional infections, regular veterinary monitoring to catch problems early, and lots of love and attention. Many FeLV-positive cats continue to play, purr, and enjoy life—your kitten can too.\n\n\
  This guide will help you navigate the challenges while maximizing your kitten's quality of life and potentially extending their healthy time. Remember, every day of good quality life is precious, and with proper care, there can be many of those days ahead.",
  isContagious: true,  // Highly contagious to other cats
  isTreatable: false,  // No cure, but manageable
  requiredSupplies: [
    "High-quality, easily digestible cat food",
    "Separate food and water bowls from other cats",
    "Comfortable, warm bedding",
    "Stress-reducing environmental enrichment",
    "Thermometer for monitoring temperature",
    "Weight scale for regular monitoring",
    "First aid supplies for minor injuries",
    "Prescribed medications and supplements",
    "Litter box for indoor-only lifestyle"
  ],
  symptoms: [
    {
      description: "Progressive weight loss",
      impact: "Early sign of disease progression; indicates immune system stress or developing cancer",
      observation: "Gradual loss of body weight despite normal or increased appetite; ribs and spine becoming prominent",
      severity: "moderate",
      needsVetWhen: "Any unexplained weight loss should be evaluated promptly to identify and address underlying causes"
    },
    {
      description: "Pale gums and weakness (anemia)",
      impact: "FeLV commonly causes severe anemia by suppressing bone marrow; can be life-threatening",
      observation: "Gums appear white or very pale pink instead of healthy pink; weakness, lethargy, rapid breathing",
      severity: "severe",
      needsVetWhen: "Immediately if gums are white or kitten is weak—severe anemia requires urgent treatment"
    },
    {
      description: "Recurring infections",
      impact: "Immunosuppression makes cats vulnerable to infections that healthy cats easily fight off",
      observation: "Frequent upper respiratory infections, skin infections, urinary tract infections, or slow-healing wounds",
      severity: "moderate",
      needsVetWhen: "Any infection should be treated promptly; recurring infections may need aggressive therapy"
    },
    {
      description: "Enlarged lymph nodes",
      impact: "May indicate lymphoma development or active viral replication",
      observation: "Swollen nodes under jaw, in front of shoulders, or behind knees; may be firm and enlarged",
      severity: "moderate",
      needsVetWhen: "New or suddenly enlarged lymph nodes should be evaluated for possible lymphoma"
    },
    {
      description: "Chronic diarrhea",
      impact: "Can lead to dehydration and malnutrition; may indicate intestinal lymphoma or opportunistic infections",
      observation: "Persistent loose or watery stools, possibly with blood or mucus; straining or urgency",
      severity: "moderate",
      needsVetWhen: "Diarrhea lasting more than 2-3 days or if blood is present requires veterinary evaluation"
    },
    {
      description: "Fever and lethargy",
      impact: "May indicate active viral replication, secondary infection, or lymphoma development",
      observation: "Temperature over 103°F (39.4°C), decreased activity, sleeping more than usual, warm ears",
      severity: "moderate",
      needsVetWhen: "Persistent fever (>24 hours) or extreme lethargy requires immediate evaluation"
    },
    {
      description: "Difficulty breathing",
      impact: "May indicate chest lymphoma (mediastinal), fluid accumulation, or severe anemia",
      observation: "Rapid or labored breathing, open-mouth breathing, sitting with neck extended",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—breathing difficulties in FeLV cats often indicate serious complications"
    },
    {
      description: "Neurological signs",
      impact: "FeLV can rarely cause brain or spinal cord problems",
      observation: "Seizures, paralysis, behavior changes, difficulty walking, loss of coordination",
      severity: "severe",
      needsVetWhen: "Any neurological symptoms require immediate veterinary evaluation"
    },
    {
      description: "Eye problems",
      impact: "May indicate systemic disease, lymphoma, or secondary infections",
      observation: "Persistent discharge, cloudiness, color changes in iris, vision problems, squinting",
      severity: "moderate",
      needsVetWhen: "Eye changes should be evaluated promptly as they may indicate internal disease"
    },
    {
      description: "Poor coat condition",
      impact: "Reflects overall health status and immune system function",
      observation: "Dull, dry coat, excessive shedding, matting, lack of grooming behavior",
      severity: "mild",
      needsVetWhen: "Significant changes in grooming or coat quality should be discussed during regular checkups"
    }
  ],
  careInstructions: [
    {
      title: "Maintain strict indoor lifestyle",
      description: "FeLV-positive cats must live indoors exclusively to protect them from infections their compromised immune systems can't fight and to prevent spreading FeLV to other cats. Create an enriching indoor environment with climbing trees, window perches, interactive toys, and puzzle feeders. Consider building a secure screened porch or 'catio' for safe outdoor experiences. The indoor environment should reduce stress while providing mental stimulation.",
      frequency: "Permanent lifestyle management",
      importance: "essential",
      caution: "Even brief outdoor exposure can lead to serious infections. Ensure all windows have secure screens and doors are kept closed."
    },
    {
      title: "Schedule frequent veterinary monitoring",
      description: "FeLV cats need comprehensive exams every 3-4 months minimum. Visits should include physical exam, weight monitoring, complete blood count (CBC) to check for anemia, chemistry panel for organ function, and discussion of any changes in behavior or appetite. Blood work helps detect problems before clinical signs appear. Establish relationship with veterinarian experienced in FeLV management.",
      frequency: "Every 3-4 months minimum, more often if health issues develop",
      importance: "essential",
      caution: "Don't wait for obvious symptoms—FeLV cats can deteriorate quickly. Early intervention significantly improves outcomes."
    },
    {
      title: "Provide optimal nutrition",
      description: "Feed high-quality, easily digestible commercial cat food with excellent protein sources. Many FeLV cats benefit from frequent small meals to maintain weight and energy. Avoid raw diets due to infection risk. Consider prescription diets if kidney or liver problems develop. Supplements like antioxidants, omega-3 fatty acids, and immune-supporting nutrients may help. Monitor weight weekly and adjust feeding as needed.",
      frequency: "Daily feeding with weekly weight monitoring",
      importance: "essential",
      caution: "Sudden diet changes can cause digestive upset. Introduce new foods gradually. Never feed raw meat or unpasteurized dairy."
    },
    {
      title: "Separate from other cats",
      description: "FeLV is highly contagious to other cats through saliva, mutual grooming, sharing food/water bowls, and bite wounds. Infected cats should live separately from FeLV-negative cats. If you have multiple cats, the FeLV-positive cat needs their own living space, litter box, food/water bowls, and toys. Test all cats in household and maintain separation until all test negative.",
      frequency: "Permanent separation from FeLV-negative cats",
      importance: "essential",
      caution: "Casual contact (sleeping together, grooming) can transmit FeLV. Complete separation is necessary unless all cats are FeLV-positive."
    },
    {
      title: "Monitor for complications vigilantly",
      description: "Watch daily for signs of anemia (pale gums, weakness), infections (fever, discharge, poor appetite), lymphoma (enlarged lymph nodes, difficulty breathing, weight loss), and general decline. Keep a health diary noting appetite, energy level, bathroom habits, and any concerning changes. Take temperature if kitten seems unwell. Early detection of problems allows for prompt intervention.",
      frequency: "Daily observation and documentation",
      importance: "essential",
      caution: "FeLV cats can go from seeming fine to critically ill quickly. Trust your instincts—if something seems off, contact your veterinarian."
    },
    {
      title: "Maintain excellent hygiene",
      description: "Keep living environment meticulously clean to prevent opportunistic infections. Scoop litter daily, wash food/water bowls regularly, provide fresh bedding, and ensure good ventilation. If other cats are in home, wash hands thoroughly after handling FeLV-positive cat. Disinfect items that can't be separated. Regular grooming helps maintain skin health and allows early detection of problems.",
      frequency: "Daily cleaning and hygiene practices",
      importance: "essential",
      caution: "Use pet-safe disinfectants. Avoid harsh chemicals that could further stress the immune system."
    },
    {
      title: "Manage stress aggressively",
      description: "Stress significantly impacts immune function in FeLV cats. Maintain consistent daily routines, provide quiet resting areas, use pheromone diffusers if helpful, and minimize household disruptions. Create predictable feeding and play schedules. Avoid introducing new pets or major environmental changes. Consider anti-anxiety medications for highly stressed cats. The goal is creating a calm, secure environment.",
      frequency: "Continuous stress management",
      importance: "essential",
      caution: "Major stressors (moving, new pets, loud construction) can trigger disease progression. Plan carefully around unavoidable stressful events."
    },
    {
      title: "Support immune function",
      description: "Work with your veterinarian on immune support strategies. Options may include: antioxidant supplements (vitamin E, C), omega-3 fatty acids for anti-inflammatory effects, probiotics for gut health, lysine for viral suppression, and feline interferon in some cases. Maintain excellent nutrition as the foundation of immune support. Some herbs and supplements may help, but always consult your vet first.",
      frequency: "Daily supplements as recommended by veterinarian",
      importance: "recommended",
      caution: "Some 'immune boosters' can actually overstimulate the immune system. Only use supplements recommended by your veterinarian."
    },
    {
      title: "Plan for quality of life decisions",
      description: "Unfortunately, FeLV often progresses to terminal illness. Establish quality of life criteria with your veterinarian: ability to eat, elimination function, mobility, pain levels, and social interaction. Use quality of life scales to make objective assessments. Discuss end-of-life options before they're needed. Consider palliative care for comfort when curative treatment is no longer possible. Remember that ensuring a peaceful, dignified end is a final act of love.",
      frequency: "Ongoing discussions and planning",
      importance: "essential",
      caution: "These conversations are difficult but essential. Having plans in place reduces stress and ensures your kitten's comfort is prioritized."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prognosis and Survival",
      content: "FeLV prognosis varies significantly. About 50% of persistently infected cats die within 2-3 years of diagnosis, but 25% live 4+ years with good care. Cats diagnosed as kittens often have shorter survival times than those infected as adults. Anemia is the most common cause of death (33%), followed by lymphoma (25%) and secondary infections (25%). However, 15% of FeLV cats die of unrelated causes, highlighting that many live relatively normal lifespans with proper management."
    },
    {
      type: "research",
      title: "Transmission and Prevention",
      content: "FeLV spreads primarily through prolonged close contact via saliva—mutual grooming, sharing food/water, bite wounds. Transmission through casual contact is possible but less common. Kittens are most susceptible; resistance increases with age. Mother-to-kitten transmission occurs through milk and grooming. The virus doesn't survive long outside the host (minutes to hours) and is easily killed by common disinfectants. Vaccination can prevent infection but isn't 100% effective."
    },
    {
      type: "article",
      title: "Disease Progression Stages",
      content: "FeLV infection follows predictable stages: initial infection (2-4 weeks) with possible fever and lymph node swelling, followed by either regression (successful immune response), persistent infection (viremia lasting >16 weeks), or latent infection (virus dormant in bone marrow). Persistently infected cats eventually develop related diseases: lymphoma (most common cancer), anemia, immunosuppression, and reproductive problems. Disease progression is unpredictable—some cats remain stable for years."
    },
    {
      type: "research",
      title: "Treatment Advances",
      content: "While no cure exists, supportive treatments continue improving. Recombinant feline interferon shows promise in early infection stages. Antiviral drugs (AZT, PMEA) may slow progression but have significant side effects. Immunomodulators like Acemannan and Propionibacterium acnes may boost immune function. Blood transfusions can manage severe anemia. Chemotherapy protocols exist for FeLV-associated lymphomas, though prognosis remains guarded. Focus remains on supportive care and quality of life."
    },
    {
      type: "article",
      title: "Coinfection Concerns",
      content: "FeLV-positive cats are vulnerable to coinfections that worsen prognosis. Common coinfections include FIV (increases cancer risk), Toxoplasma (causes neurological disease), Mycoplasma (causes severe anemia), and various bacterial infections. Routine testing for these pathogens may be warranted. Some vaccines (modified live) should be avoided in FeLV cats due to immunosuppression. Discuss vaccination protocols specifically for immunocompromised cats with your veterinarian."
    },
    {
      type: "article",
      title: "Caring for FeLV-Positive Households",
      content: "Multi-cat households face unique challenges when one cat tests positive. Options include: separating cats permanently, testing all cats and keeping only positives together, or rehoming to appropriate situations. Some rescues specialize in FeLV-positive cats. Support groups exist for caregivers of FeLV cats. The emotional toll shouldn't be underestimated—caring for a terminally ill pet requires tremendous emotional strength and support systems."
    }
  ]
};