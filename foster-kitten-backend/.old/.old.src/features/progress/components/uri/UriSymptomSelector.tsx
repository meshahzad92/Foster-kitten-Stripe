/**
 * File: UriSymptomSelector.tsx
 * Path: src/features/progress/components/uri
 */

// src/features/progress/components/UriSymptomSelector.tsx

import React, { useState } from 'react';
import { Plus, X, Info } from 'lucide-react';
import DeleteConfirmDialog from '@/components/common/dialogs/DeleteConfirmDialog';
import type { UriSymptomAssessmentUI } from '@/types/core/progress';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import { 
  getSeverityLabel, 
  getSymptomLabel, 
  getSymptomSeverityDescription,
  getSeverityColorClasses 
} from '@/features/progress/utils/uri/uriUtils';

interface UriSymptomSelectorProps {
  symptoms: UriSymptomAssessmentUI[];
  onChange: (symptoms: UriSymptomAssessmentUI[]) => void;
  disabled?: boolean;
}

const UriSymptomSelector: React.FC<UriSymptomSelectorProps> = ({
  symptoms,
  onChange,
  disabled = false
}) => {
  const [showSymptomSelector, setShowSymptomSelector] = useState(false);
  const [editingSymptomIndex, setEditingSymptomIndex] = useState<number | null>(null);
  const [activeSymptom, setActiveSymptom] = useState<UriSymptomType | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{index: number, symptomType: UriSymptomType} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Get the list of all available symptom types
  const availableSymptomTypes = Object.keys(URI_SYMPTOMS) as UriSymptomType[];
  
  // Find symptom types that haven't been selected yet
  const unusedSymptomTypes = availableSymptomTypes.filter(
    type => !symptoms.some(s => s.symptomType === type)
  );

  // Function to add a new symptom
  const handleAddSymptom = (symptomType: UriSymptomType) => {
    // Add the symptom with default score of 1
    const updatedSymptoms = [
      ...symptoms,
      { symptomType, score: 1 as UriSeverityScore, notes: '' }
    ];
    onChange(updatedSymptoms);
    setShowSymptomSelector(false);
    
    // Select the new symptom for editing
    setActiveSymptom(symptomType);
    setEditingSymptomIndex(updatedSymptoms.length - 1);
  };

  // Function to trigger delete confirmation dialog
  const confirmRemoveSymptom = (indexToRemove: number, symptomType: UriSymptomType) => {
    setDeleteConfirmation({ index: indexToRemove, symptomType });
  };

  // Function to remove a symptom after confirmation
  const handleRemoveSymptom = (indexToRemove: number) => {
    setIsDeleting(true);
    try {
      const updatedSymptoms = symptoms.filter((_, index) => index !== indexToRemove);
      onChange(updatedSymptoms);
      
      // Clear editing state if we're removing the currently edited symptom
      if (editingSymptomIndex === indexToRemove) {
        setEditingSymptomIndex(null);
        setActiveSymptom(null);
      } else if (editingSymptomIndex !== null && editingSymptomIndex > indexToRemove) {
        // Adjust index if we're removing a symptom before the one being edited
        setEditingSymptomIndex(editingSymptomIndex - 1);
      }
    } finally {
      // Clear the confirmation dialog and reset deleting state
      setDeleteConfirmation(null);
      setIsDeleting(false);
    }
  };

  // Function to update a symptom's score
  const handleScoreChange = (symptomIndex: number, newScore: UriSeverityScore) => {
    const updatedSymptoms = [...symptoms];
    updatedSymptoms[symptomIndex] = {
      ...updatedSymptoms[symptomIndex],
      score: newScore
    };
    onChange(updatedSymptoms);
  };

  // Function to update a symptom's notes
  const handleNotesChange = (symptomIndex: number, notes: string) => {
    const updatedSymptoms = [...symptoms];
    updatedSymptoms[symptomIndex] = {
      ...updatedSymptoms[symptomIndex],
      notes
    };
    onChange(updatedSymptoms);
  };

  // Function to select a symptom for detailed editing
  const handleSelectSymptom = (index: number) => {
    const symptom = symptoms[index];
    setActiveSymptom(symptom.symptomType);
    setEditingSymptomIndex(index);
  };

  return (
    <div className="space-y-4">
      {/* Symptom list with scores */}
      <div className="space-y-2">
        {/* Empty space when no symptoms - implicit visual cue */}
        {symptoms.length === 0 && (
          <div className="mb-2"></div>
        )}

        {/* Larger, more prominent Add Symptom button */}
        {!disabled && unusedSymptomTypes.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSymptomSelector(true)}
            className="w-full py-3 px-4 flex items-center justify-center bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mb-4 font-medium"
          >
            <Plus className="h-5 w-5 mr-2" /> Add Symptom
          </button>
        )}

        {/* List of already added symptoms with their scores - Enhanced with stronger borders */}
        <div className="space-y-3">
          {symptoms.map((symptom, index) => {
            const isActive = index === editingSymptomIndex;
            const colorClasses = getSeverityColorClasses(symptom.score);
            const symptomDetails = URI_SYMPTOMS[symptom.symptomType];
            
            return (
              <div 
                key={symptom.symptomType}
                className={`border-2 rounded-md p-2 sm:p-3 shadow-sm ${
                  isActive 
                    ? `border-blue-400 ring-2 ring-blue-200` 
                    : `border-${colorClasses.text.replace('text-', '')} border-opacity-40`
                }`}
              >
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => handleSelectSymptom(index)}
                    disabled={disabled}
                    className="text-left flex-grow hover:bg-gray-50 px-2 py-1 rounded disabled:cursor-not-allowed truncate"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                      <span className="font-medium mr-2 truncate">
                        {getSymptomLabel(symptom.symptomType)}
                      </span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 sm:mt-0
                        ${colorClasses.bg} ${colorClasses.text}`}
                      >
                        {getSeverityLabel(symptom.score)}
                      </span>
                    </div>
                  </button>
                  
                  {!disabled && (
                    <button
                      type="button"
                      onClick={() => confirmRemoveSymptom(index, symptom.symptomType)}
                      className="text-gray-400 hover:text-gray-600 p-1 flex-shrink-0 ml-1"
                      aria-label="Remove symptom"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {/* Current selected severity description */}
                {!isActive && (
                  <div className="mt-2 px-2">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full ${colorClasses.bg} mr-2`}></div>
                      <span className={`font-medium text-sm ${colorClasses.text}`}>
                        {getSeverityLabel(symptom.score)} Severity
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {getSymptomSeverityDescription(symptom.symptomType, symptom.score)}
                    </p>
                    {symptom.notes && (
                      <p className="text-xs italic mt-1 text-gray-500 truncate">Note: {symptom.notes}</p>
                    )}
                  </div>
                )}

                {/* Expanded view when a symptom is selected - with grid of all severity descriptions */}
                {isActive && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="mb-4">
                      <div className="text-sm font-medium text-gray-700 mb-3">Select the description that best matches what you observe:</div>
                      
                      {/* Grid layout for severity descriptions */}
                      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3">
                        {[1, 2, 3, 4].map((score) => {
                          // Skip if no description for this severity
                          if (!symptomDetails.severityDescriptions[score as UriSeverityScore]) {
                            return null;
                          }

                          const isSelected = symptom.score === score;
                          const scoreCls = getSeverityColorClasses(score as UriSeverityScore);
                          
                          // Define severity colors - always use severity colors, but with varying intensities
                          let backgroundClass = '';
                          let textClass = '';
                          let borderClass = '';
                          
                          switch(score) {
                            case 1: // Mild
                              backgroundClass = isSelected ? 'bg-green-100' : 'bg-green-50';
                              textClass = 'text-green-800';
                              borderClass = isSelected ? 'border-green-400' : 'border-green-200';
                              break;
                            case 2: // Moderate
                              backgroundClass = isSelected ? 'bg-yellow-100' : 'bg-yellow-50';
                              textClass = 'text-yellow-800';
                              borderClass = isSelected ? 'border-yellow-400' : 'border-yellow-200';
                              break;
                            case 3: // Severe
                              backgroundClass = isSelected ? 'bg-orange-100' : 'bg-orange-50';
                              textClass = 'text-orange-800';
                              borderClass = isSelected ? 'border-orange-400' : 'border-orange-200';
                              break;
                            case 4: // Emergency
                              backgroundClass = isSelected ? 'bg-red-100' : 'bg-red-50';
                              textClass = 'text-red-800';
                              borderClass = isSelected ? 'border-red-400' : 'border-red-200';
                              break;
                          }
                          
                          return (
                            <button
                              key={score}
                              type="button"
                              onClick={() => handleScoreChange(index, score as UriSeverityScore)}
                              disabled={disabled}
                              className={`p-2 sm:p-3 rounded-md text-left ${backgroundClass} ${textClass} border-2 ${borderClass} ${
                                isSelected 
                                  ? 'ring-2 ring-offset-1 ring-current' 
                                  : 'hover:border-current'
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              <div className="font-medium mb-1">
                                {getSeverityLabel(score as UriSeverityScore)}
                              </div>
                              <div className="text-sm line-clamp-3 sm:line-clamp-none">
                                {getSymptomSeverityDescription(
                                  symptom.symptomType, 
                                  score as UriSeverityScore
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Notes</div>
                      <textarea
                        value={symptom.notes || ''}
                        onChange={e => handleNotesChange(index, e.target.value)}
                        disabled={disabled}
                        rows={2}
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
                          disabled:bg-gray-50 disabled:cursor-not-allowed"
                        placeholder="Add notes about this symptom..."
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={deleteConfirmation !== null}
        onClose={() => setDeleteConfirmation(null)}
        onConfirm={() => deleteConfirmation && handleRemoveSymptom(deleteConfirmation.index)}
        isDeleting={isDeleting}
        title="Remove Symptom"
        message={deleteConfirmation ? 
          `Are you sure you want to remove the "${getSymptomLabel(deleteConfirmation.symptomType)}" symptom? This action cannot be undone.` : 
          'Are you sure you want to remove this symptom?'
        }
        confirmLabel="Remove"
        cancelLabel="Cancel"
      />

      {/* Symptom selector dropdown/modal */}
      {showSymptomSelector && !disabled && (
        <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4 max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium">Select a Symptom</h3>
              <button 
                onClick={() => setShowSymptomSelector(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto flex-grow p-2">
              {unusedSymptomTypes.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  All available symptoms have been added.
                </div>
              ) : (
                <div className="space-y-1">
                  {unusedSymptomTypes.map(symptomType => (
                    <button
                      key={symptomType}
                      type="button"
                      onClick={() => handleAddSymptom(symptomType)}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-100 rounded-md flex items-center justify-between"
                    >
                      <span>{getSymptomLabel(symptomType)}</span>
                      <Info className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-gray-200">
              <button 
                onClick={() => setShowSymptomSelector(false)}
                className="w-full py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UriSymptomSelector;