/**
 * File: TabNavigation.tsx
 * Path: src/features/analytics/components/navigation
 */

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { TabType } from '@/features/analytics/types/components';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ 
  activeTab, 
  onTabChange
}) => (
  <div className="mb-6">
    <Tabs 
      value={activeTab} 
      onValueChange={(value) => onTabChange(value as TabType)}
      className="w-full"
    >
      <TabsList className={cn(
        "w-full grid grid-cols-3 h-12",
        "bg-purple-50/50 dark:bg-purple-900/20" // Purple-colored background
      )}>
        <TabsTrigger 
          value="weight" 
          className={cn(
            "font-medium",
            "data-[state=active]:bg-purple-100/70 dark:data-[state=active]:bg-purple-900/30", 
            "data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-300",
            "data-[state=active]:shadow-[inset_0_-2px_0_0_rgb(126,34,206)]" // Purple-colored underline effect
          )}
        >
          Weight
        </TabsTrigger>
        <TabsTrigger 
          value="stool" 
          className={cn(
            "font-medium",
            "data-[state=active]:bg-purple-100/70 dark:data-[state=active]:bg-purple-900/30", 
            "data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-300",
            "data-[state=active]:shadow-[inset_0_-2px_0_0_rgb(126,34,206)]" // Purple-colored underline effect
          )}
        >
          Stool
        </TabsTrigger>
        <TabsTrigger 
          value="uri" 
          className={cn(
            "font-medium",
            "data-[state=active]:bg-purple-100/70 dark:data-[state=active]:bg-purple-900/30", 
            "data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-300",
            "data-[state=active]:shadow-[inset_0_-2px_0_0_rgb(126,34,206)]" // Purple-colored underline effect
          )}
        >
          URI
        </TabsTrigger>
      </TabsList>
    </Tabs>
  </div>
);

export default TabNavigation;