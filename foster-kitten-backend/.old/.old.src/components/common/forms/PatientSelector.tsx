/**
 * File: PatientSelector.tsx
 * Path: src/components/common/forms
 */

// src/components/common/forms/PatientSelector.tsx

import React, { useState, useRef, useEffect } from 'react';
import { usePatientsList } from './patient-selector/usePatientsList';
import ToggleSwitch from './patient-selector/ToggleSwitch';
import { Cat, ChevronDown, ChevronUp, Check } from 'lucide-react';
import type { PatientProfile, PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';

// Create this component from scratch with no relationship to previous versions
interface PatientSelectorProps {
  patients: PatientProfile[];
  selectedPatient: PatientId | undefined;
  onPatientChange: (patientId: PatientId | undefined) => void;
  onAddNewClick?: () => void;
  className?: string;
  disabled?: boolean;
}

// Completely new implementation
const PatientSelector: React.FC<PatientSelectorProps> = ({
  patients = [],
  selectedPatient,
  onPatientChange,
  onAddNewClick,
  className = '',
  disabled = false
}) => {
  // ONLY ONE state variable - true or false, nothing else
  const [showFullPanel, setShowFullPanel] = useState(false);
  
  // Single ref for click detection
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    filteredPatients,
    selectedPatientData,
    showCurrentPatients,
    toggleCurrentPatients,
    isLoadingPatients
  } = usePatientsList(patients, selectedPatient as PatientId, onPatientChange);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowFullPanel(false);
      }
    }
    
    if (showFullPanel) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFullPanel]);

  // Simple handler for patient selection
  const handleSelectPatient = (patientId: PatientId) => {
    onPatientChange(patientId);
    setShowFullPanel(false);
  };

  // Render based on single state variable
  return (
    <div ref={containerRef} className="relative" style={{ zIndex: 50 }}>
      {/* Button that toggles the full panel */}
      <button
        type="button"
        onClick={() => !disabled && setShowFullPanel(!showFullPanel)}
        disabled={disabled}
        className="w-full max-w-xs border rounded-lg p-3 text-lg font-medium text-left
                 focus:ring-2 focus:ring-green-200 focus:border-green-500 
                 border-green-300 shadow-sm bg-green-50"
        aria-expanded={showFullPanel}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-center w-6 h-6">
              <Cat className="h-5 w-5 text-green-500 z-10" />
              {isLoadingPatients && (
                <div className="absolute w-6 h-6 border-2 border-transparent border-t-green-500 rounded-full animate-spin"></div>
              )}
            </div>
            <span>{selectedPatientData ? selectedPatientData.name : "Select Kitten"}</span>
          </div>
          {showFullPanel ? 
            <ChevronUp className="h-5 w-5 text-green-500" /> : 
            <ChevronDown className="h-5 w-5 text-green-500" />
          }
        </div>
      </button>
      
      {/* Full panel with both toggle and patient list - only one component */}
      {showFullPanel && (
        <div 
          className="absolute z-50 w-full max-w-xs mt-1 bg-white border border-green-200 rounded-lg shadow-lg"
          style={{ zIndex: 999 }}
        >
          <div className="p-4 space-y-4">
            {/* Toggle buttons */}
            <ToggleSwitch
              showCurrentPatients={showCurrentPatients}
              onToggle={toggleCurrentPatients}
              onAddNewClick={onAddNewClick ? () => {
                onAddNewClick();
                setShowFullPanel(false);
              } : undefined}
              disabled={disabled}
            />
            
            {/* Patient list directly in the same panel */}
            <div className="bg-white rounded-md border border-green-100 overflow-hidden">
              {/* Remove loading text and just show empty div if loading */}
              {filteredPatients.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  {showCurrentPatients ? 'No active kittens' : 'No past kittens'}
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto">
                  {filteredPatients.map((patient) => (
                    <button
                      key={patient.id.valueOf()}
                      onClick={() => handleSelectPatient(patient.id)}
                      className="w-full text-left px-4 py-3 hover:bg-green-50 flex items-center gap-2 border-b border-green-100 last:border-b-0"
                    >
                      <div className="w-5 flex-shrink-0">
                        {selectedPatientData?.id.valueOf() === patient.id.valueOf() && (
                          <Check className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <span>{patient.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Hidden accessibility select */}
      <select
        value={selectedPatient?.valueOf() || ''}
        onChange={(e) => {
          const value = e.target.value;
          onPatientChange(value ? createPatientId(value) : undefined);
        }}
        disabled={disabled}
        className="sr-only"
        aria-hidden="true"
      >
        <option value="">Select Kitten</option>
        {filteredPatients.map((patient) => (
          <option key={patient.id.valueOf()} value={patient.id.valueOf()}>
            {patient.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PatientSelector;