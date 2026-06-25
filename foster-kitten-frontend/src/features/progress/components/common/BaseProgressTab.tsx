/**
 * File: BaseProgressTab.tsx
 * Path: src/features/progress/components/common
 */

// src/features/progress/components/BaseProgressTab.tsx
import React, { useState, useCallback } from 'react';
import { getDisplayOrder } from '@/features/progress/utils/common/tabUtils';
import type { ProgressEntryUI, ProgressTabType } from '@/types/core/progress';
import ConsolidatedTabWrapper from '@/features/progress/components/common/ConsolidatedTabWrapper';

interface BaseProgressTabProps {
  entries: ProgressEntryUI[];
  onUpdateEntry: (entryId: string, updates: Partial<ProgressEntryUI>) => void;
  onDeleteEntry: (entryId: string) => void;
  isDeleting: boolean;
  children: (props: {
    displayEntries: ProgressEntryUI[];
    editingEntryId: string | null;
    onStartEdit: (id: string) => void;
    onFinishEdit: () => void;
    isDeleting: boolean;
  }) => React.ReactNode;
  tabType: ProgressTabType;
  isLoading?: boolean;
  onAddEntry?: () => void;
}

export const BaseProgressTab: React.FC<BaseProgressTabProps> = ({
  entries,
  onUpdateEntry,
  onDeleteEntry,
  isDeleting,
  children,
  tabType,
  isLoading = false,
  onAddEntry
}) => {
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  // Use refs to prevent re-entrancy issues
  const isSettingEditingRef = React.useRef(false);
  
  const handleStartEdit = useCallback((entryId: string) => {
    if (isSettingEditingRef.current) return;
    
    isSettingEditingRef.current = true;
    setEditingEntryId(entryId);
    
    // Reset flag after a delay
    setTimeout(() => {
      isSettingEditingRef.current = false;
    }, 50);
  }, []);

  const handleFinishEdit = useCallback(() => {
    if (isSettingEditingRef.current) return;
    
    isSettingEditingRef.current = true;
    
    // Check if current editing entry is a new/temporary entry
    const currentEditingId = editingEntryId;
    const isNewEntry = currentEditingId && entries.find(e => e.id === currentEditingId && e.isNew);
    
    // Remove new/temporary entries from the display when cancel is clicked
    if (isNewEntry) {
      // For new entries, we need to filter them out of the entries we display
      // This doesn't modify the underlying entries array, just what we show
      onUpdateEntry(currentEditingId, { isRemoved: true });
    }
    
    setEditingEntryId(null);
    
    // Reset flag after a delay
    setTimeout(() => {
      isSettingEditingRef.current = false;
    }, 50);
  }, [editingEntryId, entries, onUpdateEntry]);

  const displayEntries = getDisplayOrder(entries, editingEntryId);

  return (
    <ConsolidatedTabWrapper
      entries={entries}
      tabType={tabType}
      isLoading={isLoading}
      onAddEntry={onAddEntry}
    >
      {children({
        displayEntries,
        editingEntryId,
        onStartEdit: handleStartEdit,
        onFinishEdit: handleFinishEdit,
        isDeleting
      })}
    </ConsolidatedTabWrapper>
  );
};