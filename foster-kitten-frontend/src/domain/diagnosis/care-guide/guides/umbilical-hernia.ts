// src/domain/diagnosis/care-guide/guides/umbilical-hernia.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const UMBILICAL_HERNIA_CARE_GUIDE: CareGuide = {
  id: 'umbilical-hernia',
  definition: "An umbilical hernia is a protrusion of abdominal contents (usually fat, sometimes intestines) through an opening in the abdominal wall at the umbilicus (belly button) where the umbilical cord was attached.",
  description: "If you've noticed a soft bulge at your kitten's belly button, you're likely dealing with an umbilical hernia. This is one of the most common congenital conditions in kittens and, fortunately, is usually not a cause for major concern. Understanding what's happening can help ease your worries and guide appropriate care.\n\n\
  During fetal development, the umbilical cord passes through a small opening in the abdominal muscles. Normally, this opening closes shortly after birth. In kittens with umbilical hernias, this closure is incomplete, leaving a small gap through which abdominal contents can protrude. The bulge you see is typically just a small amount of fat pushing through this opening.\n\n\
  Most umbilical hernias in kittens are small (less than 1 cm) and considered 'reducible'—meaning the bulge can be gently pushed back into the abdomen. These small hernias often close on their own by 3-4 months of age as the kitten grows and the abdominal muscles strengthen. Larger hernias or those that persist beyond 4 months usually require surgical repair.\n\n\
  The biggest concern with umbilical hernias is the potential for intestines to become trapped (incarcerated) in the opening, cutting off blood supply. This is rare with small hernias but is a medical emergency if it occurs. Regular monitoring and knowing the warning signs are key to preventing complications.\n\n\
  Many kittens with umbilical hernias live completely normal lives. Small hernias that close naturally require no treatment, and even those needing surgery have excellent outcomes when repaired at the appropriate time, often during spay/neuter surgery.",
  isContagious: false,
  isTreatable: true,
  requiredSupplies: [
    "Camera or phone for photographing/measuring hernia size",
    "Ruler or measuring tape for tracking size changes",
    "Journal for recording observations",
    "Gentle, non-irritating cleaning supplies if needed",
    "Emergency vet contact information",
    "Comfortable harness (avoid pressure on abdomen)",
    "Post-surgical supplies if surgery is needed (e-collar, medications)"
  ],
  symptoms: [
    {
      description: "Soft swelling at umbilicus",
      impact: "Usually cosmetic but needs monitoring for changes",
      observation: "Soft, moveable bulge at belly button that may change size with activity, crying, or straining",
      severity: "mild",
      needsVetWhen: "Initial diagnosis to confirm hernia type and size; if swelling suddenly increases"
    },
    {
      description: "Reducible bulge",
      impact: "Indicates hernia contents can return to abdomen; lower risk of complications",
      observation: "Bulge can be gently pushed back into abdomen and pops back out when pressure released",
      severity: "mild",
      needsVetWhen: "If bulge becomes non-reducible or difficult to reduce"
    },
    {
      description: "Size variation with activity",
      impact: "Normal for hernias; indicates open communication with abdominal cavity",
      observation: "Bulge larger when kitten cries, plays, or strains; smaller when relaxed or lying down",
      severity: "mild",
      needsVetWhen: "If size increases dramatically or doesn't reduce when kitten is calm"
    },
    {
      description: "Firm or hard swelling",
      impact: "May indicate incarceration of intestines; emergency situation",
      observation: "Previously soft bulge becomes firm, hard, or painful to touch",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—this is a surgical emergency requiring immediate intervention"
    },
    {
      description: "Pain at hernia site",
      impact: "Suggests inflammation, incarceration, or strangulation of contents",
      observation: "Kitten cries when area touched, guards abdomen, reluctant to play or move",
      severity: "severe",
      needsVetWhen: "Urgent evaluation needed—pain indicates potential complications"
    },
    {
      description: "Discoloration of skin",
      impact: "Indicates compromised blood flow; emergency situation",
      observation: "Skin over hernia becomes red, purple, or dark; may feel warm or cool to touch",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—suggests strangulation requiring emergency surgery"
    },
    {
      description: "Vomiting or loss of appetite",
      impact: "May indicate intestinal incarceration causing obstruction",
      observation: "Sudden onset vomiting, refusing food, lethargy in kitten with known hernia",
      severity: "severe",
      needsVetWhen: "Urgent evaluation—could indicate intestinal complications"
    },
    {
      description: "Absence of bowel movements",
      impact: "Possible intestinal obstruction if intestines are trapped in hernia",
      observation: "No stool for 24+ hours, straining without producing stool, distended abdomen",
      severity: "severe",
      needsVetWhen: "Same day evaluation needed to rule out obstruction"
    },
    {
      description: "Lethargy or collapse",
      impact: "Indicates systemic illness possibly from strangulated hernia",
      observation: "Kitten unusually quiet, weak, unresponsive, or collapsed",
      severity: "emergency",
      needsVetWhen: "IMMEDIATELY—life-threatening emergency"
    }
  ],
  careInstructions: [
    {
      title: "Monitor hernia size and characteristics",
      description: "Check the hernia daily, ideally at the same time when kitten is calm. Measure the opening size (not just the bulge) using fingers or ruler—record as diameter in centimeters. Note if hernia is easily reducible or becoming firmer. Take weekly photos from the same angle for comparison. Document any changes in appearance, size, or kitten's behavior. Watch for signs of incarceration: sudden firmness, pain, or color changes.",
      frequency: "Daily observation, weekly measurements and photos",
      importance: "essential",
      caution: "Be gentle when examining—rough handling can cause injury. Never try to force a non-reducible hernia back in."
    },
    {
      title: "Practice safe handling",
      description: "Always support kitten's hindquarters when lifting to avoid strain on abdomen. Avoid holding kitten with pressure on the belly. Use two-handed support: one hand under chest, one supporting bottom. When playing, avoid games that put pressure on abdomen. If using a harness, ensure it doesn't press on the hernia. Teach children and other caregivers proper handling techniques.",
      frequency: "Every time kitten is handled",
      importance: "essential",
      caution: "Rough handling or pressure can cause hernia contents to become trapped. Always supervise children with the kitten."
    },
    {
      title: "Schedule veterinary assessment",
      description: "Have hernia evaluated by veterinarian to determine: size of the actual defect (not just the bulge), contents of the hernia sac, whether surgical repair is recommended, optimal timing for surgery if needed. Most vets recommend waiting until 4-6 months to see if hernia closes naturally. Surgery can often be combined with spay/neuter. Get specific guidance on monitoring and emergency signs for your kitten's particular case.",
      frequency: "Initial evaluation, then as recommended by veterinarian",
      importance: "essential",
      caution: "Don't assume all hernias are the same—size and location of the defect determine risk level and treatment approach."
    },
    {
      title: "Prevent constipation and straining",
      description: "Straining increases abdominal pressure and can worsen hernias or cause incarceration. Ensure kitten stays well-hydrated with fresh water always available. Feed age-appropriate, high-quality diet with adequate fiber. Monitor litter box habits—kittens should defecate at least once daily. If constipated, consult vet about safe remedies. Keep kitten active to promote normal digestion.",
      frequency: "Daily monitoring and prevention",
      importance: "recommended",
      caution: "Never give human laxatives or enemas. Some remedies safe for adult cats are dangerous for kittens."
    },
    {
      title: "Manage activity appropriately",
      description: "Normal play and activity are fine and encouraged for muscle development. Avoid activities that create excessive abdominal pressure: rough wrestling with other pets, games involving jumping from heights, anything causing excessive crying or straining. Provide appropriate toys and climbing structures. Monitor play sessions with other pets. Most kittens self-limit activity if uncomfortable.",
      frequency: "Ongoing activity management",
      importance: "recommended",
      caution: "Don't severely restrict activity—normal movement helps muscle development which may help hernia close naturally."
    },
    {
      title: "Prepare for potential surgery",
      description: "If hernia hasn't closed by 4-6 months or is large (>1 cm), surgery is typically recommended. Discuss timing with your vet—often done during spay/neuter. Pre-surgical preparation includes: fasting as directed, blood work if recommended, arranging post-op care space. Understand the procedure: simple closure of the muscle defect. Plan for 10-14 day recovery with restricted activity and incision monitoring.",
      frequency: "As recommended by veterinarian",
      importance: "essential",
      caution: "Don't delay recommended surgery—risk of incarceration increases with time and kitten's increasing activity level."
    },
    {
      title: "Know emergency warning signs",
      description: "Memorize signs requiring immediate veterinary attention: hernia suddenly becomes hard or non-reducible, skin color changes (red, purple, dark), kitten shows pain when area touched, vomiting or refusing food, absence of bowel movements >24 hours, lethargy or weakness. Have emergency vet contact readily available. If unsure whether it's an emergency, call for guidance—better safe than sorry.",
      frequency: "Continuous awareness",
      importance: "essential",
      caution: "Incarcerated hernias can become life-threatening within hours. When in doubt, seek immediate veterinary care."
    },
    {
      title: "Provide post-surgical care if needed",
      description: "If surgery is performed, follow discharge instructions carefully. Monitor incision daily for signs of infection (redness, swelling, discharge). Prevent licking/chewing with e-collar or surgical suit. Restrict activity as directed (usually 10-14 days): no jumping, rough play, or unsupervised time with other pets. Give all prescribed medications. Keep incision clean and dry. Schedule follow-up for suture removal if needed.",
      frequency: "Continuous for 10-14 days post-surgery",
      importance: "essential",
      caution: "Don't remove e-collar early even if kitten seems fine—one licking session can open the incision."
    },
    {
      title: "Maintain regular health care",
      description: "Continue routine veterinary care including vaccinations and parasite prevention. Hernias don't affect ability to be spayed/neutered—in fact, repair is often done simultaneously. Ensure good nutrition for proper growth and healing. Monitor overall health and development. Once healed (naturally or surgically), no special long-term care is needed. Most cats have no recurring issues after hernia resolution.",
      frequency: "Per normal kitten care schedule",
      importance: "recommended",
      caution: "Don't delay spay/neuter because of hernia—discuss combining procedures with your veterinarian."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Prevalence and Outcomes",
      content: "Umbilical hernias occur in approximately 1-5% of kittens, making them one of the most common congenital defects. Small hernias (<1 cm) close spontaneously in 80% of cases by 4 months of age. Surgical repair has a 95%+ success rate with complications being rare. Incarceration occurs in less than 5% of cases, almost always in hernias larger than 1.5 cm. There's a slight hereditary component, so affected cats should ideally not be bred."
    },
    {
      type: "research",
      title: "Natural Closure Process",
      content: "The abdominal wall continues developing after birth through muscle growth and strengthening. Small hernia defects often close as the rectus abdominis muscles grow and the fibrous umbilical ring contracts. This process typically occurs by 3-4 months of age. Factors favoring natural closure include: small defect size (<5mm), young age at diagnosis, and good overall health. Hernias present after 6 months rarely close without surgery."
    },
    {
      type: "article",
      title: "Surgical Repair Techniques",
      content: "Umbilical herniorrhaphy is a straightforward procedure performed under general anesthesia. The surgeon makes a small incision, returns any herniated contents to the abdomen, removes the hernia sac, and closes the muscle defect with sutures. The skin is then closed normally. When performed during spay/neuter, it adds only 10-15 minutes to surgery time. Modern suture materials and techniques result in strong repairs that rarely recur."
    },
    {
      type: "research",
      title: "Risk Factors and Prevention",
      content: "Umbilical hernias result from incomplete closure of the umbilical ring after birth. Risk factors include: genetic predisposition (higher in certain lines), traumatic umbilical cord separation, infection at the umbilicus, and possibly nutritional factors during pregnancy. While most cases are sporadic, breeding animals with hernias is discouraged due to hereditary component. Proper umbilical cord care in newborns may reduce incidence."
    },
    {
      type: "article",
      title: "Differential Diagnoses",
      content: "Not all umbilical swellings are hernias. Differential diagnoses include: umbilical abscess (firm, painful, may have discharge), umbilical cyst (fluid-filled, non-reducible), tumor (rare in kittens, firm, grows progressively), or normal anatomical variation. Veterinary examination can distinguish these conditions. Ultrasound may be used for unclear cases. Proper diagnosis ensures appropriate treatment."
    },
    {
      type: "article",
      title: "Long-term Prognosis",
      content: "Kittens with umbilical hernias that close naturally or are surgically repaired have excellent long-term prognosis. Once resolved, hernias don't recur or cause future problems. There are no activity restrictions after healing. Cats can be bred normally (though genetic counseling may be advisable). Life expectancy is normal. The only lasting evidence may be a small scar if surgery was performed. Overall, umbilical hernias are considered a minor, highly treatable condition."
    }
  ]
};