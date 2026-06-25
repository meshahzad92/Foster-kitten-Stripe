// src/domain/diagnosis/care-guide/guides/flea-bite-anemia.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const FLEA_BITE_ANEMIA_CARE_GUIDE: CareGuide = {
  id: 'flea-bite-anemia',
  definition: "Flea Bite Anemia is a potentially life-threatening condition caused by severe blood loss from heavy flea infestation. Young kittens are especially vulnerable due to their small blood volume—even a moderate number of fleas can cause dangerous anemia.",
  description: "If your kitten has been diagnosed with flea bite anemia, you're dealing with a medical emergency that requires immediate and aggressive action. Unlike flea dermatosis which primarily affects the skin, flea bite anemia is a systemic condition where the kitten has lost so much blood to feeding fleas that their body can't deliver enough oxygen to vital organs.\n\n\
  To understand the severity: a single female flea can consume up to 15 times her body weight in blood daily. On a tiny kitten weighing just 1-2 pounds, even 10-20 fleas can remove a critical amount of blood within days. Young kittens (under 8 weeks) are particularly vulnerable because they have limited blood volume and their bone marrow can't produce new red blood cells fast enough to compensate.\n\n\
  The good news is that flea bite anemia is entirely treatable if caught in time. The treatment has two critical components: eliminating the fleas immediately to stop further blood loss, and supporting the kitten while their body recovers and rebuilds its blood supply. Some severely anemic kittens may need blood transfusions, but many recover well with supportive care once the fleas are gone.\n\n\
  Recovery typically takes 2-4 weeks as the bone marrow produces new red blood cells. During this time, your kitten will need intensive supportive care, nutritional support, and careful monitoring. The prognosis is excellent for kittens who receive prompt treatment, with most making a complete recovery.\n\n\
  This guide will help you understand both the immediate emergency care needed and the longer-term recovery process. Remember, every hour counts when dealing with severe anemia—the faster you eliminate fleas and begin supportive care, the better your kitten's chances.",
  isContagious: false,  // The anemia itself isn't contagious, though fleas can spread
  isTreatable: true,
  requiredSupplies: [
    "Veterinary-prescribed flea control (immediate-kill formulation)",
    "Heating pad or incubator for temperature support",
    "High-calorie recovery diet or kitten milk replacer",
    "Iron supplement as prescribed by veterinarian",
    "B-vitamin complex supplement",
    "Syringe for assisted feeding if needed",
    "Digital scale for daily weight monitoring",
    "Thermometer for temperature monitoring",
    "Emergency vet contact information",
    "Flea comb for removing dead fleas"
  ],
  symptoms: [
    {
      description: "Pale or white gums",
      impact: "Indicates severe reduction in red blood cells; life-threatening if extreme",
      observation: "Gums appear white, gray, or very pale pink instead of healthy pink; may also see pale tongue and inner eyelids",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—white gums indicate critical anemia requiring emergency treatment"
    },
    {
      description: "Extreme weakness and lethargy",
      impact: "Body lacks oxygen for normal function; kitten may be too weak to nurse or move",
      observation: "Kitten lies flat, unable or unwilling to stand; may not respond to stimulation; limp when picked up",
      severity: "severe",
      needsVetWhen: "Emergency if kitten cannot stand or is minimally responsive"
    },
    {
      description: "Rapid or labored breathing",
      impact: "Body attempting to compensate for low oxygen levels by breathing faster",
      observation: "Breathing rate over 40 breaths/minute at rest; may see abdominal effort or open-mouth breathing",
      severity: "severe",
      needsVetWhen: "Urgent evaluation needed—indicates body is struggling to get enough oxygen"
    },
    {
      description: "Rapid heart rate",
      impact: "Heart working harder to circulate limited red blood cells; can lead to heart failure if severe",
      observation: "Heart rate over 200 beats/minute; may feel heart pounding when holding kitten",
      severity: "severe",
      needsVetWhen: "If heart rate is very rapid or irregular, immediate veterinary care needed"
    },
    {
      description: "Cold body temperature",
      impact: "Poor circulation and metabolism due to anemia; hypothermia worsens prognosis",
      observation: "Body feels cold to touch; temperature below 99°F (37.2°C); kitten seeks heat constantly",
      severity: "severe",
      needsVetWhen: "If temperature below 98°F (36.7°C) or kitten cannot maintain warmth"
    },
    {
      description: "Poor appetite or inability to nurse",
      impact: "Weakness prevents normal feeding; leads to hypoglycemia and further decline",
      observation: "Kitten shows no interest in food or starts nursing but quickly stops; weight loss",
      severity: "severe",
      needsVetWhen: "If kitten hasn't eaten in 12+ hours or is losing weight rapidly"
    },
    {
      description: "Visible fleas or flea dirt",
      impact: "Ongoing blood loss worsening anemia; each flea removes more critical blood volume",
      observation: "Live fleas visible in fur; black specks (flea dirt) that turn red-brown when wet",
      severity: "moderate",
      needsVetWhen: "Immediate flea treatment needed regardless of severity to stop blood loss"
    },
    {
      description: "Developmental delays",
      impact: "Chronic anemia affects growth and development; may have lasting effects",
      observation: "Smaller than littermates; delayed milestones; poor weight gain despite eating",
      severity: "moderate",
      needsVetWhen: "During recovery period if not showing expected improvement"
    },
    {
      description: "Yellow tinge to gums or eyes (jaundice)",
      impact: "May indicate red blood cell breakdown overwhelming liver; complicates recovery",
      observation: "Yellow coloration in gums, whites of eyes, or inside ears",
      severity: "severe",
      needsVetWhen: "Immediately—indicates additional complications requiring specific treatment"
    },
    {
      description: "Collapse or seizures",
      impact: "Critical oxygen deprivation to brain and vital organs; life-threatening emergency",
      observation: "Kitten collapses, has seizures, or becomes unconscious",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—this is a critical emergency requiring immediate intervention"
    }
  ],
  careInstructions: [
    {
      title: "Eliminate fleas immediately",
      description: "This is THE most critical step—every hour of continued flea feeding worsens anemia. Apply fast-acting flea control prescribed by your vet (products like nitenpyram/Capstar kill fleas within 30 minutes). For severe infestations, combine with gentle dawn dish soap bath to remove fleas manually. Use flea comb to remove dead/dying fleas. Treat environment to prevent reinfestation. ALL pets in household must be treated simultaneously.",
      frequency: "Immediate application, then as directed for follow-up treatments",
      importance: "essential",
      caution: "Use only kitten-safe products at appropriate doses. Some flea products can be toxic to anemic kittens. Never use dog products on cats."
    },
    {
      title: "Provide warmth and supportive care",
      description: "Anemic kittens cannot regulate body temperature. Provide consistent warmth using heating pad on low, incubator, or warm water bottles wrapped in towels. Maintain ambient temperature at 80-85°F for neonates, 75-80°F for older kittens. Monitor temperature every 2-4 hours. Hypothermia significantly worsens prognosis. Create nest-like bedding where kitten can burrow for security and warmth.",
      frequency: "Continuous temperature support until stable",
      importance: "essential",
      caution: "Prevent burns from direct heat contact. Ensure kitten can move away from heat source if too warm. Monitor for overheating."
    },
    {
      title: "Support nutrition and hydration",
      description: "Anemic kittens often too weak to eat normally. Offer small, frequent meals of high-calorie food warmed to body temperature. Try: kitten milk replacer, high-calorie recovery diets, meat baby food (no onion/garlic). Syringe feed if necessary (slowly, let kitten swallow). Add iron-rich foods as tolerated. Ensure adequate hydration—may need subcutaneous fluids from vet. Good nutrition crucial for red blood cell production.",
      frequency: "Every 2-3 hours for young/weak kittens; every 4-6 hours as they improve",
      importance: "essential",
      caution: "Never force feed—risk of aspiration. If kitten won't eat after 12-24 hours, return to vet for feeding tube consideration."
    },
    {
      title: "Administer prescribed supplements",
      description: "Your vet will likely prescribe: iron supplements to rebuild red blood cells (liquid or injectable forms), B-vitamins (especially B12 and folate) for blood cell production, possibly other supplements like copper or vitamin E. Follow dosing carefully—too much iron can be toxic. Give with food if possible to reduce stomach upset. Continue full course even after kitten seems better.",
      frequency: "As prescribed by veterinarian, typically daily",
      importance: "essential",
      caution: "Iron can cause dark stools—this is normal. However, black tarry stools or diarrhea should be reported to vet."
    },
    {
      title: "Monitor recovery closely",
      description: "Check gum color daily—should gradually pink up over 7-14 days. Monitor energy levels, appetite, and weight daily. Take temperature twice daily if unstable. Count respiratory rate at rest. Watch for signs of improvement: increased activity, better appetite, pinker gums. Also watch for complications: continued weakness, yellow gums, breathing problems. Keep detailed records to share with vet.",
      frequency: "Multiple times daily during acute phase, daily during recovery",
      importance: "essential",
      caution: "Recovery isn't always linear—some days may be worse. However, overall trend should be improvement. Any significant setback needs veterinary attention."
    },
    {
      title: "Manage activity and stress",
      description: "During recovery, kitten needs rest to rebuild blood supply. Limit activity—no rough play or jumping. Provide quiet, comfortable space away from other pets initially. As kitten improves, gradually increase activity. Stress can slow recovery, so maintain calm environment. Gentle interaction is good, but let kitten set the pace. Full energy typically returns 2-4 weeks after treatment begins.",
      frequency: "Continuous during 2-4 week recovery period",
      importance: "recommended",
      caution: "Don't completely isolate—gentle social interaction aids recovery. Balance rest with age-appropriate stimulation as kitten improves."
    },
    {
      title: "Follow up with veterinary care",
      description: "Schedule recheck within 3-7 days to assess response to treatment. Vet will check PCV/hematocrit to monitor red blood cell levels. May need repeat blood work at 2 and 4 weeks. Some kittens need blood transfusion if not responding to supportive care. Discuss spay/neuter timing—usually delayed until fully recovered. Address any underlying issues that made kitten vulnerable to fleas.",
      frequency: "Initial recheck at 3-7 days, then as recommended",
      importance: "essential",
      caution: "Don't skip follow-ups even if kitten seems better. Blood values need to be confirmed normal before considering kitten fully recovered."
    },
    {
      title: "Prevent future flea infestations",
      description: "Once recovered, maintain strict flea prevention year-round. Even a small reinfestation can cause anemia to recur in previously affected kittens. Use monthly preventives appropriate for kitten's age. Treat all pets in household. Maintain environmental control: regular vacuuming, washing bedding, treating yard if applicable. Consider growth monitoring as some kittens have lasting effects from severe anemia.",
      frequency: "Monthly prevention for life",
      importance: "essential",
      caution: "Kittens who've had flea anemia may be more susceptible to recurrence. Never become complacent about flea prevention."
    },
    {
      title: "Address environmental factors",
      description: "Severe flea infestations suggest environmental problems. Thoroughly clean living space: vacuum all surfaces daily for 2 weeks, wash all bedding in hot water, use premise sprays in severe cases. If kitten came from outdoors, check for other parasites (worms often concurrent). Address any overcrowding or sanitation issues. Educate all household members about flea prevention importance.",
      frequency: "Intensive cleaning for 2 weeks, then regular maintenance",
      importance: "essential",
      caution: "Environmental flea stages can persist for months. One missed area can lead to reinfestation. Be thorough and persistent."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Severity and Outcomes",
      content: "Flea bite anemia primarily affects kittens under 12 weeks, with highest mortality in those under 6 weeks. A kitten can lose up to 10% of blood volume daily to heavy flea infestation. Normal kitten hematocrit is 24-45%; levels below 15% are life-threatening, below 10% often fatal without transfusion. With prompt treatment, 90% of kittens with moderate anemia (15-20% hematocrit) recover fully. Recovery time correlates with severity: mild cases recover in 1-2 weeks, severe cases may take 4-6 weeks."
    },
    {
      type: "research",
      title: "Pathophysiology of Flea Anemia",
      content: "Adult fleas consume 15 times their body weight in blood daily. In heavy infestations (>100 fleas), kittens can lose 10% of blood volume per day. Young kittens' bone marrow cannot compensate for this loss rate. Additionally, flea saliva contains anticoagulants that prevent clotting, potentially causing continued bleeding at bite sites. Chronic blood loss leads to iron deficiency, further impairing red blood cell production. Some kittens develop regenerative anemia (bone marrow responding) while others show non-regenerative patterns."
    },
    {
      type: "article",
      title: "Transfusion Considerations",
      content: "Blood transfusion is lifesaving for kittens with hematocrit below 12-15%. Kitten blood typing is crucial—unlike dogs, cats have significant blood type incompatibilities. Type A is most common (95% of domestic cats), Type B is rare but causes severe reactions if mismatched. Kittens under 4 months rarely have significant antibodies, making first transfusions safer. Volume calculations critical—over-transfusion can cause heart failure. Many kittens need only one transfusion if fleas are eliminated."
    },
    {
      type: "research",
      title: "Long-term Effects",
      content: "Most kittens recover completely from flea bite anemia with no lasting effects. However, severe or prolonged anemia during critical development periods may cause: slightly smaller adult size, delayed cognitive development (usually catches up), increased susceptibility to future anemias. Kittens with severe anemia (<10% hematocrit) for extended periods may show permanent stunting. Early aggressive treatment minimizes these risks. Follow-up growth monitoring recommended for severely affected kittens."
    },
    {
      type: "article",
      title: "Environmental Flea Control",
      content: "Effective environmental control is crucial as 95% of flea population exists off the host. Flea eggs (50% of population) fall into environment within hours. Larvae (35%) hide in carpets and cracks. Pupae (10%) can remain dormant for months. Complete elimination requires: treating all pets for 3+ months, vacuuming daily (dispose of bag immediately), washing bedding weekly in hot water, using IGR (insect growth regulator) sprays. Professional treatment may be needed for severe infestations."
    },
    {
      type: "article",
      title: "Special Considerations for Orphaned Kittens",
      content: "Orphaned kittens are at highest risk for severe flea anemia due to: no maternal grooming to remove fleas, compromised immunity without maternal antibodies, difficulty maintaining body temperature, nutritional challenges. These kittens need especially vigilant flea monitoring and immediate intervention at first sign of infestation. Preventive measures crucial: checking new kittens before introducing to nursery, prophylactic flea treatment when age-appropriate, maintaining flea-free nursery environment."
    }
  ]
};