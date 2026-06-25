/**
 * File: tabNavigationTypes.ts
 * Path: src/features/patient-records/types
 */

import { ReactNode } from 'react';

/**
 * Tab configuration
 */
export interface TabConfig {
  id: string;
  label: string;
  icon: string; // Name of Lucide icon
  description?: string;
  order?: number;
  disabled?: boolean;
}

/**
 * Tab item with rendered icon component
 */
export interface TabItem extends TabConfig {
  iconComponent?: ReactNode;
}

/**
 * Props for the tab navigation component
 */
export interface TabNavigationProps {
  tabs: TabConfig[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

/**
 * Props for the section that contains tabs content
 */
export interface TabContentProps {
  activeTab: string;
  tabId: string;
  children: ReactNode;
}

/**
 * Props for the more sections view
 */
export interface MoreSectionsViewProps {
  tabs: TabConfig[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
}

/**
 * Hook for tab navigation
 */
export interface UseTabNavigationResult {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  tabs: TabConfig[];
}