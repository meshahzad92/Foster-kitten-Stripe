/**
 * File: useTabNavigation.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  DEFAULT_TABS,
  getInitialTab, 
  saveSelectedTab, 
  updateUrlWithTab,
  sortTabs 
} from '../utils/tabViewUtils';
import { UseTabNavigationResult, TabConfig } from '../types/tabNavigationTypes';

interface UseTabNavigationOptions {
  /**
   * The default tab ID to show if no tab is selected
   */
  defaultTabId?: string;
  
  /**
   * Option to disable persisting tab selection in localStorage
   */
  disablePersistence?: boolean;
  
  /**
   * Option to disable updating URL with tab parameter
   */
  disableUrlSync?: boolean;

  /**
   * Custom tabs configuration if needed
   */
  customTabs?: TabConfig[];
}

/**
 * Hook for managing tab navigation state
 */
export const useTabNavigation = (options?: UseTabNavigationOptions): UseTabNavigationResult => {
  const { 
    defaultTabId = 'info',
    disablePersistence = false,
    disableUrlSync = false,
    customTabs
  } = options || {};
  
  const tabs = sortTabs(customTabs || DEFAULT_TABS);
  
  // Set initial tab from URL parameter, localStorage, or default
  const [activeTab, setActiveTabState] = useState<string>(() => {
    const initialTab = getInitialTab(defaultTabId);
    
    // Validate that the tab exists in our tabs list
    const tabExists = tabs.some(tab => tab.id === initialTab);
    return tabExists ? initialTab : defaultTabId;
  });
  
  // Handle tab changes with persistence and URL updates
  const setActiveTab = useCallback((tabId: string): void => {
    // Validate that the requested tab exists
    const tabExists = tabs.some(tab => tab.id === tabId);
    if (!tabExists && tabId !== 'more') {
      console.warn(`Tab "${tabId}" does not exist in the current tab configuration`);
      return;
    }
    
    setActiveTabState(tabId);
    
    // Persist selection if enabled
    if (!disablePersistence) {
      saveSelectedTab(tabId);
    }
    
    // Update URL if enabled
    if (!disableUrlSync) {
      updateUrlWithTab(tabId);
    }
    
    // Scroll tab into view for mobile
    const element = document.getElementById(`tab-${tabId}`);
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }, 10);
    }
  }, [tabs, disablePersistence, disableUrlSync]);
  
  // Handle URL changes (e.g., when user navigates with browser history)
  useEffect(() => {
    if (disableUrlSync) return;
    
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const tabFromUrl = params.get('tab');
      
      if (tabFromUrl && tabs.some(tab => tab.id === tabFromUrl) && tabFromUrl !== activeTab) {
        setActiveTabState(tabFromUrl);
      }
    };
    
    window.addEventListener('popstate', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, [activeTab, disableUrlSync, tabs]);
  
  return {
    activeTab,
    setActiveTab,
    tabs
  };
};

export default useTabNavigation;