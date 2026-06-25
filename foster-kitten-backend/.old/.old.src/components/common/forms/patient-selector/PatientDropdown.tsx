/**
 * File: PatientDropdown.tsx
 * Path: src/components/common/forms/patient-selector
 */

import React, { useState, useRef, useEffect } from 'react';
import { Cat, ChevronsUpDown, Check } from 'lucide-react';
import type { PatientProfile, PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { cn } from '@/utils/styles/cn';
import { abbreviateName } from '@/utils/formatting/nameAbbreviation';

interface PatientDropdownProps {
  patients: PatientProfile[];
  selectedPatient: PatientProfile | undefined;
  onPatientChange: (patientId: PatientId | undefined) => void;
  disabled?: boolean;
  className?: string;
  isLoading?: boolean;
  error?: string;
}

/**
 * This component displays a dropdown selector for choosing a patient/kitten.
 * It uses the abbreviateName utility to ensure names display properly in space-constrained UI.
 */
const PatientDropdown: React.FC<PatientDropdownProps> = ({
  patients,
  selectedPatient,
  onPatientChange,
  disabled = false,
  className = '',
  isLoading = false,
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (patient: PatientProfile) => {
    onPatientChange(patient.id);
    setIsOpen(false);
  };

  // Get abbreviated name for display while preserving full name in title attribute
  const displayName = selectedPatient 
    ? abbreviateName(selectedPatient.name) // Ensure we call the abbreviation function for the selected patient
    : "Select Kitten";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          "w-full max-w-xs flex justify-between items-center border rounded-lg p-3 text-lg font-medium",
          "focus:ring-2 focus:ring-green-200 focus:border-green-500 border-green-300 shadow-sm transition-all duration-200",
          disabled ? "bg-gray-50 text-gray-500" : "bg-green-50 hover:bg-green-100",
          className
        )}
        // Add title attribute to show full name on hover if abbreviated
        title={selectedPatient && displayName !== selectedPatient.name ? selectedPatient.name : undefined}
      >
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center w-6 h-6">
            <Cat className="h-5 w-5 text-green-500 z-10" />
            {isLoading && (
              <div className="absolute w-6 h-6 border-2 border-transparent border-t-green-500 rounded-full animate-spin"></div>
            )}
          </div>
          {/* Ensure we're displaying the abbreviated name */}
          <span className="truncate">{displayName}</span>
        </div>
        <ChevronsUpDown className="h-5 w-5 text-green-500 flex-shrink-0" />
      </button>

      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}

      {isOpen && (
        <div 
          className="absolute z-50 w-full max-w-xs mt-1 bg-white border border-green-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          role="listbox"
        >
          {patients.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No kittens available
            </div>
          ) : (
            patients.map((patient) => {
              // Use the abbreviation function for each item in the dropdown
              const itemDisplayName = abbreviateName(patient.name);
              const isAbbreviated = itemDisplayName !== patient.name;
              
              return (
                <button
                  key={patient.id}
                  onClick={() => handleSelect(patient)}
                  className={cn(
                    "w-full text-left px-4 py-3 hover:bg-green-50 flex items-center gap-2",
                    selectedPatient?.id === patient.id && "bg-green-50"
                  )}
                  role="option"
                  aria-selected={selectedPatient?.id === patient.id}
                  title={isAbbreviated ? patient.name : undefined}
                >
                  <div className="w-5 flex-shrink-0">
                    {selectedPatient?.id === patient.id && (
                      <Check className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium truncate">{itemDisplayName}</div>
                    {/* If name is abbreviated, show full name in smaller text below */}
                    {isAbbreviated && (
                      <div className="text-xs text-gray-500 truncate max-w-[180px]">
                        {patient.name}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}

      {/* Hidden select for accessibility */}
      <select
        value={selectedPatient?.id.valueOf() || ''}
        onChange={(e) => {
          const value = e.target.value;
          onPatientChange(value ? createPatientId(value) : undefined);
        }}
        disabled={disabled || isLoading}
        className="sr-only"
        aria-hidden="true"
      >
        <option value="">Select Kitten</option>
        {patients.map((patient) => (
          <option key={patient.id.valueOf()} value={patient.id.valueOf()}>
            {patient.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PatientDropdown;