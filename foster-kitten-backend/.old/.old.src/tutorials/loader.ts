/**
 * File: loader.ts
 * Path: src/tutorials
 */

// src/tutorials/loader.ts
/**
 * This file contains utility functions for loading and processing tutorial content.
 */

import { LucideIcon } from 'lucide-react';

/**
 * Interface for parsed frontmatter data
 */
export interface TutorialFrontmatter {
  title: string;
  iconName?: string;
}

/**
 * Interface for parsed markdown tutorial
 */
export interface ParsedTutorial {
  id: string;
  frontmatter: TutorialFrontmatter;
  content: string;
}

/**
 * Cache for loaded tutorials to avoid redundant loading
 */
const tutorialCache: Record<string, ParsedTutorial> = {};

/**
 * Loads a tutorial markdown file
 */
export async function loadTutorial(feature: string, tutorialId: string): Promise<ParsedTutorial | null> {
  const cacheKey = `${feature}/${tutorialId}`;
  
  // Return from cache if available
  if (tutorialCache[cacheKey]) {
    return tutorialCache[cacheKey];
  }
  
  try {
    // Import the markdown file
    const module = await import(`./content/${feature}/${tutorialId}.md`);
    const markdown = module.default;
    
    // Parse frontmatter
    const { frontmatter, content } = parseFrontmatter(markdown);
    
    // Create tutorial object
    const tutorial: ParsedTutorial = {
      id: tutorialId,
      frontmatter,
      content
    };
    
    // Cache the result
    tutorialCache[cacheKey] = tutorial;
    
    return tutorial;
  } catch (error) {
    console.error(`Failed to load tutorial: ${feature}/${tutorialId}`, error);
    return null;
  }
}

/**
 * Helper function to parse frontmatter from markdown
 */
export function parseFrontmatter(markdown: string): { 
  frontmatter: TutorialFrontmatter; 
  content: string 
} {
  // Simple frontmatter parser
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = markdown.match(frontmatterRegex);
  
  if (!match) {
    return {
      frontmatter: { title: 'Unknown Title' },
      content: markdown
    };
  }
  
  const frontmatterStr = match[1];
  const content = match[2].trim();
  
  // Parse frontmatter key-value pairs
  const frontmatter: Record<string, string> = {};
  frontmatterStr.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length) {
      frontmatter[key.trim()] = valueParts.join(':').trim();
    }
  });
  
  return {
    frontmatter: {
      title: frontmatter.title || 'Unknown Title',
      iconName: frontmatter.iconName
    },
    content
  };
}

/**
 * Clear the tutorial cache
 */
export function clearTutorialCache(): void {
  Object.keys(tutorialCache).forEach(key => {
    delete tutorialCache[key];
  });
}