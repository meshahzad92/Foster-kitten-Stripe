/**
 * File: tourSteps.ts
 * Path: src/features/tour
 * 
 * TOUR SYSTEM - STEP DEFINITIONS
 * 
 * This file defines all tour steps, their content, navigation targets, and UI elements.
 * 
 * Each step includes:
 * - Content and messaging
 * - Target page URLs (including query parameters for tab navigation)
 * - Element selectors for highlighting
 * - Material Design icons for visual consistency
 * - Navigation and interaction options
 * 
 * When adding new steps:
 * 1. Follow the existing pattern for consistency
 * 2. Use targetPage with query params for tab navigation (e.g., '/progress?tab=stool')
 * 3. Ensure targetElement selectors are stable and unique
 * 4. Test highlight visibility on different screen sizes
 * 
 * For detailed documentation, see: /docs/tour.md
 */

import React from 'react';
import { Scale, Biotech, Thermostat } from '@mui/icons-material';
import { TourStep } from './types';

export const TOUR_STEPS: TourStep[] = [
  // Step 1: Welcome
  {
    id: 'welcome',
    title: '🪬 Welcome to Foster Kitten!',
    content: `Use the Home screen to keep the app open without exposing kitten data. Think of it as a privacy curtain.`,
    targetPage: '/home',
    showNext: true,
    showSkip: true,
    animation: 'bounce'
  },

  // Step 2: Options
  {
    id: 'options',
    title: '⚙️ Tour Controls',
    content: `Pause the tour at anytime to explore the app with sample data and resume when you are ready. Exit anytime using the X icon.`,
    targetPage: '/home',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 3: Navigate to Logs
  {
    id: 'navigate-to-logs',
    title: '📊 Kitten Logs',
    content: `Let's go to Logs, where you record kitten health data. Outside of tour mode, use the navigation bar below to switch screens.`,
    targetPage: '/home',
    showNext: false,
    showPrevious: true,
    showSkip: true,
    animation: 'pulse'
  },

  // Step 4: Kitten Selector
  {
    id: 'kitten-selector',
    title: '🐾 Kitten Selector',
    content: `The Kitten Selector is in the upper right-hand corner. Use it to switch between existing kittens or add new kittens.`,
    targetPage: '/progress',
    targetElement: '[data-testid="patient-selector"]',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'bounce'
  },

  // Step 4: Weight Tab
  {
    id: 'weight-tab',
    title: 'Weight Tracking',
    icon: React.createElement(Scale, { sx: { fontSize: '1.5rem', color: '#9c27b0' } }),
    content: `Select the Weight tab and + Add Weight Entry to enter kitten weight. Foster kitten color codes entries to show weight changes.`,
    targetPage: '/progress?tab=growth',
    targetElement: '#tab-growth',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'pulse'
  },

  // Step 5: Stool Tab
  {
    id: 'stool-tab',
    title: 'Stool Tracking',
    icon: React.createElement(Biotech, { sx: { fontSize: '1.5rem', color: '#9c27b0' } }),
    content: `Select the Stool tab and + Add Stool Entry to enter kitten stool data. Foster Kitten color codes data to indicate healthy and unhealthy stool consistency and color.`,
    targetPage: '/progress?tab=stool',
    targetElement: '#tab-stool',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'bounce'
  },

  // Step 6: URI Tab
  {
    id: 'uri-tab',
    title: 'URI Tracking',
    icon: React.createElement(Thermostat, { sx: { fontSize: '1.5rem', color: '#9c27b0' } }),
    content: `Select the URI tab to enter upper respiratory infection (URI) symptoms and severity levels. Foster Kitten colors codes severity levels.`,
    targetPage: '/progress?tab=uri',
    targetElement: '#tab-uri',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'pulse'
  },

  // Step 7: Navigate to Analytics
  {
    id: 'navigate-to-analytics',
    title: '📈 Analytics',
    content: `Now let's see how Foster Ktiten gathers, processes, and visualizes your data for you!`,
    targetPage: '/progress',
    showNext: false,
    showPrevious: true,
    showSkip: true,
    animation: 'bounce'
  },

  // Step 8: Analytics Overview
  {
    id: 'analytics-overview',
    title: '📊 Analytics',
    content: `Using established medical models, Foster Kitten provides charts, graphs and smart notifications and alerts from your logged weight, stool, and URI data.`,
    targetPage: '/analytics',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 9: Navigate to Records
  {
    id: 'navigate-to-diagnoses',
    title: '🏥 Records',
    content: `Let's take a peek at medical records and Care Guides.`,
    targetPage: '/analytics',
    showNext: false,
    showPrevious: true,
    showSkip: true,
    animation: 'bounce'
  },

  // Step 10: Diagnoses Overview
  {
    id: 'diagnoses-overview',
    title: '📋 Records',
    content: `In the Diagnoses section of Records, you document veterinarian diagnoses and access useful Care Guides.`,
    targetPage: '/patients/records?tab=diagnosis',
    targetElement: '#tab-diagnosis',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 11: Care Guide Feature
  {
    id: 'care-guide-feature',
    title: '📚 Care Guides',
    content: `Click on Care Guide badges to open guides. Content includes Overview, Symptoms, and Care Instructions for the most common diagnoses with foster kittens.`,
    targetPage: '/patients/records',
    targetElement: '.care-guide-badge',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'pulse'
  },

  // Step 12: Data Storage
  {
    id: 'data-storage',
    title: '☁️ Data Storage',
    content: `Foster Kitten stores your data securely in the cloud using Google Firebase. You can access your account and data with any device with a browser and a connection.`,
    targetPage: '/patients/records',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 13: Privacy
  {
    id: 'privacy',
    title: '🔒 Privacy',
    content: `Foster Kitten never shares your personal data with anyone. Anonymized kitten data may be shared with researchers seeking to improve kitten care.`,
    targetPage: '/patients/records',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 14: Getting Started
  {
    id: 'getting-started',
    title: '🚀 Getting Started',
    content: `Foster Kitten is $3/month. You may un-subscribe anytime from the Account Settings page. Foster Kitten keeps your kitten data safe for when you return.`,
    targetPage: '/account',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 15: Thank You
  {
    id: 'thank-you',
    title: '💜 Thank You',
    content: `Thank you for fostering kittens. Your care is our inspiration and mission.`,
    targetPage: '/home',
    showNext: true,
    showPrevious: true,
    showSkip: true,
    animation: 'fade'
  },

  // Step 16: Tour Complete
  {
    id: 'tour-complete',
    title: '🎉 Tour Complete!',
    content: ``,
    targetPage: '/home',
    showNext: false,
    showPrevious: true,
    showSkip: false,
    animation: 'bounce'
  }
];