/**
 * File: StoolTab.tsx
 * Path: src/features/progress/tabs
 */

// src/features/progress/tabs/StoolTab.tsx

import React, { useCallback, useMemo } from 'react';
import { createUTCDate } from '@/utils/dates/dateUtils';
import { BaseProgressTab } from '@/features/progress/components/common/BaseProgressTab';
import EnhancedEntryForm from '../components/common/EntryForm';
import StoolEntryForm from '@/features/progress/components/stool/StoolEntryForm';
import type {
  StoolEntryUI,
  ProgressEntryUI
} from '@/types/core/progress';
import { isStoolEntryUI, ensureCorrectEntryType } from '../utils/common/typeUtils';

interface DateSortable {
  date: string;
  time: string;
}

function compareEntriesByDateTime(a: DateSortable, b: DateSortable): number {
  try {
    const dateA = createUTCDate(`${a.date}T${a.time || '00:00'}`);
    const dateB = createUTCDate(`${b.date}T${b.time || '00:00'}`);
    return dateB.getTime() - dateA.getTime();
  } catch (error) {
    console.error('Error comparing dates:', error);
    return 0;
  }
}

function isValidStoolEntry(entry: ProgressEntryUI): entry is StoolEntryUI {
  return isStoolEntryUI(entry);
}

interface StoolTabProps {
  entries?: ProgressEntryUI[];
  onUpdateEntry: (entryId: string, updates: Partial<ProgressEntryUI>) => void;
  onDeleteEntry: (entryId: string) => void;
  isDeleting?: boolean;
  isExpanded: (entryId: string, isNew?: boolean) => boolean;
  setExpanded: (entryId: string, expanded: boolean) => void;
  patientBirthDate: string;
  isLoading?: boolean;
  onAddEntry?: () => void;
}

const StoolTab: React.FC<StoolTabProps> = ({
  entries = [],
  onUpdateEntry,
  onDeleteEntry,
  isDeleting = false,
  isExpanded,
  setExpanded,
  patientBirthDate,
  isLoading = false,
  onAddEntry
}) => {
  const stoolEntries = useMemo(() => 
    entries
      .filter(isValidStoolEntry)
      .sort(compareEntriesByDateTime),
    [entries]
  );

  const handleEntryUpdate = useCallback((
    entryId: string,
    updates: Partial<ProgressEntryUI>
  ) => {
    // Ensure we have the right type for stool entries
    const typedUpdates = ensureCorrectEntryType<StoolEntryUI>(updates, 'stool');
    onUpdateEntry(entryId, typedUpdates);
  }, [onUpdateEntry]);

  const renderEntry = useCallback((
    entry: ProgressEntryUI,
    editingEntryId: string | null,
    onStartEdit: (id: string) => void,
    onFinishEdit: () => void
  ) => {
    // Make sure we're dealing with a stool entry
    if (!isStoolEntryUI(entry)) {
      console.warn('Invalid entry type in StoolTab renderEntry');
      return null; // Skip rendering if not a stool entry
    }
    
    // Create a unique key that changes when edit state changes for correct remounting
    const key = `${entry.id || 'temp'}-${editingEntryId === entry.id ? 'editing' : 'view'}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const isEditing = entry.id === editingEntryId || Boolean(entry.isNew);
    
    return (
      <EnhancedEntryForm
        key={key}
        entry={entry}
        entries={stoolEntries}
        onUpdate={(updates) => handleEntryUpdate(entry.id!, updates)}
        onDelete={() => onDeleteEntry(entry.id!)}
        isDeleting={isDeleting}
        isEditing={isEditing}
        onStartEdit={() => onStartEdit(entry.id!)}
        onFinishEdit={onFinishEdit}
        isExpanded={isExpanded(entry.id!, Boolean(entry.isNew))}
        setExpanded={(expanded) => setExpanded(entry.id!, expanded)}
        className=""
      >
        {(isEditing) => (
          <StoolEntryForm
            entry={entry}
            isEditing={isEditing}
            onUpdateEntry={(updates) => handleEntryUpdate(entry.id!, updates)}
            patientBirthDate={patientBirthDate}
          />
        )}
      </EnhancedEntryForm>
    );
  }, [stoolEntries, handleEntryUpdate, onDeleteEntry, isDeleting, patientBirthDate, isExpanded, setExpanded]);

  return (
    <BaseProgressTab
      entries={stoolEntries}
      onUpdateEntry={onUpdateEntry}
      onDeleteEntry={onDeleteEntry}
      isDeleting={isDeleting}
      tabType="stool"
      isLoading={isLoading}
      onAddEntry={onAddEntry}
    >
      {({ displayEntries, editingEntryId, onStartEdit, onFinishEdit }) => (
        <div className="space-y-2 sm:space-y-3">
          {displayEntries.map(entry => 
            renderEntry(entry, editingEntryId, onStartEdit, onFinishEdit)
          )}
        </div>
      )}
    </BaseProgressTab>
  );
};

export default React.memo(StoolTab);