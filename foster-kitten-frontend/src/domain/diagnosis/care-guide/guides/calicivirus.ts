// src/domain/diagnosis/care-guide/guides/calicivirus.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const CALICIVIRUS_CARE_GUIDE: CareGuide = {
  id: 'calicivirus',
  definition: "Feline calicivirus (FCV) is a highly contagious viral infection causing respiratory disease, oral ulcers, and in some cases, limping syndrome in cats.",
  description: "Feline calicivirus is a virus that commonly affects a kitten’s nose, mouth,\
  and breathing. It spreads easily, especially in places with many cats—like shelters or\
  foster homes with multiple kittens. Most of the time, the virus causes mild cold-like symptoms or mouth\
  sores that can make eating uncomfortable. In rare cases, it can lead to a more serious illness\
  that affects the whole body. This severe form is uncommon but can be life-threatening, so it’s important\
  to monitor kittens closely.\n\nThere’s no cure for the virus itself, but gentle, supportive care—like keeping\
  kittens warm, hydrated, and helping them eat—can go a long way. With love and attention, most kittens\
  recover well. Some may carry the virus quietly and shed it over time, even after they seem better, so\
  good hygiene and regular vet check-ins are important.",
  isContagious: true,
  isTreatable: true,
  requiredSupplies: [
    "Clean cloths or cotton balls for wiping discharge",
    "Saline solution (non-medicated)",
    "Humidifier or steamy bathroom",
    "Soft, moist, strong-smelling food",
    "Separate food/water bowls if multiple cats",
    "Disinfectants (sodium hypochlorite, potassium peroxy-monosulphate, or chlorine dioxide)"
  ],
  symptoms: [
    {
      description: "Oral ulcers and ulcerative lesions",
      impact: "Causes significant pain, difficulty eating, and hypersalivation",
      observation: "Ulcers typically on the tongue, gums, and roof of the mouth; drooling; pawing at mouth",
      severity: "moderate",
      needsVetWhen: "Cat stops eating for more than 24 hours, has severe pain, or appears dehydrated"
    },
    {
      description: "Sneezing and nasal discharge",
      impact: "Makes breathing difficult and reduces sense of smell, which can lead to decreased appetite",
      observation: "Frequent sneezing, clear to thick nasal discharge, nasal congestion",
      severity: "moderate",
      needsVetWhen: "Discharge becomes thick and yellow/green, breathing is labored, or if symptoms persist beyond 7-10 days"
    },
    {
      description: "Lethargy and fever",
      impact: "Indicates the body is fighting infection; causes decreased activity and appetite",
      observation: "Reduced activity, sleeping more, feeling warm to touch, disinterest in play or interactions",
      severity: "moderate",
      needsVetWhen: "Cat is extremely lethargic, unresponsive to stimulation, or has a high fever for more than 2 days"
    },
    {
      description: "Limping syndrome (shifting lameness)",
      impact: "Causes pain and difficulty walking, may affect multiple limbs",
      observation: "Sudden lameness that may shift from one leg to another, reluctance to walk, sensitivity when joints are touched",
      severity: "moderate",
      needsVetWhen: "Lameness is severe, doesn't improve within 48 hours, or is accompanied by other concerning symptoms"
    },
    {
      description: "Loss of appetite",
      impact: "Can lead to dehydration, weight loss, and delayed recovery",
      observation: "Refusing food, showing interest but not eating, or eating much less than usual",
      severity: "severe",
      needsVetWhen: "Any kitten under 12 weeks refuses food for more than 12 hours, or older cats for more than 24 hours"
    },
    {
      description: "Systemic signs (virulent systemic FCV only)",
      impact: "Can lead to multi-organ failure and has high mortality rate, more common in adult cats",
      observation: "Facial/limb swelling, skin ulcers, jaundice, severe respiratory distress, bleeding tendencies",
      severity: "emergency",
      needsVetWhen: "Immediately - virulent systemic FCV is a medical emergency requiring intensive veterinary care"
    }
  ],
  careInstructions: [
    {
      title: "Maintain hydration",
      description: "Ensure fresh water is always available. If your cat isn't drinking well, try offering water from your finger, a syringe (without needle) placed at the corner of the mouth, or pet fountains. For severe dehydration, veterinary-administered subcutaneous fluids may be necessary.",
      frequency: "Fresh water available at all times, monitor intake throughout the day",
      importance: "essential",
      caution: "Never force water into a cat's mouth as it can enter the lungs. If you suspect dehydration (skin tents when pinched, gums feel tacky), contact your veterinarian."
    },
    {
      title: "Provide supportive feeding",
      description: "Cats with oral ulcers experience significant pain when eating. Offer soft,\
      moist foods warmed to enhance aroma. For cats with severe oral pain, veterinary-prescribed\
      pain medication may be needed before feeding. In some cases, syringe feeding\
      or temporary feeding tubes (used ONLY by your veterinarian) might be necessary.",
      frequency: "Small, frequent meals 4-6 times daily",
      importance: "essential",
      caution: "Never force-feed a struggling cat as this can cause aspiration. If your cat refuses to eat for more than 24 hours (12 hours for kittens), contact your veterinarian."
    },
    {
      title: "Clean oral and nasal discharge",
      description: "Gently wipe away discharge from the nose and around the mouth using a clean, damp cloth or cotton ball moistened with warm water. This helps keep airways clear and prevents skin irritation from dried discharge.",
      frequency: "As needed, typically 2-4 times daily",
      importance: "essential",
      caution: "Be very gentle around ulcerated areas as they are painful. Never use soap or harsh chemicals near the mouth or nose."
    },
    {
      title: "Create a humid environment",
      description: "Increase environmental humidity to help loosen respiratory secretions. Use a humidifier in the room where your cat rests, or bring your cat into the bathroom while you run a hot shower for 10-15 minutes.",
      frequency: "2-3 times daily for steam sessions; continuous humidifier if possible",
      importance: "recommended",
      caution: "Ensure the cat cannot access hot water and that the room doesn't become too hot."
    },
    {
      title: "Isolate infected cats",
      description: "Separate infected cats from other cats to prevent disease spread. The virus is highly contagious and can persist in the environment for up to a month. Use dedicated food bowls, bedding, and litter boxes for sick cats.",
      frequency: "Throughout the infectious period (minimum 2-3 weeks)",
      importance: "essential",
      caution: "Pay special attention to hygiene when moving between infected and non-infected cats. Wash hands thoroughly and change clothes if necessary."
    },
    {
      title: "Administer medications as prescribed",
      description: "Follow your veterinarian's instructions for any prescribed medications. These may include antibiotics for secondary bacterial infections, pain medications, or anti-viral treatments. Complete the full course of any antibiotics, even if symptoms improve.",
      frequency: "As prescribed by your veterinarian",
      importance: "essential",
      caution: "Never give human medications to cats without veterinary approval. Administer only medications prescribed specifically for your cat."
    },
    {
      title: "Disinfect the environment",
      description: "FCV is resistant to many disinfectants but can be killed with sodium hypochlorite (diluted bleach 1:32), potassium peroxy-monosulphate, or chlorine dioxide. Clean and disinfect food bowls, bedding, litter boxes, and other items used by infected cats.",
      frequency: "Daily during infection, thorough cleaning after recovery",
      importance: "recommended",
      caution: "Ensure proper ventilation when using disinfectants and keep cats away from freshly cleaned surfaces until they're dry."
    },
    {
      title: "Monitor for chronic symptoms",
      description: "Some cats may develop chronic gingivostomatitis (severe oral inflammation) following FCV infection. Watch for signs of ongoing mouth pain, difficulty eating, or excessive drooling, which might indicate this condition.",
      frequency: "Ongoing after recovery from acute symptoms",
      importance: "recommended",
      caution: "Chronic gingivostomatitis can be difficult to treat and may require specialized veterinary care. Early intervention improves outcomes."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence in Cat Populations",
      content: "FCV infection is widespread in cat populations with the prevalence roughly proportional to the number of cats in a household. The highest prevalence occurs in large groups housed together, where rates can reach 50-90%."
    },
    {
      type: "research",
      title: "Viral Persistence and Carrier State",
      content: "After recovery from acute disease, most cats clear the infection in about 30 days, but some continue shedding the virus for months to years. In these carrier cats, FCV typically localizes in the tonsillar epithelium but may persist in other sites as well."
    },
    {
      type: "article",
      title: "Virulent Systemic FCV",
      content: "A particularly concerning form of FCV infection is virulent systemic FCV disease, characterized by systemic inflammatory response syndrome, widespread vasculitis, multi-organ involvement, and high mortality rates (30-70%). This form appears to be more severe in adults than kittens."
    },
    {
      type: "article",
      title: "FCV and Chronic Gingivostomatitis",
      content: "FCV has been associated with chronic gingivostomatitis, a severe inflammatory condition of the mouth. While the exact mechanism is unclear, it's believed to be an immune-mediated reaction to FCV and potentially other oral antigens."
    },
    {
      type: "video",
      title: "Proper Disinfection Techniques",
      content: "Because FCV can persist in the environment for up to one month and is resistant to many common disinfectants, proper cleaning protocols are essential. This resource demonstrates effective disinfection methods using sodium hypochlorite, potassium peroxy-monosulphate, or chlorine dioxide."
    }
  ]
};