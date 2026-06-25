/**
 * File: useTutorial.tsx
 * Path: src/tutorials
 */

// src/tutorials/useTutorial.tsx
import React, { useState, useEffect, useMemo, ReactElement, ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import {
  Logs,
  Scale,
  FileText,
  Cat,
  Edit2,
  BarChart2,
  ClipboardPlus,
  Clipboard,
  Info,
  Thermometer,
  AlertTriangle,
  Calculator,
  Clock,
  FileInput
} from 'lucide-react';
import { 
  TutorialFeature, 
  TutorialTopic, 
  Tutorial,
  getContextTopics 
} from './types';

// Map of icon names to Lucide components
const ICON_MAP: Record<string, any> = {
  Logs,
  Scale,
  FileText,
  Cat,
  Edit2,
  BarChart2,
  ClipboardPlus,
  Clipboard,
  Info,
  Thermometer,
  AlertTriangle,
  Calculator,
  Clock,
  FileInput
};

// Interface for hook options
interface UseTutorialOptions {
  feature: TutorialFeature;
  context?: string;
}

// Interface for hook return value
interface UseTutorialResult {
  topics: TutorialTopic[];
  activeTutorial: Tutorial | null;
  isLoading: boolean;
  error: Error | null;
  selectTutorial: (id: string) => void;
  clearTutorial: () => void;
}

/**
 * Custom hook for managing tutorials
 */
export function useTutorial({ feature, context }: UseTutorialOptions): UseTutorialResult {
  // Get filtered topics based on feature and context
  const topics = useMemo(() => getContextTopics(feature, context), [feature, context]);
  
  // State for managing the active tutorial
  const [activeTutorialId, setActiveTutorialId] = useState<string | null>(null);
  const [tutorial, setTutorial] = useState<Tutorial | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  // Load tutorial when ID changes
  useEffect(() => {
    if (!activeTutorialId) {
      setTutorial(null);
      return;
    }
    
    async function loadTutorial() {
      setIsLoading(true);
      setError(null);
      
      try {
        // Using custom markdown loader in vite.config to import markdown files
        let markdown: string;
        
        try {
          // Dynamic import of the markdown file
          const module = await import(`./content/${feature}/${activeTutorialId}.md`);
          markdown = module.default;
        } catch (importError) {
          console.error(`Failed to import tutorial: ${feature}/${activeTutorialId}.md`, importError);
          throw new Error(`Tutorial not found: ${activeTutorialId}`);
        }
        
        // Parse frontmatter
        const { frontmatter, content } = parseFrontmatter(markdown);
        
        // Handle icon creation
        let iconElement: ReactNode = null;
        if (frontmatter.iconName && ICON_MAP[frontmatter.iconName]) {
          const IconComponent = ICON_MAP[frontmatter.iconName];
          iconElement = <IconComponent className="h-8 w-8" />;
        }
        
        // Create tutorial object
        setTutorial({
          title: frontmatter.title,
          icon: iconElement,
          content: (
            <div className="space-y-4">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSanitize]}
                components={{
                  p: ({ node, ...props }) => <p className="text-gray-700" {...props} />,
                  strong: ({ node, ...props }) => <span className="font-medium" {...props} />,
                  em: ({ node, ...props }) => <span className="italic text-amber-600" {...props} />,
                  ul: ({ node, ...props }) => <ul className="list-disc pl-6 space-y-2" {...props} />,
                  ol: ({ node, ...props }) => <ol className="list-decimal pl-6 space-y-2" {...props} />,
                  li: ({ node, ...props }) => <li className="mb-1" {...props} />
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )
        });
      } catch (err) {
        console.error('Error loading tutorial:', err);
        setError(err instanceof Error ? err : new Error('Failed to load tutorial'));
        setTutorial(null);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadTutorial();
  }, [feature, activeTutorialId]);
  
  // Select a tutorial by ID
  const selectTutorial = (id: string) => {
    setActiveTutorialId(id);
  };
  
  // Clear the active tutorial
  const clearTutorial = () => {
    setActiveTutorialId(null);
  };
  
  return {
    topics,
    activeTutorial: tutorial,
    isLoading,
    error,
    selectTutorial,
    clearTutorial
  };
}

/**
 * Helper function to parse frontmatter from markdown
 */
function parseFrontmatter(markdown: string): { 
  frontmatter: { title: string; iconName?: string }; 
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