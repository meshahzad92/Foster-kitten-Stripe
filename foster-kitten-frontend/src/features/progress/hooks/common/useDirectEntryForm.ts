/**
 * File: useDirectEntryForm.ts
 * Path: src/features/progress/hooks/common
 */

import { useState, useCallback } from 'react';
import type { ProgressEntryUI } from '@/types/core/progress';

export interface DirectEntryFormOptions {
  onStartEdit?: () => void;
  onFinishEdit?: () => void;
  validateForm?: (entry: ProgressEntryUI) => string | null;
}

/**
 * Simplified hook for direct entry forms (Material UI forms that manage their own UI)
 * This replaces the complex EntryForm wrapper logic with simpler state management
 */
export function useDirectEntryForm<T extends ProgressEntryUI>(
  entry: T,
  onUpdate: (updates: Partial<T>) => void,
  onDelete: () => void,
  isEditing: boolean,
  options?: DirectEntryFormOptions
) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  /**
   * Handle done action - validates and saves the entry
   */
  const handleDone = useCallback(() => {
    // Validation is handled by the individual forms
    const updates: Partial<T> = {
      ...entry,
      isNew: false
    } as Partial<T>;
    
    onUpdate(updates);
    
    if (options?.onFinishEdit) {
      options.onFinishEdit();
    }
  }, [entry, onUpdate, options]);

  /**
   * Handle cancel/delete action for new vs existing entries
   */
  const handleCancel = useCallback(() => {
    if (entry.isNew) {
      // For new entries, mark as removed and finish editing
      onUpdate({ ...entry, isRemoved: true } as Partial<T>);
      if (options?.onFinishEdit) {
        options.onFinishEdit();
      }
    } else {
      // For existing entries, show delete confirmation
      setShowDeleteDialog(true);
    }
  }, [entry, onUpdate, options]);

  /**
   * Confirm delete action
   */
  const handleConfirmDelete = useCallback(() => {
    setShowDeleteDialog(false);
    onDelete();
  }, [onDelete]);

  /**
   * Cancel delete action
   */
  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
  }, []);

  return {
    // State
    showDeleteDialog,
    
    // Setters
    setShowDeleteDialog,
    
    // Handlers
    handleDone,
    handleCancel,
    handleConfirmDelete,
    handleCancelDelete
  };
}