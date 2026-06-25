/**
 * File: types.ts
 * Path: src/tutorials
 */

// src/tutorials/types.ts
import { ReactNode } from 'react';

/**
 * Tutorial topic definition
 */
export interface TutorialTopic {
  id: string;
  title: string;
}

/**
 * Tutorial content structure compatible with TutorialContent component
 */
export interface Tutorial {
  title: string;
  icon?: ReactNode | null;
  content: ReactNode;
}

/**
 * Feature definitions
 */
export type TutorialFeature = 'progress' | 'analytics';

/**
 * Context definitions for filtering tutorials
 */
export type ProgressContext = 'growth' | 'stool' | 'uri';
export type AnalyticsContext = 'weight' | 'stool' | 'quality';

/**
 * Topic data for each feature
 */
export const TUTORIAL_TOPICS: Record<TutorialFeature, TutorialTopic[]> = {
  progress: [
    { id: 'kitten-logs', title: 'Intro to Kitten Logs' },
    { id: 'creating-entries', title: 'Create Entries' },
    { id: 'editing-entries', title: 'Edit or Delete Entries' },
    { id: 'weight-entry', title: 'Create Weight Entries' },
    { id: 'stool-entry', title: 'Create Stool Entries' },
    { id: 'uri-entry', title: 'Create URI Entries' },
    //{ id: 'reading-data', title: 'Understand the Data' },
    { id: 'add-kitten', title: 'Add a New Kitten' }
  ],
  analytics: [
    { id: 'kitten-analytics', title: 'Kitten Analytics' },
    { id: 'data-quality', title: 'Data Quality' },
    { id: 'weight-trends', title: 'Weight Trends' },
    { id: 'stool-trends', title: 'Stool Trends' },
   // { id: 'notifications', title: 'Understanding Notifications' },
   // { id: 'weight-notifications', title: 'Understanding Weight Notifications' },

  ]
};

/**
 * Context-specific topic filtering
 */
export function getContextTopics(
  feature: TutorialFeature,
  context?: string
): TutorialTopic[] {
  // Return all topics if no context provided
  if (!context) {
    return TUTORIAL_TOPICS[feature];
  }
  
  // Filter topics based on context for Progress feature. Currently, no filtering is happening. 
  // The architecture is in place to allow for filtering, but the data is not yet filtered.
  //  This is a placeholder for future development. Filtering may be valuable for more specialized, contextual info.
  if (feature === 'progress') {
    if (context === 'growth') {
      return TUTORIAL_TOPICS.progress.filter(
        topic => ['kitten-logs', 'creating-entries', 'editing-entries', 'weight-entry', 'stool-entry', 'uri-entry', 'add-kitten'].includes(topic.id)
      );
    } else if (context === 'stool') {
      return TUTORIAL_TOPICS.progress.filter(
        topic => ['kitten-logs', 'creating-entries', 'editing-entries', 'weight-entry', 'stool-entry', 'uri-entry', 'add-kitten'].includes(topic.id)
      );
    } else if (context === 'uri') {
      return TUTORIAL_TOPICS.progress.filter(
        topic => ['kitten-logs', 'creating-entries', 'editing-entries', 'weight-entry', 'stool-entry', 'uri-entry', 'add-kitten'].includes(topic.id)
      );
    }
  }
  
  // Filter topics based on context for Analytics feature.
  if (feature === 'analytics') {
    if (context === 'weight') {
      return TUTORIAL_TOPICS.analytics.filter(
        topic => ['kitten-analytics', 'data-quality', 'weight-trends', 'stool-trends'].includes(topic.id)
      );
    } else if (context === 'stool') {
      return TUTORIAL_TOPICS.analytics.filter(
        topic => ['kitten-analytics', 'data-quality', 'weight-trends', 'stool-trends'].includes(topic.id)
      );
    } else if (context === 'uri') {
      return TUTORIAL_TOPICS.analytics.filter(
        topic => ['kitten-analytics', 'data-quality', 'weight-trends', 'stool-trends'].includes(topic.id)
      );
    }
  }

  
  // Default to all topics
  return TUTORIAL_TOPICS[feature];
}