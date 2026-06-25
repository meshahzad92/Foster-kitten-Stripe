/**
 * File: TabNavigation.tsx
 * Path: src/features/progress/components/common
 */

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { ProgressTabType } from '@/types/core/progress';

interface TabNavigationProps {
  activeTab: ProgressTabType;
  onTabChange: (tab: ProgressTabType) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ 
  activeTab, 
  onTabChange
}) => (
  <Tabs 
    value={activeTab} 
    onValueChange={(value) => onTabChange(value as ProgressTabType)}
    className="w-full"
  >
    <TabsList className={cn(
      "w-full grid grid-cols-3 h-12",
      "bg-purple-50/50 dark:bg-purple-900/20" // Purple-colored background
    )}>
      <TabsTrigger 
        value="growth" 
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
);

export default TabNavigation;