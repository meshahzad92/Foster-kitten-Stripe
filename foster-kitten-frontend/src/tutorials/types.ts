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
export type TutorialFeature = 'progress' | 'analytics' | 'patients' | 'home';

/**
 * Context definitions for filtering tutorials
 */
export type ProgressContext = 'growth' | 'stool' | 'uri';
export type AnalyticsContext = 'weight' | 'stool' | 'quality';
export type PatientsContext = 'records' | 'manage';

/**
 * Topic data for each feature
 */
export const TUTORIAL_TOPICS: Record<TutorialFeature, TutorialTopic[]> = {
  progress: [
    { id: 'add-kitten', title: 'Kitten Selector' },
    { id: 'kitten-logs', title: 'Intro to Logs' },
    //{ id: 'creating-entries', title: 'Enter Logs' },
    { id: 'weight-entry', title: 'Log Weight' },
    { id: 'stool-entry', title: 'Log Stool' },
    { id: 'uri-entry', title: 'Log URI' },
    { id: 'editing-entries', title: 'Edit Logs' }
    //{ id: 'reading-data', title: 'Understand the Data' },
  ],
  analytics: [
    { id: 'kitten-analytics', title: 'Kitten Analytics' },
    { id: 'data-quality', title: 'Data Quality' },
    { id: 'weight-trends', title: 'Weight Trends' },
    { id: 'stool-trends', title: 'Stool Trends' },
    { id: 'uri-trends', title: 'URI Trends' },
    { id: 'uri-charts', title: 'URI Charts & Legend' },
   // { id: 'notifications', title: 'Understanding Notifications' },
   // { id: 'weight-notifications', title: 'Understanding Weight Notifications' },
  ],
  patients: [
    { id: 'overview', title: 'Patient Records Overview' },
    { id: 'entering-diagnoses', title: 'Entering Diagnoses' },
    { id: 'patient-statuses', title: 'Patient Statuses' },
    { id: 'bulk-operations', title: 'Bulk Actions' }
  ],
  home: [
    { id: 'welcome', title: 'Welcome to Foster Kitten' },
    { id: 'best-performance', title: 'Best Performance' },
    { id: 'quick-start', title: 'Quick Start' },
    { id: 'thimble', title: 'Thimble' },
    { id: 'take-tour', title: 'Take a Tour' }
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
  
  // Show all analytics tutorials regardless of tab context
  if (feature === 'analytics') {
    return TUTORIAL_TOPICS.analytics;
  }

  // Filter topics based on context for Patients feature.
  if (feature === 'patients') {
    if (context === 'records') {
      return TUTORIAL_TOPICS.patients.filter(
        topic => ['overview', 'creating-records', 'record-details', 'archiving'].includes(topic.id)
      );
    } else if (context === 'manage') {
      return TUTORIAL_TOPICS.patients.filter(
        topic => ['overview', 'bulk-operations', 'archiving'].includes(topic.id)
      );
    }
  }
  
  // Default to all topics
  return TUTORIAL_TOPICS[feature];
}