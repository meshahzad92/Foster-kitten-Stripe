/**
 * File: ConsolidatedTabWrapper.tsx
 * Path: src/features/progress/components/common
 */

// src/features/progress/components/ConsolidatedTabWrapper.tsx

import React, { useState, useEffect } from 'react';
import { Scale, FileText, Thermometer } from 'lucide-react';
import type { ProgressEntryUI, ProgressTabType } from '@/types/core/progress';
import EmptyStateMessage from '@/components/common/ui/EmptyStateMessage';

interface ConsolidatedTabWrapperProps {
  children: React.ReactNode;
  entries: ProgressEntryUI[];
  tabType: ProgressTabType;
  isLoading: boolean;
  onAddEntry?: () => void;
}

/**
 * A consistent wrapper component for all progress tabs
 * Ensures consistent layout, loading states, and empty states
 */
const ConsolidatedTabWrapper: React.FC<ConsolidatedTabWrapperProps> = ({ 
  children, 
  entries, 
  tabType, 
  isLoading,
  onAddEntry
}) => {
  // Add state to track when to show the empty state message
  const [showEmptyMessage, setShowEmptyMessage] = useState(false);
  
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    // Only show the empty message after a delay and if we're sure there are no entries
    if (!isLoading && entries.length === 0) {
      timer = setTimeout(() => {
        setShowEmptyMessage(true);
      }, 1000); // 1 second delay
    } else {
      setShowEmptyMessage(false);
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoading, entries.length]);

  // If loading, show a basic structure instead of nothing
  if (isLoading) {
    return (
      <div className="min-h-[200px] flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  // Only show empty state message after the delay
  if (entries.length === 0) {
    // If not ready to show message yet, return null
    if (!showEmptyMessage) {
      return null;
    }
    
    const getEmptyStateContent = () => {
      switch (tabType) {
        case 'growth':
          return {
            title: 'No Weight Records Yet',
            message: 'Track your kitten\'s growth by adding weight entries.',
            icon: <Scale className="h-8 w-8" />
          };
        case 'stool':
          return {
            title: 'No Stool Records Yet',
            message: 'Keep track of your kitten\'s digestive health by recording stool observations.',
            icon: <FileText className="h-8 w-8" />
          };
        case 'uri':
          return {
            title: 'No URI Records Yet',
            message: 'Track your kitten\'s upper respiratory infection symptoms.',
            icon: <Thermometer className="h-8 w-8" />
          };
        default:
          return {
            title: 'No Entries Yet',
            message: 'Get started by adding your first entry.',
            icon: <FileText className="h-8 w-8" />
          };
      }
    };

    const content = getEmptyStateContent();

    return (
      <EmptyStateMessage
        title={content.title}
        message={content.message}
        actionText="Add Entry"
        onAction={onAddEntry}
        icon={content.icon}
      />
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      {children || (
        <div className="min-h-[200px] flex items-center justify-center">
          <div className="text-gray-400">No content to display</div>
        </div>
      )}
    </div>
  );
};

export default ConsolidatedTabWrapper;