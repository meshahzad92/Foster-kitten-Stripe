/**
 * File: useTutorial.tsx
 * Path: src/tutorials
 */

// src/tutorials/useTutorial.tsx
import React, { useState, useEffect, useMemo, ReactNode } from 'react';
import { createLazyMarkdownViewer } from '@/components/common/markdown/MarkdownViewerLazy';
import {
  MenuBook,
  Scale,
  Description,
  Pets,
  Edit,
  BarChart,
  NoteAdd,
  Assignment,
  Info,
  DeviceThermostat,
  Warning,
  Calculate,
  Schedule,
  FileUpload,
  Favorite,
  Home,
  Login,
  Settings,
  Person,
  Event,
  CheckCircle,
  Cancel,
  Error as ErrorIcon,
  ArrowForward,
  Add,
  PlayArrow
} from '@mui/icons-material';
import { Button } from '@mui/material';
import { 
  TutorialFeature, 
  TutorialTopic, 
  Tutorial,
  getContextTopics 
} from './types';
import TourButton from '@/components/common/tutorial/TourButton';

// Map of icon names to Material-UI icon components
const ICON_MAP: Record<string, any> = {
  Logs: Favorite,
  Scale: Scale,
  FileText: Description,
  Cat: Pets,
  Edit2: Edit,
  BarChart2: BarChart,
  ClipboardPlus: NoteAdd,
  Clipboard: Assignment,
  Info: Info,
  Thermometer: DeviceThermostat,
  AlertTriangle: Warning,
  Calculator: Calculate,
  Clock: Schedule,
  FileInput: FileUpload,
  Heart: Favorite,
  Home: Home,
  LogIn: Login,
  Settings: Settings,
  User: Person,
  Calendar: Event,
  CheckCircle: CheckCircle,
  XCircle: Cancel,
  AlertCircle: ErrorIcon,
  ArrowRight: ArrowForward,
  Plus: Pets,
  Tour: ArrowForward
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
 * Replaces icon placeholders in text with Material-UI icons
 * Format: [icon:IconName]
 */
const replaceIconPlaceholders = (text: string): (string | JSX.Element)[] => {
  if (!text.includes('🔸')) {
    return [text];
  }

  const parts: (string | JSX.Element)[] = [];
  const regex = /🔸([A-Za-z0-9]+)🔸/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    // Add the icon
    const iconName = match[1];
    if (ICON_MAP[iconName]) {
      const Icon = ICON_MAP[iconName];
      parts.push(
        <Icon
          key={`icon-${match.index}`}
          sx={{
            display: 'inline-block',
            fontSize: '1.25rem',
            verticalAlign: 'text-top',
            mx: 0.5,
            color: 'primary.800'
          }}
        />
      );
    } else {
      // If icon not found, just add the original text
      parts.push(match[0]);
    }

    lastIndex = regex.lastIndex;
  }

  // Add any remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
};

/**
 * Processes highlight blocks and custom elements in markdown content
 * Format: :::highlight-black or :::highlight-primary or :::tour-button
 */
