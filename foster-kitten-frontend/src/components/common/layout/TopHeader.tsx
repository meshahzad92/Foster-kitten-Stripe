/**
 * File: TopHeader.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/TopHeader.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton, Button } from '@mui/material';
import { ArrowBack, ChildCare } from '@mui/icons-material';
import type { PatientId, NewPatientData, PatientProfile } from '@/domain/patient';
import { usePatientSelectorData } from '@/features/patient-records/hooks/usePatientSelectorData';
import { usePatientsList } from '@/components/common/forms/patient-selector/usePatientsList';
// Import the new PatientSelectorModal component
import PatientSelectorModal from '@/components/common/forms/patient-selector/PatientSelectorModal';
// Comment out import of DecorativeSprouts
// import DecorativeSprouts from './DecorativeSprouts';
import TutorialButton from '@/components/common/tutorial/TutorialButton';
import { getHeaderClasses } from '@/lib/theme';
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
  showBackButton?: boolean;
  onBackClick?: () => void;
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
  // Kid Mode props
  showKidModeToggle?: boolean;
  onKidModeToggle?: () => void;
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
  showBackButton = false,
  onBackClick,
  decorationProps = {}, // Default to empty object for decoration props
  showKidModeToggle = false,
  onKidModeToggle
}) => {
  const navigate = useNavigate();
  // Reference for header measurements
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

  // Handle new patient action
  const handleNewPatient = () => {
    if (onAddNewClick) {
      onAddNewClick();
    } else {
      navigate('/patients/records/new');
    }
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
      className={`fixed top-0 left-0 right-0 z-50 pt-safe will-change-auto ${getHeaderClasses('base', 'top')}`}
      style={{ transition: 'opacity 0.15s ease' }}
      ref={headerRef}>
      <div className="max-w-7xl mx-auto px-4 py-3 relative">
        <div className="flex justify-between items-center">
          {/* Left side - Back button and Tutorial button */}
          <div 
            ref={leftSideRef}
            className="flex flex-shrink-0 gap-3 items-center">
            {showBackButton && onBackClick && (
              <IconButton
                onClick={onBackClick}
                aria-label="Go back"
                sx={{ color: 'gray.700' }}
              >
                <ArrowBack />
              </IconButton>
            )}
            {tutorialTopics && onSelectTutorial && (
              <TutorialButton 
                topics={tutorialTopics}
                onSelectTopic={onSelectTutorial}
              />
            )}
          </div>

          {/* Right side - Kid Mode button and Patient selector */}
          <div 
            ref={rightSideRef}
            className="flex items-center gap-3" >
            {showKidModeToggle && onKidModeToggle && (
              <Button
                onClick={onKidModeToggle}
                startIcon={<ChildCare />}
                sx={{
                  backgroundColor: '#e9d5ff',
                  color: '#7c3aed',
                  borderRadius: '9999px',
                  px: 2,
                  py: 1,
                  fontWeight: 500,
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: '#ddd6fe'
                  }
                }}
                aria-label="Toggle Kid Mode"
              >
                Kid Mode
              </Button>
            )}
            {!hidePatientSelector ? (
              <PatientSelectorModal
                selectedPatient={selectedPatientData}
                patients={filteredPatients}
                onPatientChange={(patientId) => onPatientChange?.(patientId)}
                onAddNewClick={handleNewPatient}
                isLoading={isLoadingPatients}
                showCurrentPatients={showCurrentPatients}
                toggleCurrentPatients={toggleCurrentPatients}
                disabled={false} // Add missing required prop
              />
            ) : (
              // Empty placeholder to maintain consistent header width when patient selector is hidden
              <div className="invisible w-[170px] h-[42px]"></div>
            )}
          </div>
        </div>
        
        {/* Comment out the decorative sprouts component */}
        {/*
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
        */}
      </div>
    </div>
  );
}

export default TopHeader;