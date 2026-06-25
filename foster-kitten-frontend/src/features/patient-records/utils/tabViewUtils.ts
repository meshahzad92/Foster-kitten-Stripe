/**
 * File: tabViewUtils.ts
 * Path: src/features/patient-records/utils
 */

import { TabConfig } from '../types/tabNavigationTypes';

// Key for storing selected tab in localStorage
const LOCAL_STORAGE_TAB_KEY = 'patientRecords.selectedTab';

/**
 * Save the selected tab to localStorage
 */
export const saveSelectedTab = (tabId: string): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_TAB_KEY, tabId);
  } catch (e) {
    console.warn('Failed to save tab selection to localStorage', e);
  }
};

/**
 * Load the selected tab from localStorage
 */
export const loadSelectedTab = (): string | null => {
  try {
    return localStorage.getItem(LOCAL_STORAGE_TAB_KEY);
  } catch (e) {
    console.warn('Failed to load tab selection from localStorage', e);
    return null;
  }
};

/**
 * Update URL with tab parameter
 */
export const updateUrlWithTab = (tabId: string): void => {
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.history.replaceState({}, '', url.toString());
  }
};

/**
 * Get tab from URL parameter
 */
export const getTabFromUrl = (): string | null => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab');
  }
  return null;
};

/**
 * Default tab configurations for the patient record page
 */
export const DEFAULT_TABS: TabConfig[] = [
  { 
    id: 'info',
    label: 'Information',
    icon: 'Info',
    description: 'Basic patient information',
    order: 10
  },
  { 
    id: 'status',
    label: 'Status',
    icon: 'Activity', 
    description: 'Current patient status and discharge information',
    order: 20
  },
  { 
    id: 'diagnosis',
    label: 'Diagnoses',
    icon: 'Stethoscope', 
    description: 'Medical diagnoses and observations',
    order: 30
  },
  /* Temporarily commented out during implementation phase
  { 
    id: 'medications',
    label: 'Medications',
    icon: 'Pill', 
    description: 'Current and past medications',
    order: 40
  },
  { 
    id: 'treatments',
    label: 'Treatments',
    icon: 'ClipboardList', 
    description: 'Treatment protocols and care plans',
    order: 50
  },
  */
  { 
    id: 'photo',
    label: 'Photos',
    icon: 'Image',
    description: 'Patient photos and images',
    order: 60
  }
];

/**
 * Get the initial tab to display based on URL params, local storage, or default
 */
export const getInitialTab = (defaultTabId: string = 'info'): string => {
  // First try URL params
  const tabFromUrl = getTabFromUrl();
  if (tabFromUrl) return tabFromUrl;
  
  // Then try localStorage
  const lastTab = loadSelectedTab();
  if (lastTab) return lastTab;
  
  // Fall back to default
  return defaultTabId;
};

/**
 * Find a tab by ID from a list of tabs
 */
export const findTabById = (tabId: string, tabs: TabConfig[]): TabConfig | undefined => {
  return tabs.find(tab => tab.id === tabId);
};

/**
 * Sort tabs by their order property
 */
export const sortTabs = (tabs: TabConfig[]): TabConfig[] => {
  return [...tabs].sort((a, b) => {
    const orderA = a.order || 100;
    const orderB = b.order || 100;
    return orderA - orderB;
  });
};

/**
 * Scroll to a tab
 */
export const scrollToTab = (tabId: string) => {
  setTimeout(() => {
    const element = document.getElementById(`tab-${tabId}`);
    if (element) {
      // Get the parent scroll container
      const container = element.closest('.tab-scroll-container');
      if (container) {
        // Calculate the scroll position to center the tab
        const containerRect = container.getBoundingClientRect();
        const tabRect = element.getBoundingClientRect();
        const scrollLeft = tabRect.left - containerRect.left - (containerRect.width / 2) + (tabRect.width / 2);
        
        container.scrollLeft += scrollLeft;
      }
    }
  }, 100);
};