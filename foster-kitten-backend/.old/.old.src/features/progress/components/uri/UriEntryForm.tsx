/**
 * File: UriEntryForm.tsx
 * Path: src/features/progress/components/uri
 */

// src/features/progress/components/UriEntryForm.tsx

import React, { useState, useEffect } from 'react';
import { FileText, AlertCircle } from 'lucide-react';
import DateTimeFields from '@/features/progress/components/common/DateTimeFields';
import UriSymptomSelector from './UriSymptomSelector';
import SimpleNotesPopup from '@/components/common/ui/SimpleNotesPopup';
import { Alert, AlertDescription } from '@/components/common/ui/Alert';
import type { 
  UriEntryUI, 
  UriSymptomAssessmentUI,
  UIDateString 
} from '@/types/core/progress';
import type { 
  UriSeverityScore,
  UriCareRecommendation 
} from '@/domain/progress/uri/types';
import { 
  calculateHighestScore, 
  determineCareRecommendation 
} from '@/domain/progress/uri/entry';
import { 
  getSeverityLabel, 
  getCareRecommendationText,
  getSeverityColorClasses 
} from '@/features/progress/utils/uri/uriUtils';

interface UriEntryFormProps {
  entry: UriEntryUI;
  isEditing: boolean;
  onUpdateEntry: (updates: Partial<UriEntryUI>) => void;
  patientBirthDate: string;
}

const UriEntryForm: React.FC<UriEntryFormProps> = ({
  entry,
  isEditing,
  onUpdateEntry,
  patientBirthDate
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [localState, setLocalState] = useState({
    date: entry.date,
    time: entry.time,
    symptoms: entry.symptoms || [],
    notes: entry.notes || '',
    highestScore: entry.highestScore,
    careRecommendation: entry.careRecommendation
  });

  // Calculate the highest score and care recommendation whenever symptoms change
  useEffect(() => {
    if (isEditing && localState.symptoms.length > 0) {
      const highestScore = calculateHighestScore(localState.symptoms as any);
      const careRecommendation = determineCareRecommendation(highestScore);
      
      // Only update if they've changed
      if (highestScore !== localState.highestScore || 
          careRecommendation !== localState.careRecommendation) {
        
        setLocalState(prev => ({
          ...prev,
          highestScore,
          careRecommendation
        }));
        
        // Only update the parent if we're not in the middle of a user edit
        if (!validationError) {
          onUpdateEntry({
            highestScore,
            careRecommendation
          });
        }
      }
    }
  }, [localState.symptoms, isEditing]);

  // Update local state when entry prop changes
  useEffect(() => {
    // Create new state based on entry
    const newState = {
      date: entry.date,
      time: entry.time,
      symptoms: entry.symptoms || [],
      notes: entry.notes || '',
      highestScore: entry.highestScore,
      careRecommendation: entry.careRecommendation
    };
    
    // Set state directly with the new state object
    // Using a state updater function to avoid dependencies on localState
    setLocalState(prevState => {
      // Only update if there are actual changes to avoid infinite loops
      if (
        newState.date !== prevState.date ||
        newState.time !== prevState.time ||
        JSON.stringify(newState.symptoms) !== JSON.stringify(prevState.symptoms) ||
        newState.notes !== prevState.notes ||
        newState.highestScore !== prevState.highestScore ||
        newState.careRecommendation !== prevState.careRecommendation
      ) {
        return newState;
      }
      return prevState;
    });
  }, [entry]);

  // Handle date and time changes
  const handleDateTimeUpdate = (updates: { date?: UIDateString; time?: string }) => {
    // Update local state
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
    
    // Send complete update to parent with all current field values
    onUpdateEntry({
      type: 'uri',
      date: updates.date || localState.date,
      time: updates.time || localState.time,
      symptoms: localState.symptoms,
      notes: localState.notes,
      highestScore: localState.highestScore,
      careRecommendation: localState.careRecommendation
    });
  };

  // Handle symptom updates
  const handleSymptomsUpdate = (symptoms: UriSymptomAssessmentUI[]) => {
    // Update local state first
    setLocalState(prev => ({
      ...prev,
      symptoms
    }));
    
    // Send complete update to parent
    onUpdateEntry({
      type: 'uri',
      date: localState.date,
      time: localState.time,
      symptoms,
      notes: localState.notes
      // Note: We don't include highestScore and careRecommendation here
      // They will be calculated and updated via the useEffect
    });
  };

  // Handle notes changes
  const handleNotesUpdate = (notes: string) => {
    // Update local state
    const updatedState = {
      ...localState,
      notes
    };
    setLocalState(updatedState);
    
    // Send update to parent
    onUpdateEntry({
      notes
    });
  };

  // Get color classes for the severity score
  const severityClasses = getSeverityColorClasses(localState.highestScore);

  return (
    <div className="space-y-4">
      {validationError && (
        <Alert variant="destructive">
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
        <div className="flex items-center sm:ml-2">
          <SimpleNotesPopup
            id={`notes-${entry.id || 'new'}`}
            label="Notes"
            value={localState.notes}
            onChange={handleNotesUpdate}
            disabled={!isEditing}
            placeholder="Enter any additional notes about the URI symptoms..."
            iconOnly
            icon={<FileText className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* Symptom selector */}
      <UriSymptomSelector
        symptoms={localState.symptoms}
        onChange={handleSymptomsUpdate}
        disabled={!isEditing}
      />

      {/* Care recommendation */}
      {localState.symptoms.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-start">
            <div className="flex-shrink-0 mt-0.5">
              <AlertCircle className={`h-5 w-5 ${severityClasses.text}`} />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium">
                <span className={severityClasses.text}>
                  {getSeverityLabel(localState.highestScore)} Severity
                </span>
              </h3>
              <div className="mt-2 text-sm text-gray-700">
                <p>{getCareRecommendationText(localState.careRecommendation)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UriEntryForm;