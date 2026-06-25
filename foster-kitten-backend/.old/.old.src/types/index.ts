/**
 * File: index.ts
 * Path: src/types
 */

// src/types/index.ts

// Auth types
export * from './auth';

// Page-related types
export * from './pages';

// Core domain types
export * from './core/patient';
export * from './core/progress';

// Component types
export * from './components/common.types';
export type { EntryFormProps as FormsEntryFormProps } from './components/forms.types';
export * from './components/popup.types';
export * from './components/headers.types';

// Firebase and shared types
export * from './firebase';
export * from './shared/responses';

// Note: ExtendedPageType and HomePageProps have been moved to ./pages/index.ts
// If you need to import them, import from '@/types/pages' instead