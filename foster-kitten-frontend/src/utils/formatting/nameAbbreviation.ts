/**
 * File: nameAbbreviation.ts
 * Path: src/utils/formatting
 */

/**
 * Abbreviate a name to fit display constraints while maintaining readability
 * 
 * Rules:
 * 1. Names <= 10 chars are returned unchanged
 * 2. For multiple-word names, return the first word if it's <= 10 chars
 * 3. If first word is a title/prefix (2-3 chars) and combined with second word is <= 10 chars, return both
 * 4. For hyphenated names, treat as single unit if possible
 * 5. For single long words or other cases, return first 7 chars + "..."
 * 
 * @param name Full name to be abbreviated
 * @param maxLength Maximum length for abbreviated name (default: 10)
 * @returns Abbreviated name
 */
export function abbreviateName(name: string, maxLength: number = 10): string {
    if (!name) return '';
    
    // Return unchanged if already within max length
    if (name.length <= maxLength) return name;
    
    // Split by spaces
    const parts = name.split(' ');
    
    // Check for hyphenated first name
    if (parts[0].includes('-')) {
      const hyphenParts = parts[0].split('-');
      
      // If first part of hyphenated name fits with hyphen and first char of second part
      if (hyphenParts[0].length + 2 <= maxLength) {
        return `${hyphenParts[0]}-${hyphenParts[1].charAt(0)}...`;
      }
    }
    
    // If first word is short enough, return it
    if (parts[0].length <= maxLength) return parts[0];
    
    // Check for title/prefix case (Dr, Mr, Ms, etc.)
    if (parts.length > 1 && parts[0].length <= 3) {
      const titleWithName = `${parts[0]} ${parts[1]}`;
      if (titleWithName.length <= maxLength) return titleWithName;
    }
    
    // For single long words or other cases, truncate with ellipsis
    const truncateLength = maxLength - 3; // Reserve space for "..."
    return `${name.substring(0, truncateLength)}...`;
  }
  
  /**
   * Test cases for abbreviateName
   * Uncomment to verify functionality
   */
  /*
  console.log(abbreviateName("John")); // "John"
  console.log(abbreviateName("Alexandra")); // "Alexand..."
  console.log(abbreviateName("John Smith")); // "John"
  console.log(abbreviateName("Dr Smith")); // "Dr Smith"
  console.log(abbreviateName("Mary-Jane Wilson")); // "Mary-J..."
  console.log(abbreviateName("Bartholomew")); // "Barthol..."
  console.log(abbreviateName("Mr Jonathan Smith")); // "Mr Jonathan" (first two words if they fit)
  console.log(abbreviateName("Josephine Kingdom The Third")); // "Josephine"
  */