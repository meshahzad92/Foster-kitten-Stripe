/**
 * File: routes.ts
 * Path: src/constants
 */

// src/constants/routes.ts

/**
 * Application route constants
 * Using constants prevents typos and allows for centralized route management
 */

export const ROUTES = {
  // Public routes
  HOME: '/',
  AUTH: '/auth',
  FORGOT_PASSWORD: '/forgot-password',
  TERMS: '/terms',
  PRIVACY: '/privacy',
  OUR_STORY: '/our-story',
  
  // Protected routes
  DASHBOARD: '/home',
  PROGRESS: '/progress',
  ANALYTICS: '/analytics',
  PROFILE: '/profile',
  ACCOUNT: '/account',
  
  // Subscription routes
  SUBSCRIPTION: {
    MAIN: '/subscription',
    PLANS: '/plans',
    SUCCESS: '/subscription/success',
    CANCEL: '/subscription/cancel'
  },
  
  // Patient routes with nested structure
  PATIENTS: {
    ROOT: '/patients',
    // These are for use in the main router
    ALL: '/patients/*',
    
    // These are for use in the nested PatientRecordRouter
    // (paths relative to the parent route)
    NESTED: {
      DEFAULT: '/',
      RECORDS: '/records',
      NEW_RECORD: '/records/new',
      DETAIL: '/records/:id',
      MANAGE: '/manage',
    },
    
    // These are full paths (for navigation from anywhere)
    FULL: {
      RECORDS: '/patients/records',
      NEW_RECORD: '/patients/records/new',
      DETAIL: '/patients/records/:id',
    }
  }
};

// Helper to generate dynamic routes (e.g., for patient details)
export const generatePatientDetailRoute = (patientId: string) => 
  ROUTES.PATIENTS.FULL.DETAIL.replace(':id', patientId);