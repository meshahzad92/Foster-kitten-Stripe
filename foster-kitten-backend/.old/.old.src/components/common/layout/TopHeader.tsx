/**
 * File: TopHeader.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/TopHeader.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Cat, Check } from 'lucide-react';
import type { PatientId, NewPatientData, PatientProfile } from '@/domain/patient';
import { usePatientSelectorData } from '@/features/patient-records/hooks/usePatientSelectorData';
import { usePatientsList } from '@/components/common/forms/patient-selector/usePatientsList';
import ToggleSwitch from '@/components/common/forms/patient-selector/ToggleSwitch';
import DecorativeSprouts from './DecorativeSprouts';
import TutorialButton from '@/components/common/tutorial/TutorialButton';
// Import the abbreviation function
import { abbreviateName } from '@/utils/formatting/nameAbbreviation';

interface TopHeaderProps {
  selectedPatient?: PatientId | undefined;
  patients?: PatientProfile[];
  onPatientChange?: (id: PatientId | undefined) => void;
  onNewPatient?: (patientData: NewPatientData) => Promise<void>;
  onAddNewClick?: () => void;
  showDecoration?: boolean;
  tutorialTopics?: Array<{id: string; title: string}>;
  onSelectTutorial?: (topicId: string) => void;
  onManagePatients?: () => void;
  showManagePatientsButton?: boolean;
  hidePatientSelector?: boolean;
  // New props for the DecorativeSprouts component
  decorationProps?: {
    baseOpacity?: number;
    bunchCount?: number;
    centerWeighted?: boolean;
    reserveCorners?: boolean;
    maxSproutsPerBunch?: number;
    containerClassName?: string;
    leftOffset?: number;
    rightOffset?: number;
    adaptToContainer?: boolean;
  };
}

const TopHeader: React.FC<TopHeaderProps> = ({
  selectedPatient,
  onPatientChange,
  patients,
  onNewPatient,
  onAddNewClick,
  showDecoration = true,
  tutorialTopics,
  onSelectTutorial,
  onManagePatients,
  showManagePatientsButton = false,
  hidePatientSelector = false,
  decorationProps = {} // Default to empty object for decoration props
}) => {
  const navigate = useNavigate();
  // Single state for dropdown visibility
  const [isExpanded, setIsExpanded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  
  // If patients is not provided via props, use hook
  const patientSelectorData = usePatientSelectorData();
  const patientsToUse = patients?.length ? patients : patientSelectorData.patients;

  const { 
    filteredPatients, 
    selectedPatientData,
    showCurrentPatients,
    toggleCurrentPatients,
    isLoadingPatients
  } = usePatientsList(
    patientsToUse,
    selectedPatient as PatientId,
    onPatientChange
  );

  // Handle clicks outside to close the dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    }
    
    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded]);

  const handleNewPatient = () => {
    setIsExpanded(false);
    if (onAddNewClick) {
      onAddNewClick();
    } else {
      navigate('/patients/records/new');
    }
  };

  // Directly handle patient selection
  const handlePatientSelect = (id: PatientId) => {
    onPatientChange?.(id);
    setIsExpanded(false);
  };

  // Use our own state to prevent flashing during transitions
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Setup a timer to simulate transitions when selected patient changes
  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [selectedPatient]);
  
  // Use memo to prevent unnecessary renders
  const lastPatientData = useRef(selectedPatientData);
  if (selectedPatientData) {
    lastPatientData.current = selectedPatientData;
  }
  
  // Use the last known data during transitions
  const displayPatientData = isTransitioning ? lastPatientData.current : selectedPatientData;

  // Get the abbreviated name for display if a patient is selected
  const displayName = displayPatientData 
    ? abbreviateName(displayPatientData.name)
    : "Select Kitten";
    
  // Check if the name is abbreviated (for tooltip)
  const isNameAbbreviated = displayPatientData && displayName !== displayPatientData.name;

  // Calculate the space available for the left and right sides
  // This helps determine appropriate offsets for the decorative sprouts
  const [leftSideWidth, setLeftSideWidth] = useState(0);
  const [rightSideWidth, setRightSideWidth] = useState(0);
  const leftSideRef = useRef<HTMLDivElement>(null);
  const rightSideRef = useRef<HTMLDivElement>(null);
  
  // Measure component widths to calculate offsets for the decorations
  useEffect(() => {
    const updateSideWidths = () => {
      const headerWidth = headerRef.current?.offsetWidth || 0;
      const leftWidth = leftSideRef.current?.offsetWidth || 0;
      const rightWidth = rightSideRef.current?.offsetWidth || 0;
      
      if (headerWidth > 0) {
        setLeftSideWidth((leftWidth / headerWidth) * 100);
        setRightSideWidth((rightWidth / headerWidth) * 100);
      }
    };
    
    updateSideWidths();
    
    // Setup resize observer
    const resizeObserver = new ResizeObserver(() => {
      updateSideWidths();
    });
    
    if (headerRef.current) {
      resizeObserver.observe(headerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);
  
  // Add a key directly to ensure consistent rendering across route transitions
  return (
    <div 
      className="fixed top-0 left-0 right-0 bg-white border-b border-green-100 z-50 pt-safe will-change-auto"
      style={{ transition: 'opacity 0.15s ease' }}
      ref={headerRef}>
      <div className="max-w-7xl mx-auto px-4 py-3 relative">
        <div className="flex justify-between items-center">
          {/* Left side - Tutorial button and Manage Patients button */}
          <div 
            ref={leftSideRef}
            className="flex flex-shrink-0 gap-3 items-center">
            {tutorialTopics && onSelectTutorial && (
              <TutorialButton 
                topics={tutorialTopics}
                onSelectTopic={onSelectTutorial}
              />
            )}
            
            {showManagePatientsButton && onManagePatients && (
              <button
                onClick={onManagePatients}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg 
                  bg-indigo-50 hover:bg-indigo-100
                  text-indigo-700 border border-indigo-200 text-sm font-medium"
              >
                {window.location.pathname.includes('/manage') ? 'Back to Records' : 'Manage Patients'}
              </button>
            )}
          </div>

          {/* Right side - Either Patient selector or empty space placeholder to maintain layout */}
          <div 
            ref={rightSideRef}
            className="relative" >
            {!hidePatientSelector ? (
              <>
                {/* Main button that toggles the dropdown */}
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg 
                    bg-green-50 hover:bg-green-100
                    text-gray-700 border border-green-200 shadow-sm
                  `}
                  // Add title attribute to show full name on hover if abbreviated
                  title={isNameAbbreviated && displayPatientData ? displayPatientData.name : undefined}
                >
                  <div className="relative flex items-center justify-center w-6 h-6">
                    <Cat className="h-5 w-5 text-green-500 z-10" />
                    {isLoadingPatients && (
                      <div className="absolute w-6 h-6 border-2 border-transparent border-t-green-500 rounded-full animate-spin"></div>
                    )}
                  </div>
                  <span className="text-base font-medium truncate max-w-[200px]">
                    {displayName}
                  </span>
                  {isExpanded ? 
                    <ChevronUp className="h-4 w-4 text-green-500" /> : 
                    <ChevronDown className="h-4 w-4 text-green-500" />
                  }
                </button>

                {/* Dropdown panel - all in one panel */}
                {isExpanded && (
                  <div 
                    className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-green-200 p-4 z-[999]"
                    ref={dropdownRef}
                  >
                    {/* Toggle switch for Current/Past */}
                    <ToggleSwitch
                      showCurrentPatients={showCurrentPatients}
                      onToggle={toggleCurrentPatients}
                      onAddNewClick={handleNewPatient}
                      disabled={isLoadingPatients}
                    />
                    
                    {/* Patient list */}
                    <div className="mt-4 bg-white rounded-md border border-green-100">
                      {filteredPatients.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          {showCurrentPatients ? 'No active kittens' : 'No past kittens'}
                        </div>
                      ) : (
                        <div className="max-h-60 overflow-y-auto">
                          {filteredPatients.map((patient) => {
                            // Apply abbreviation to each patient in the dropdown
                            const patientDisplayName = abbreviateName(patient.name);
                            const isPatientNameAbbreviated = patientDisplayName !== patient.name;
                            
                            return (
                              <button
                                key={patient.id.valueOf()}
                                onClick={() => handlePatientSelect(patient.id)}
                                className="w-full text-left px-4 py-3 hover:bg-green-50 flex items-center gap-2 border-b border-green-100 last:border-b-0"
                                title={isPatientNameAbbreviated ? patient.name : undefined}
                              >
                                <div className="w-5 flex-shrink-0">
                                  {selectedPatientData?.id.valueOf() === patient.id.valueOf() && (
                                    <Check className="h-5 w-5 text-green-500" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium truncate">
                                    {patientDisplayName}
                                  </div>
                                  {/* Show full name in smaller text if abbreviated */}
                                  {isPatientNameAbbreviated && (
                                    <div className="text-xs text-gray-500 truncate">
                                      {patient.name}
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              // Empty placeholder to maintain consistent header width when patient selector is hidden
              <div className="invisible w-[170px] h-[42px]"></div>
            )}
          </div>
        </div>
        
        {/* Add the decorative sprouts component with calculated offsets */}
        {showDecoration && (
          <div className="absolute bottom-0 left-0 right-0 z-10">
            <DecorativeSprouts 
              baseOpacity={decorationProps.baseOpacity}
              bunchCount={decorationProps.bunchCount}
              centerWeighted={decorationProps.centerWeighted}
              reserveCorners={decorationProps.reserveCorners}
              maxSproutsPerBunch={decorationProps.maxSproutsPerBunch}
              containerClassName={`${decorationProps.containerClassName || ""}`}
              // Use calculated left and right offsets if not explicitly provided
              leftOffset={decorationProps.leftOffset !== undefined ? 
                decorationProps.leftOffset : 
                Math.max(5, leftSideWidth - 5)}
              rightOffset={decorationProps.rightOffset !== undefined ? 
                decorationProps.rightOffset : 
                Math.max(5, rightSideWidth - 5)}
              adaptToContainer={decorationProps.adaptToContainer !== undefined ? 
                decorationProps.adaptToContainer : true}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default TopHeader;