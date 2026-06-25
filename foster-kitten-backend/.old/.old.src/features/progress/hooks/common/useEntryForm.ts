/**
 * File: useEntryForm.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/useEntryForm.ts

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ProgressEntryUI } from '@/types/core/progress';

/**
 * Options for configuring the form behavior
 */
export interface EntryFormOptions {
  isEditing?: boolean;
  onStartEdit?: () => void;
  onFinishEdit?: () => void;
  isExpanded?: boolean;
  setExpanded?: (expanded: boolean) => void;
  validateForm?: (entry: ProgressEntryUI) => string | null;
}

/**
 * Custom hook for managing entry form state and interactions
 *
 * @param entry The entry being edited
 * @param onUpdate Callback for when entry updates are ready to be saved
 * @param onDelete Callback for when entry should be deleted
 * @param options Additional configuration options
 */
export function useEntryForm(
  entry: ProgressEntryUI,
  onUpdate: (updates: Partial<ProgressEntryUI>) => void,
  onDelete: () => void,
  options?: EntryFormOptions
) {
  // Initialize with entry data or controlled values from options
  const [localEntry, setLocalEntry] = useState<ProgressEntryUI>({ ...entry });
  const [internalIsEditing, setInternalIsEditing] = useState(options?.isEditing || false);
  const [internalIsExpanded, setInternalIsExpanded] = useState(options?.isExpanded || false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);

  // Track previous external editing state to avoid infinite loops
  const prevExternalEditingRef = useRef(options?.isEditing);
  
  // Track if we've already initialized this entry
  const initializedEntryRef = useRef(false);
  
  // Reference to track if we've already called onStartEdit to prevent infinite loops
  const startEditCalledRef = useRef(false);
  
  // Track expansions to prevent infinite loops
  const expansionRef = useRef({
    lastExpanded: null as boolean | null,
    lastTime: 0
  });

  // Use a ref to avoid dependency on localEntry
  const lastEntryRef = useRef(JSON.stringify(entry));

  // Sync with external editing state
  useEffect(() => {
    if (options?.isEditing !== prevExternalEditingRef.current) {
      prevExternalEditingRef.current = options?.isEditing;
      
      if (options?.isEditing === false && internalIsEditing) {
        setInternalIsEditing(false);
      }
    }
  }, [options?.isEditing, internalIsEditing]);

  // Update local entry when prop changes
  useEffect(() => {
    const currentEntryJson = JSON.stringify(entry);
    
    // Don't update if the entry hasn't meaningfully changed
    if (currentEntryJson !== lastEntryRef.current) {
      setLocalEntry(entry);
      // Only force re-render when entry significantly changes
      setForceUpdate(prev => prev + 1);
      // Update our reference
      lastEntryRef.current = currentEntryJson;
    }
  }, [entry]);

  // Derived state
  const isEditing = options?.isEditing || internalIsEditing;
  const isExpanded = options?.isExpanded !== undefined ? options?.isExpanded : internalIsExpanded;

  /**
   * Safely set the expanded state, preventing rapid repeated calls
   */
  const setIsExpanded = useCallback((expanded: boolean) => {
    // Skip rapid repeated calls with the same value
    const now = Date.now();
    if (expansionRef.current.lastExpanded === expanded && 
        now - expansionRef.current.lastTime < 200) {
      return;
    }
    
    // Update expansion tracking
    expansionRef.current = {
      lastExpanded: expanded,
      lastTime: now
    };
    
    // Use the appropriate setter
    if (options?.setExpanded) {
      options.setExpanded(expanded);
    } else {
      setInternalIsExpanded(expanded);
    }
  }, [options]);

  /**
   * Handle edit button click
   */
  const handleEdit = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    // First set expanded state
    setIsExpanded(true);
    
    // Then handle editing state
    if (options?.onStartEdit && !startEditCalledRef.current) {
      // Set the flag before calling to prevent re-entrancy issues
      startEditCalledRef.current = true;
      options.onStartEdit();
      // Reset the flag after a short delay
      setTimeout(() => {
        startEditCalledRef.current = false;
      }, 100);
    } else if (!options?.onStartEdit) {
      setInternalIsEditing(true);
    }
  }, [options?.onStartEdit, setIsExpanded]);

  /**
   * Handle done button click
   */
  const handleDone = useCallback(() => {
    // Run validation if provided
    if (options?.validateForm) {
      const error = options.validateForm(localEntry);
      if (error) {
        setValidationError(error);
        return;
      }
    }

    // Clear any previous validation errors
    setValidationError(null);
    
    // Prepare updates to send to parent
    const updates: Partial<ProgressEntryUI> = {
      ...localEntry,
      id: localEntry.id,
      type: localEntry.type,
      patientId: localEntry.patientId,
      date: localEntry.date,
      isNew: false
    };
    
    // Set editing state to false before triggering the update
    if (!options?.onStartEdit) {
      setInternalIsEditing(false);
    }
    
    // Force re-render immediately to update the UI
    setForceUpdate(prev => prev + 1);
    
    // Now trigger the parent update callback
    onUpdate(updates);
    
    // Notify parent that editing has finished
    if (options?.onFinishEdit) {
      options.onFinishEdit();
    }
  }, [localEntry, onUpdate, options]);

  /**
   * Handle child component updates
   */
  const handleChildUpdates = useCallback((updates: Partial<ProgressEntryUI>) => {
    setLocalEntry(prev => ({ ...prev, ...updates } as ProgressEntryUI));
  }, []);

  /**
   * Toggle expanded state
   */
  const handleExpandToggle = useCallback(() => {
    if (!isEditing) {
      setIsExpanded(!isExpanded);
    }
  }, [isEditing, isExpanded, setIsExpanded]);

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

  /**
   * Cancel editing and reset to original entry
   */
  const handleCancel = useCallback(() => {
    setLocalEntry({ ...entry });
    if (!options?.onStartEdit) {
      setInternalIsEditing(false);
    }
    setValidationError(null);
    
    // Always collapse the entry when cancelling
    setIsExpanded(false);
    
    // Notify parent that editing has finished
    if (options?.onFinishEdit) {
      options.onFinishEdit();
    }
  }, [entry, options?.onStartEdit, options?.onFinishEdit, setIsExpanded]);

  return {
    // State
    localEntry,
    isEditing,
    isExpanded,
    validationError,
    showDeleteDialog,
    forceUpdate,
    
    // Setters
    setLocalEntry,
    setIsExpanded,
    setValidationError,
    setShowDeleteDialog,
    
    // Handlers
    handleEdit,
    handleDone,
    handleCancel,
    handleExpandToggle,
    handleChildUpdates,
    handleConfirmDelete,
    handleCancelDelete
  };
}