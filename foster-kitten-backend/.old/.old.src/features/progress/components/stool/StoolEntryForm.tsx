/**
 * File: StoolEntryForm.tsx
 * Path: src/features/progress/components/stool
 */

// src/features/progress/components/StoolEntryForm.tsx

import React, { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import SimpleNotesPopup from '@/components/common/ui/SimpleNotesPopup';
import DateTimeFields from '@/features/progress/components/common/DateTimeFields';
import type { StoolEntryUI, ProgressEntryUI, UIDateString } from '@/types/core/progress';
import StoolEntryFields from './StoolEntryFields';
import { Alert, AlertDescription } from '@/components/common/ui/Alert';

interface StoolEntryFormProps {
  entry: StoolEntryUI;
  isEditing: boolean;
  onUpdateEntry: (updates: Partial<StoolEntryUI>) => void;
  patientBirthDate: string;
}

const StoolEntryForm: React.FC<StoolEntryFormProps> = ({
  entry,
  isEditing,
  onUpdateEntry,
  patientBirthDate
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [localState, setLocalState] = useState({
    date: entry.date,
    time: entry.time,
    consistency: entry.consistency,
    color: entry.color,
    quantity: entry.quantity,
    observations: entry.observations || ''
  });

  // Update local state when entry prop changes (only significant properties)
  useEffect(() => {
    // Create new state based on entry
    const newState = {
      date: entry.date,
      time: entry.time,
      consistency: entry.consistency,
      color: entry.color,
      quantity: entry.quantity,
      observations: entry.observations || ''
    };
    
    // Set state directly with the new state object
    // Using a state updater function to avoid dependencies on localState
    setLocalState(prevState => {
      // Only update if there are actual changes to avoid infinite loops
      if (
        newState.date !== prevState.date ||
        newState.time !== prevState.time ||
        newState.consistency !== prevState.consistency ||
        newState.color !== prevState.color ||
        newState.quantity !== prevState.quantity ||
        newState.observations !== prevState.observations
      ) {
        return newState;
      }
      return prevState;
    });
  }, [entry.id, entry.date, entry.time, entry.consistency, entry.color, entry.quantity, entry.observations]);

  const handleDateTimeUpdate = (updates: { date?: UIDateString; time?: string }) => {
    // Update local state
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
    
    // Send complete update to parent with all current field values
    onUpdateEntry({
      type: 'stool',
      date: updates.date || localState.date,
      time: updates.time || localState.time,
      consistency: localState.consistency,
      color: localState.color,
      quantity: localState.quantity,
      observations: localState.observations
    });
  };

  const handleStoolUpdate = (updates: Partial<StoolEntryUI>) => {
    // Update local state first
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);

    // Send complete update to parent
    onUpdateEntry({
      type: 'stool',
      date: localState.date,          // Always preserve current date
      time: localState.time,          // Always preserve current time
      consistency: updates.consistency || localState.consistency,
      color: updates.color || localState.color,
      quantity: updates.quantity || localState.quantity,
      observations: updates.observations !== undefined ? updates.observations : localState.observations
    });
  };

  const handleObservationsUpdate = (observations: string) => {
    // Update local state
    const updatedState = {
      ...localState,
      observations
    };
    setLocalState(updatedState);

    // Send complete update to parent
    onUpdateEntry({
      type: 'stool',
      date: localState.date,          // Preserve current date
      time: localState.time,          // Preserve current time
      consistency: localState.consistency,
      color: localState.color,
      quantity: localState.quantity,
      observations
    });
  };

  return (
    <div className="space-y-4">
      {validationError && (
        <Alert variant="destructive">
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <DateTimeFields
            entry={{
              ...entry,
              date: localState.date,
              time: localState.time
            }}
            isEditing={isEditing}
            onUpdateEntry={handleDateTimeUpdate}
            patientBirthDate={patientBirthDate}
          />
        </div>
        <div className="flex items-center ml-2">
          <SimpleNotesPopup
            id={`observations-${entry.id || 'new'}`}
            label="Observations"
            value={localState.observations}
            onChange={handleObservationsUpdate}
            disabled={!isEditing}
            placeholder="Enter any additional observations..."
            iconOnly
            icon={<FileText className="h-4 w-4" />}
          />
        </div>
      </div>

      <StoolEntryFields
        entry={{
          ...entry,
          consistency: localState.consistency,
          color: localState.color,
          quantity: localState.quantity,
          observations: localState.observations
        }}
        onUpdateEntry={handleStoolUpdate}
        disabled={!isEditing}
      />
    </div>
  );
};

export default React.memo(StoolEntryForm);