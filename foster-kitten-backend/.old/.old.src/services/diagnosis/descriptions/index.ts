/**
 * File: index.ts
 * Path: src/services/diagnosis/descriptions
 * 
 * Human-readable descriptions for diagnoses based on SNOMED data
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
  
    // For Fading Kitten Syndrome
    if (mapping.conceptId === 'custom-fks') {
      return 'A life-threatening condition in young kittens characterized by rapid decline, often involving multiple factors including hypothermia, hypoglycemia, and weakness.';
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
    
    // For Flea Bite Anemia
    if (mapping.conceptId === '308031000009107') {
      return 'A condition caused by blood loss from severe flea infestation, resulting in low red blood cell count and hemoglobin levels. Signs include pale gums, weakness, lethargy, and in severe cases, life-threatening anemia, especially in kittens.';
    }
    
    // For Otodectic Mange (Ear Mites)
    if (mapping.conceptId === '55914005') {
      return 'A common parasitic infestation of the ear canals caused by microscopic Otodectes mites. Characterized by dark, coffee-ground-like ear discharge, intense itching, head shaking, and ear inflammation. Most commonly affects kittens and can spread through direct contact.';
    }
    
    // For Dermatophytosis (Ringworm)
    if (mapping.conceptId === '47382004') {
      return 'A fungal infection affecting the skin, hair, and occasionally nails, caused by dermatophytes. Characterized by circular lesions, scaling, and hair loss. Highly contagious and can spread to humans, especially from kittens.';
    }
    
    // For Hypothermia
    if (mapping.conceptId === '386689009') {
      return 'A condition where body temperature falls below the normal range, particularly dangerous in kittens who cannot efficiently regulate their body temperature. Can be caused by environmental cold, illness, or separation from the mother, and requires immediate intervention to prevent complications.';
    }
    
    // For Hypoglycemia
    if (mapping.conceptId === '302866003') {
      return 'A metabolic disorder characterized by abnormally low levels of glucose in the blood. In kittens, common causes include inadequate nursing, long intervals between feedings, and illness. Symptoms include weakness, trembling, lethargy, and in severe cases, seizures or collapse. Requires prompt intervention to prevent neurological damage.';
    }
    
    // For Neonatal Diarrhea
    if (mapping.conceptId === '268850004') {
      return 'A gastrointestinal condition affecting newborn kittens characterized by loose or watery stool. Can be caused by various factors including dietary changes, infections, parasites, or congenital abnormalities. May lead to dangerous dehydration and requires careful monitoring and treatment.';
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
    
    // For Keratoconjunctivitis
    if (mapping.conceptId === '88151007') {
      return 'An inflammatory condition affecting both the cornea (keratitis) and the conjunctiva (conjunctivitis) of the eye. In kittens, it is commonly associated with viral infections like feline herpesvirus, bacterial infections, or environmental irritants. Symptoms include redness, ocular discharge, squinting, rubbing at the eyes, and occasionally corneal changes. Prompt treatment is important to prevent complications like corneal ulceration or scarring.';
    }
    
    // For Umbilical Hernia
    if (mapping.conceptId === '396347007') {
      return 'A congenital condition where the umbilical opening in the abdominal wall fails to close completely after birth, creating a small hernia at the umbilicus (belly button). In kittens, it typically appears as a soft, reducible bulge at the navel. Most umbilical hernias in kittens are small and often close spontaneously by 3-4 months of age. Larger hernias or those that persist may require surgical correction, especially if there is risk of intestinal entrapment.';
    }
    
    // For Parasitic Colitis (Isospora Colitis)
    if (mapping.conceptId === '721685001') {
      return 'An inflammatory condition of the colon caused by parasitic infection, most commonly by protozoan organisms like Isospora (coccidia) in kittens. It is characterized by inflammation of the large intestine resulting in frequent, often bloody diarrhea, straining to defecate, and abdominal discomfort. Young or immunocompromised kittens are particularly susceptible, especially in environments with poor sanitation or overcrowding. Treatment typically involves antiparasitic medications and supportive care.';
    }
    
    // For Neonatal Sepsis
    if (mapping.conceptId === '206376005') {
      return 'A life-threatening condition characterized by a systemic inflammatory response to infection in newborn kittens. Common entry points for infection include the umbilical stump, respiratory tract, or gastrointestinal system. Signs include lethargy, poor nursing, hypothermia or fever, weak cry, and rapid deterioration. Neonatal sepsis is a medical emergency requiring immediate veterinary intervention with antibiotics and supportive care. Prevention includes proper sanitation and umbilical cord care for newborn kittens.';
    }
    
    // For Panleukopenia
    if (mapping.conceptId === '339181000009108') {
      return 'A highly contagious and often fatal viral disease caused by the feline parvovirus. Also known as feline distemper, it primarily affects the rapidly dividing cells of the intestinal tract, bone marrow, and lymphoid tissue, causing severe gastrointestinal symptoms and dramatically lowered white blood cell counts (leukopenia). Symptoms include severe vomiting, diarrhea (often bloody), high fever, dehydration, and lethargy. Kittens are most susceptible, and the disease spreads rapidly in multi-cat environments. Vaccination is critical for prevention.';
    }
    
    // For Constipation
    if (mapping.conceptId === '14760008') {
      return 'A condition characterized by difficulty or infrequency in passing stool, or the passage of hard, dry stool. In kittens, constipation can be caused by dehydration, dietary factors (inadequate fiber), or lack of proper stimulation to defecate in very young kittens. Symptoms include straining in the litter box, producing small, hard feces or no feces at all, abdominal discomfort, and reduced appetite. Treatment involves addressing the underlying cause, ensuring proper hydration, dietary modifications, and sometimes the use of stool softeners or laxatives under veterinary guidance.';
    }
    
    return '';
  }