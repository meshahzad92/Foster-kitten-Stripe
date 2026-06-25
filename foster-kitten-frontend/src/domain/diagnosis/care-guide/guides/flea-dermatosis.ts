// src/domain/diagnosis/care-guide/guides/flea-dermatosis.ts

import { CareGuide, CareSymptom, CareInstruction, AdditionalResource } from '../types';

export const FLEA_DERMATOSIS_CARE_GUIDE: CareGuide = {
  id: 'flea-dermatosis',
  definition: "Flea-Associated Dermatosis is a skin disorder caused by flea bites and, in many cases, an allergic reaction to flea saliva. It includes both direct skin irritation from flea bites and Flea Allergy Dermatitis (FAD), where even a single flea bite can trigger severe allergic reactions.",
  description: "When fleas bite your kitten, they inject saliva into the skin to prevent blood from clotting. This saliva contains proteins that can cause severe allergic reactions in sensitive kittens, leading to intense itching and skin damage that goes far beyond simple flea bites.\n\n\
  While some kittens may only experience minor irritation from flea bites, others develop Flea Allergy Dermatitis (FAD)—an intense allergic response where even one or two flea bites can trigger widespread itching and skin inflammation. Kittens with FAD will scratch, bite, and lick themselves excessively, often causing hair loss, open wounds, and secondary bacterial infections.\n\n\
  The most important thing to understand is that eliminating fleas completely is the cornerstone of treatment. Without proper flea control, the skin problems will persist or return, no matter what other treatments are used. This means treating not just your kitten, but all pets in the household and the environment where fleas may be hiding.\n\n\
  Recovery can be quick once fleas are eliminated, but kittens with flea allergies may need additional support to manage their symptoms. With proper treatment and prevention, most kittens recover fully and can live comfortably—but year-round flea prevention is essential, especially for allergic kittens.",
  isContagious: false,  // The dermatosis itself isn't contagious, though fleas can spread
  isTreatable: true,
  requiredSupplies: [
    "Veterinary-prescribed flea control medication (topical or oral)",
    "Medicated or gentle shampoo as recommended by your veterinarian",
    "Soft e-collar or recovery suit to prevent excessive scratching (if needed)",
    "Clean bedding that can be washed in hot water",
    "Vacuum cleaner with disposable bags for environmental control",
    "Environmental flea spray or powder (pet-safe formulation)",
    "First aid supplies for any open wounds (antiseptic, gauze)",
    "Prescribed medications (antihistamines, steroids, or antibiotics if needed)"
  ],
  symptoms: [
    {
      description: "Intense itching and scratching",
      impact: "Causes significant distress and can lead to self-trauma, open wounds, and secondary infections",
      observation: "Kitten scratching frantically, especially around the neck, back, tail base, and inner thighs; may scratch even without visible fleas",
      severity: "moderate",
      needsVetWhen: "If scratching is causing open wounds, preventing sleep, or not improving with flea control"
    },
    {
      description: "Hair loss (alopecia)",
      impact: "Results from excessive grooming and scratching; can become extensive if untreated",
      observation: "Patchy or symmetrical hair loss, particularly on the lower back, tail base, inner thighs, and abdomen",
      severity: "moderate",
      needsVetWhen: "If hair loss is spreading rapidly or accompanied by skin lesions"
    },
    {
      description: "Red, inflamed skin",
      impact: "Indicates active inflammation and allergic response; can progress to more serious skin damage",
      observation: "Pink to red skin, may be warm to touch, often in areas of intense scratching",
      severity: "moderate",
      needsVetWhen: "If skin becomes very red, swollen, or painful to touch"
    },
    {
      description: "Small red bumps or papules",
      impact: "Direct response to flea bites and allergic reaction; can become infected if scratched",
      observation: "Small, raised red bumps on the skin, often in clusters where fleas have bitten",
      severity: "mild",
      needsVetWhen: "If bumps become pus-filled or spread extensively"
    },
    {
      description: "Hot spots (acute moist dermatitis)",
      impact: "Rapidly developing areas of infected, inflamed skin that are extremely painful",
      observation: "Red, moist, oozing areas of skin that appear suddenly, often circular or oval; kitten may cry when area is touched",
      severity: "severe",
      needsVetWhen: "Immediately—hot spots require prompt veterinary treatment to prevent spread"
    },
    {
      description: "Scabs and crusty lesions",
      impact: "Result from scratching and secondary bacterial infections; can be painful and slow to heal",
      observation: "Dark, crusty scabs especially along the back, neck, and tail base; may have 'miliary dermatitis' pattern of small scabs",
      severity: "moderate",
      needsVetWhen: "If scabs are extensive, bleeding, or have foul odor indicating infection"
    },
    {
      description: "Secondary bacterial skin infection (pyoderma)",
      impact: "Complicates recovery and requires antibiotic treatment; can become serious if untreated",
      observation: "Pus-filled bumps, yellow crusts, foul odor from skin, or sticky discharge",
      severity: "moderate",
      needsVetWhen: "As soon as signs of infection are noticed—requires antibiotic treatment"
    },
    {
      description: "Behavioral changes",
      impact: "Constant discomfort affects quality of life, sleep, appetite, and normal kitten behavior",
      observation: "Restlessness, inability to sleep, decreased appetite, irritability, or hiding behavior",
      severity: "moderate",
      needsVetWhen: "If kitten stops eating, becomes lethargic, or shows signs of distress"
    }
  ],
  careInstructions: [
    {
      title: "Eliminate fleas on all pets",
      description: "Apply veterinary-prescribed flea control to ALL pets in the household, not just the affected kitten. Modern options include oral medications (isoxazolines like afoxolaner or fluralaner), topical treatments (selamectin, fipronil), or oral tablets (spinosad). Follow your veterinarian's specific recommendations based on your kitten's age and weight. Remember that over-the-counter flea products are often less effective and some can be toxic to kittens.",
      frequency: "As directed by your veterinarian—monthly for most products, every 3 months for some newer medications",
      importance: "essential",
      caution: "Never use dog flea products on cats—they can be fatal. Always use the correct dose for your kitten's weight. Some products aren't safe for kittens under 8 weeks old."
    },
    {
      title: "Treat the environment",
      description: "Vacuum all carpets, rugs, and upholstered furniture daily, focusing on areas where pets rest. Immediately dispose of vacuum bags or empty canisters outside. Wash all pet bedding, blankets, and fabric toys in hot water weekly. Use environmental flea sprays containing insect growth regulators (IGRs) on carpets and furniture, following label directions carefully.",
      frequency: "Daily vacuuming for at least 2 weeks, then 2-3 times weekly; weekly washing of bedding throughout flea season",
      importance: "essential",
      caution: "Keep pets away from treated areas until completely dry. Ensure adequate ventilation when using sprays. Remember flea pupae can survive for months, so consistent environmental control is crucial."
    },
    {
      title: "Provide itch relief",
      description: "For mild cases, flea elimination alone may be sufficient. For moderate to severe itching, your veterinarian may prescribe antihistamines, corticosteroids (like prednisolone), or newer medications like oclacitinib (Apoquel) for older kittens. Cool compresses can provide temporary relief. Prevent excessive scratching with an e-collar or recovery suit if necessary.",
      frequency: "Medications as prescribed; cool compresses 2-3 times daily for 10-15 minutes as needed",
      importance: "essential",
      caution: "Never give human antihistamines without veterinary guidance. Monitor for side effects of any medications, especially decreased appetite or increased thirst with steroids."
    },
    {
      title: "Address secondary infections",
      description: "If your kitten has developed hot spots, pus-filled bumps, or crusty lesions, they may need antibiotics. Clean any open wounds gently with warm water or veterinary-prescribed antiseptic. Apply any prescribed topical medications. For severe infections, oral antibiotics may be necessary.",
      frequency: "Wound cleaning 1-2 times daily; medications as prescribed by your veterinarian",
      importance: "essential",
      caution: "Don't use hydrogen peroxide or alcohol on open wounds—they can damage healing tissue. If wounds worsen or don't improve within 48 hours, return to your veterinarian."
    },
    {
      title: "Bathe with medicated shampoo",
      description: "If recommended by your veterinarian, bathe your kitten with a soothing, medicated shampoo. Options include oatmeal-based shampoos for itch relief, antimicrobial shampoos for secondary infections, or specific flea shampoos. Always use lukewarm water and dry thoroughly to prevent chilling.",
      frequency: "Weekly or as directed by your veterinarian; some kittens may need more frequent bathing initially",
      importance: "recommended",
      caution: "Never bathe kittens under 8 weeks unless absolutely necessary. Ensure the room is warm and dry kitten thoroughly. Some medicated shampoos require contact time before rinsing."
    },
    {
      title: "Monitor for flea dirt and live fleas",
      description: "Check your kitten regularly for signs of fleas. Look for 'flea dirt' (black specks that turn red-brown when wet) by combing through the fur with a fine-toothed flea comb, especially around the neck, tail base, and groin. Place any debris on a wet white paper towel—flea dirt will create red-brown stains.",
      frequency: "Daily during initial treatment, then weekly once controlled",
      importance: "essential",
      caution: "Finding fleas or flea dirt means your prevention protocol needs adjustment. One or two fleas can cause severe reactions in allergic kittens."
    },
    {
      title: "Maintain year-round prevention",
      description: "For kittens with flea allergy dermatitis, year-round flea prevention is crucial. Even in colder months, fleas can survive indoors. Work with your veterinarian to establish a prevention protocol that's safe for your kitten's age and effective for your environment.",
      frequency: "Continuous, year-round prevention as directed by your veterinarian",
      importance: "essential",
      caution: "Never skip doses or stop prevention because you don't see fleas—prevention is much easier than treating an established infestation."
    },
    {
      title: "Support skin healing",
      description: "Provide a high-quality, balanced diet to support skin health and healing. Some kittens benefit from omega-3 fatty acid supplements to reduce inflammation and improve skin barrier function. Ensure your kitten stays well-hydrated and gets adequate rest in a stress-free environment.",
      frequency: "Ongoing throughout recovery and beyond",
      importance: "recommended",
      caution: "Consult your veterinarian before adding any supplements, especially for young kittens. Not all supplements are safe for kittens."
    }
  ],
  additionalResources: [
    {
      type: "statistics",
      title: "Flea Allergy Prevalence",
      content: "Flea Allergy Dermatitis (FAD) is the most common allergic skin disease in cats, affecting up to 15% of the feline population. In endemic flea areas, the prevalence can be even higher. Cats can develop flea allergies at any age, but most cases begin between 1-5 years of age. Once sensitized, cats remain allergic for life."
    },
    {
      type: "research",
      title: "Flea Life Cycle and Environmental Control",
      content: "Adult fleas on your kitten represent only 5% of the total flea population. The other 95% exists in the environment as eggs (50%), larvae (35%), and pupae (10%). Flea eggs fall off the pet into the environment within hours of being laid. Complete elimination requires breaking this cycle, which typically takes 3-4 months of consistent treatment."
    },
    {
      type: "article",
      title: "Understanding Flea Allergy Dermatitis",
      content: "In flea-allergic cats, the immune system overreacts to proteins in flea saliva. This hypersensitivity reaction involves both immediate (Type I) and delayed (Type IV) responses. A single flea bite can trigger intense itching that lasts for days or weeks. This is why even indoor cats with FAD need year-round prevention—it only takes one flea brought in on clothing or another pet."
    },
    {
      type: "research",
      title: "Modern Flea Control Options",
      content: "Newer isoxazoline class medications (like fluralaner and sarolaner) have revolutionized flea control, providing up to 12 weeks of protection with a single dose. These systemic medications kill fleas within hours of biting, before they can lay eggs. For kittens under 8 weeks or those who can't take oral medications, topical options like selamectin remain effective choices."
    },
    {
      type: "article",
      title: "Secondary Complications",
      content: "Untreated flea dermatosis often leads to secondary bacterial infections (pyoderma) due to skin barrier damage from scratching. Some cats also develop behavioral issues like overgrooming or psychogenic alopecia even after fleas are eliminated. Early, aggressive flea control helps prevent these complications and reduces the need for antibiotics and behavior medications."
    }
  ]
};