const processHighlightBlocks = (content: string): string => {
  // Replace tour button blocks
  content = content.replace(
    /:::tour-button\s*\n([\s\S]*?)\n:::/g,
    (match, text) => {
      return `<div data-tour-button="true">${text.trim()}</div>`;
    }
  );
  
  // Replace highlight blocks with custom HTML divs
  return content.replace(
    /:::highlight-(\w+)\s*\n([\s\S]*?)\n:::/g,
    (match, colorType, text) => {
      return `<div data-highlight="${colorType}">${text.trim()}</div>`;
    }
  );
};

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
        
        // Process highlight blocks in content
        let processedContent = processHighlightBlocks(content);
        
        // Replace icon placeholders with a simple marker that we can process in components
        processedContent = processedContent.replace(
          /\[icon:([A-Za-z0-9]+)\]/g,
          '🔸$1🔸'
        );
        
        // Handle icon creation
        let iconElement: ReactNode = null;
        if (frontmatter.iconName && ICON_MAP[frontmatter.iconName]) {
          const IconComponent = ICON_MAP[frontmatter.iconName];
          iconElement = <IconComponent className="h-8 w-8 text-primary-800" />;
        }
        
        // Create lazy markdown viewer
        const LazyMarkdownViewer = createLazyMarkdownViewer();
        
        // Create tutorial object
        setTutorial({
          title: frontmatter.title,
          icon: iconElement,
          content: (
            <div className="space-y-4">
              <LazyMarkdownViewer
                content={processedContent}
                components={{
                  p: ({ node, children, ...props }) => {
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                      
                    return (
                      <p className="text-neutral-700 leading-relaxed mb-4" {...props}>
                        {processedChildren}
                      </p>
                    );
                  },
                  strong: ({ node, children, ...props }) => {
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                      
                    return (
                      <span className="font-semibold text-neutral-800" {...props}>
                        {processedChildren}
                      </span>
                    );
                  },
                  em: ({ node, ...props }) => (
                    <span className="italic text-neutral-600" {...props} />
                  ),
                  ul: ({ node, children, className, ...props }) => {
                    // Determine if this is a nested list
                    const isNested = className?.includes('nested');
                    
                    return (
                      <ul 
                        className={`
                          ${isNested 
                            ? 'list-disc pl-6 space-y-1.5 mt-2 mb-1 nested' 
                            : 'list-disc pl-8 space-y-2 my-4 bg-neutral-50/50 py-3 px-4 rounded-md border-l-2 border-neutral-200'
                          }
                        `}
                        {...props}
                      >
                        {children}
                      </ul>
                    );
                  },
                  ol: ({ node, children, className, ...props }) => {
                    // Determine if this is a nested list
                    const isNested = className?.includes('nested');
                    
                    return (
                      <ol 
                        className={`
                          ${isNested 
                            ? 'list-decimal pl-6 space-y-1.5 mt-2 mb-1 nested' 
                            : 'list-decimal pl-8 space-y-2 my-4 bg-neutral-50/50 py-3 px-4 rounded-md border-l-2 border-neutral-200'
                          }
                        `}
                        {...props}
                      >
                        {children}
                      </ol>
                    );
                  },
                  li: ({ node, children, ...props }) => {
                    // Check if this list item contains a nested list
                    let containsNestedList = false;
                    
                    React.Children.forEach(children as React.ReactNode, child => {
                      if (React.isValidElement(child) && 
                          (child.type === 'ul' || child.type === 'ol')) {
                        containsNestedList = true;
                      }
                    });
                    
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                    
                    return (
                      <li 
                        className={`mb-${containsNestedList ? '3' : '2.5'} pl-1.5`} 
                        {...props}
                      >
                        {processedChildren}
                      </li>
                    );
                  },
                  h3: ({ node, children, ...props }) => {
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                      
                    return (
                      <h3 className="text-neutral-800 font-semibold text-xl mt-8 mb-4" {...props}>
                        {processedChildren}
                      </h3>
                    );
                  },
                  h4: ({ node, children, ...props }) => {
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                      
                    return (
                      <h4 className="text-neutral-800 font-medium text-lg mt-6 mb-3 border-b border-neutral-200 pb-1" {...props}>
                        {processedChildren}
                      </h4>
                    );
                  },
                  h5: ({ node, children, ...props }) => {
                    // Process icon placeholders in text
                    const processedChildren = React.Children.map(
                      children as React.ReactNode, 
                      child => {
                        if (typeof child === 'string') {
                          return replaceIconPlaceholders(child);
                        }
                        return child;
                      }
                    );
                      
                    return (
                      <h5 className="text-neutral-800 font-medium text-base mt-5 mb-2" {...props}>
                        {processedChildren}
                      </h5>
                    );
                  },
                  div: ({ node, children, ...props }) => {
                    // Check if this is a tour button
                    if (props['data-tour-button'] === 'true') {
                      return <TourButton>{children}</TourButton>;
                    }
                    // Default div rendering
                    return <div {...props}>{children}</div>;
                  }
                }}
              />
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