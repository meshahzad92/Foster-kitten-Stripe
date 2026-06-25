/**
 * File: index.ts
 * Path: src/services/diagnosis/descriptions
 */

/**
 * Get the readable description for a diagnosis
 */
export function getReadableDescription(mapping: any): string {
    if (!mapping) return '';
    
    // For calicivirus
    if (mapping.conceptId === '345171000009107') {
      return 'A viral infection caused by feline calicivirus that typically affects the respiratory tract and oral cavity, causing symptoms like nasal discharge, sneezing, and oral ulcers.';
    }
    
    // For FVR
    if (mapping.conceptId === '336491000009108') {
      return 'A highly contagious viral infection caused by feline herpesvirus that affects the upper respiratory tract and eyes, causing symptoms like sneezing, nasal discharge, and conjunctivitis.';
    }
  
    
    // For Toxocariasis
    if (mapping.conceptId === '406619001') {
      return 'A parasitic infection caused by roundworms (Toxocara species) that commonly affects the digestive tract of kittens, often causing a pot-bellied appearance, poor growth, and visible worms in stool.';
    }
    
    // For Coccidiosis
    if (mapping.conceptId === '62005008') {
      return 'A parasitic infection caused by microscopic coccidia (protozoans) that damages the intestinal lining, commonly causing diarrhea that may be severe or bloody, especially in young or immunocompromised kittens.';
    }
    
    // For Giardiasis
    if (mapping.conceptId === '58265007') {
      return 'A parasitic infection caused by Giardia organisms that affects the small intestine, commonly causing intermittent, foul-smelling, mucousy diarrhea, weight loss, and abdominal discomfort in affected kittens.';
    }
    
    // For Anemia (general)
    if (mapping.conceptId === '308031000009107') {
      return 'A condition in kittens caused by severe blood loss from heavy flea infestation. The tiny fleas consume blood, leading to decreased red blood cells and hemoglobin. Clinical signs include pale or white gums, extreme weakness, lethargy, rapid breathing, and poor appetite. Can be life-threatening in young kittens due to their small blood volume.';
    }
    
    // For Flea Dermatosis
    if (mapping.conceptId === '402146009') {
      return 'A skin disorder in kittens resulting from flea bites and hypersensitivity reactions to flea saliva. Characterized by intense itching, hair loss, skin lesions, and secondary bacterial infections. Unlike simple flea infestation, this involves an allergic response causing severe dermatitis. Affected kittens may develop hot spots, scabs, and crusty lesions, particularly around the neck, back, and tail base.';
    }
    
    // For Otodectic Mange (Ear Mites)
    if (mapping.conceptId === '55914005') {
      return 'A common parasitic infestation of the ear canals caused by microscopic Otodectes mites. Characterized by dark, coffee-ground-like ear discharge, intense itching, head shaking, and ear inflammation. Most commonly affects kittens and can spread through direct contact.';
    }
    
    // For Dermatophytosis (Ringworm)
    if (mapping.conceptId === '47382004') {
      return 'A fungal infection affecting the skin, hair, and occasionally nails, caused by dermatophytes. Characterized by circular lesions, scaling, and hair loss. Highly contagious and can spread to humans, especially from kittens.';
    }
    
    
    // For FeLV
    if (mapping.conceptId === '334421000009101') {
      return 'A retrovirus infection that affects the immune system and bone marrow of cats. Can lead to anemia, lymphoma, and immune suppression. Clinical signs include lethargy, poor coat condition, weight loss, recurring infections, and enlarged lymph nodes. Often leads to progressive debilitation and increased susceptibility to other infections.';
    }
    
    // For FIV
    if (mapping.conceptId === '332781000009104') {
      return 'A viral infection caused by a lentivirus that progressively weakens a cat\'s immune system. Similar to HIV in humans but species-specific. Typically transmitted through bite wounds during fights. Clinical signs develop gradually and include recurring infections, poor coat condition, oral inflammation, weight loss, and enlarged lymph nodes. No cure, but affected cats can live many years with proper management.';
    }
    
    // For Congenital Malformation Syndrome
    if (mapping.conceptId === '400038003') {
      return 'A pattern of structural abnormalities present at birth due to genetic factors, environmental influences, or a combination of both. In kittens, congenital malformations can affect various body systems and may range from mild to severe. Some may be hereditary while others occur sporadically. Depending on the affected structures, kittens may require supportive care, medical management, or in some cases, surgical intervention.';
    }
    
    
    // For Umbilical Hernia
    if (mapping.conceptId === '396347007') {
      return 'A congenital condition where the umbilical opening in the abdominal wall fails to close completely after birth, creating a small hernia at the umbilicus (belly button). In kittens, it typically appears as a soft, reducible bulge at the navel. Most umbilical hernias in kittens are small and often close spontaneously by 3-4 months of age. Larger hernias or those that persist may require surgical correction, especially if there is risk of intestinal entrapment.';
    }
    
    
    // For Panleukopenia
    if (mapping.conceptId === '339181000009108') {
      return 'A highly contagious and often fatal viral disease caused by the feline parvovirus. Also known as feline distemper, it primarily affects the rapidly dividing cells of the intestinal tract, bone marrow, and lymphoid tissue, causing severe gastrointestinal symptoms and dramatically lowered white blood cell counts (leukopenia). Symptoms include severe vomiting, diarrhea (often bloody), high fever, dehydration, and lethargy. Kittens are most susceptible, and the disease spreads rapidly in multi-cat environments. Vaccination is critical for prevention.';
    }
    
    // For URI (Upper Respiratory Infection)
    if (mapping.conceptId === '54150009') {
      return 'A clinical syndrome commonly seen in kittens aged 0-12 weeks, rather than a specific diagnosis. URI encompasses various infections of the upper respiratory tract, most commonly caused by feline herpesvirus (FHV-1), feline calicivirus (FCV), or bacterial agents like Chlamydia and Bordetella. Clinical signs include sneezing, nasal discharge, conjunctivitis, and lethargy. While not a specific diagnosis, tracking URI as a syndrome is important for shelter medicine and foster care management.';
    }
    
    return '';
  }