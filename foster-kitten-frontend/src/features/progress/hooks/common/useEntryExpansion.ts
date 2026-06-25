/**
 * File: useEntryExpansion.ts
 * Path: src/features/progress/hooks/common
 */

// src/features/progress/hooks/useEntryExpansion.ts
import React, { useState, useCallback, useRef } from 'react';

export const useEntryExpansion = () => {
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  
  // Use a ref to track last changed entryId to prevent recursive updates
  const lastChangedRef = React.useRef<{id: string, time: number} | null>(null);

  const setExpanded = useCallback((entryId: string, isExpanded: boolean) => {
    // Prevent duplicate/recursive calls for the same entryId within a short time window
    const now = Date.now();
    if (lastChangedRef.current && 
        lastChangedRef.current.id === entryId && 
        now - lastChangedRef.current.time < 100) {
      return; // Skip this update
    }
    
    // Update our ref
    lastChangedRef.current = { id: entryId, time: now };
    
    // Update state
    setExpandedEntries(prev => {
      // Skip update if state would be the same
      const currentlyExpanded = prev.has(entryId);
      if (currentlyExpanded === isExpanded) {
        return prev; // No change needed
      }
      
      const next = new Set(prev);
      if (isExpanded) {
        next.add(entryId);
      } else {
        next.delete(entryId);
      }
      return next;
    });
  }, []);

  // Only consider expandedEntries set and new status
  const isExpanded = useCallback((entryId: string, isNew?: boolean) => {
    // Always expand new entries
    if (isNew) {
      return true;
    }
    return expandedEntries.has(entryId);
  }, [expandedEntries]);

  return {
    isExpanded,
    setExpanded,
    reset: useCallback(() => setExpandedEntries(new Set()), []),
    // Export the expanded entries for debugging if needed
    _expandedEntries: expandedEntries
  };
};

export default useEntryExpansion;