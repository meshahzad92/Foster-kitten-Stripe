/**
 * File: GrowthEntryForm.tsx
 * Path: src/features/progress/components/weight
 */

import React, { useState, useEffect } from 'react';
import { Scale, FileText } from 'lucide-react';
import SimpleNotesPopup from '@/components/common/ui/SimpleNotesPopup';
import DateTimeFields from '@/features/progress/components/common/DateTimeFields';
import WeightInput from '@/features/progress/components/weight/WeightEntryFields';
import type { GrowthEntryUI, UIDateString } from '@/types/core/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

interface GrowthEntryFormProps {
  entry: GrowthEntryUI;
  isEditing: boolean;
  onUpdateEntry: (updates: Partial<GrowthEntryUI>) => void;
  patientBirthDate: string;
}

const GrowthEntryForm: React.FC<GrowthEntryFormProps> = ({
  entry,
  isEditing,
  onUpdateEntry,
  patientBirthDate
}) => {
  // Local state for form values
  const [localState, setLocalState] = useState({
    weight: entry.weight ?? null,
    date: entry.date,
    time: entry.time,
    growthNotes: entry.growthNotes || ''
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  // Update local state when entry prop changes
  useEffect(() => {
    const newState = {
      weight: entry.weight ?? null,
      date: entry.date,
      time: entry.time,
      growthNotes: entry.growthNotes || ''
    };
    
    setLocalState(prevState => {
      if (
        newState.weight !== prevState.weight ||
        newState.date !== prevState.date ||
        newState.time !== prevState.time ||
        newState.growthNotes !== prevState.growthNotes
      ) {
        return newState;
      }
      return prevState;
    });
  }, [entry.id, entry.weight, entry.date, entry.time, entry.growthNotes]);

  const handleWeightChange = (weight: number | null) => {
    const updatedState = {
      ...localState,
      weight
    };
    setLocalState(updatedState);
    
    onUpdateEntry({
      ...entry,
      weight,
      date: localState.date,
      time: localState.time,
      growthNotes: localState.growthNotes,
      type: 'growth' as const,
      patientId: entry.patientId
    });
  };

  const handleDateTimeUpdate = (updates: { date?: UIDateString; time?: string }) => {
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
    
    onUpdateEntry({
      ...entry,
      ...updates,
      weight: localState.weight,
      growthNotes: localState.growthNotes,
      type: 'growth' as const,
      patientId: entry.patientId
    });
  };

  const handleNotesUpdate = (growthNotes: string) => {
    const updatedState = {
      ...localState,
      growthNotes
    };
    setLocalState(updatedState);
    
    onUpdateEntry({
      ...entry,
      growthNotes,
      weight: localState.weight,
      date: localState.date,
      time: localState.time,
      type: 'growth' as const,
      patientId: entry.patientId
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
            id={`notes-${entry.id || 'new'}`}
            value={localState.growthNotes}
            onChange={handleNotesUpdate}
            label="Growth Notes"
            placeholder="Enter growth notes..."
            disabled={!isEditing}
            iconOnly
            icon={<FileText className="h-4 w-4" />}
          />
        </div>
      </div>

      <Separator className="my-4" />

      <WeightInput
        id={`weight-${entry.id || 'new'}`}
        value={localState.weight}
        onChange={handleWeightChange}
        isEditing={isEditing}
        disabled={!isEditing}
      />
    </div>
  );
};

export default React.memo(GrowthEntryForm);