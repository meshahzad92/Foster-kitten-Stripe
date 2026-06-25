/**
 * File: AnalyticsPage.tsx
 * Path: src/features/analytics/pages
 */

// src/features/analytics/pages/AnalyticsPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { auth } from '@/config/firebase';
import PageLayout from '@/components/common/layout/PageLayout';
import TopHeader from '@/components/common/layout/TopHeader';
import ContentContainer from '@/components/common/layout/ContentContainer';
import { AnalyticsContent } from '@/features/analytics/components/AnalyticsContent';
import { ErrorState } from '@/features/analytics/components/ErrorState';
import { usePatientsList } from '@/components/common/forms/patient-selector/usePatientsList';
import { usePatientData } from '@/features/analytics/hooks/usePatientData';
import { PatientStateDisplay } from '@/components/common/components/PatientStateDisplay';
import { usePatientStatusState } from '@/hooks/usePatientStatusState';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import { useAnalyticsInit } from '@/features/analytics/hooks/useAnalyticsInit';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import { useUriData } from '@/features/analytics/hooks/useUriData';
import { KittenPhotoWidget } from '@/components/common/photos/KittenPhotoWidget';

// Import our new tutorial hook
import { useTutorial } from '@/tutorials';

import type { TabType, AnalyticsPageProps } from '@/features/analytics/types/components';
import type { NewPatientData, PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';

const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  currentPage,
  setCurrentPage,
  onLogout,
  currentUser,
  selectedPatient: initialPatient
}) => {
  // Use the PatientContext for consistent patient selection
  const { selectedPatientId, setSelectedPatientId, setLastVisitedPage } = usePatientContext();
  const [activeTab, setActiveTab] = useState<TabType>('weight');
  const location = useLocation();
  
  // Use our new tutorial hook
  const { 
    topics: tutorialTopics, 
    activeTutorial,
    isLoading: isTutorialLoading,
    error: tutorialError,
    selectTutorial: handleTutorialSelect,
    clearTutorial
  } = useTutorial({ 
    feature: 'analytics', 
    context: activeTab 
  });
  
  // Track page navigation for awareness between pages
  useEffect(() => {
    setLastVisitedPage(location.pathname + location.search);
  }, [location, setLastVisitedPage]);
  
  // If initialPatient is provided and different from context, update context
  useEffect(() => {
    if (initialPatient && 
        (!selectedPatientId || initialPatient !== selectedPatientId.valueOf())) {
      setSelectedPatientId(createPatientId(initialPatient));
    }
  }, [initialPatient, selectedPatientId, setSelectedPatientId]);

  // Use our custom initialization hook to ensure services are properly initialized
  // and patients are loaded before determining status
  const {
    patients,
    isLoadingPatients,
    initError
  } = useAnalyticsInit(currentUser?.uid);

  // Use patients list hook for filtered patients and selected patient data
  const {
    filteredPatients,
    selectedPatientData,
    isLoadingPatients: isFilteredPatientsLoading
  } = usePatientsList(
    patients || [],
    selectedPatientId,
    setSelectedPatientId
  );

  const {
    growthMetrics,
    stoolMetrics,
    isLoading: metricsLoading,
    error: dataError
  } = usePatientData(selectedPatientId as string | PatientId);
  
  // Get URI data
  const {
    uriMetrics,
    isLoading: uriLoading,
    error: uriError
  } = useUriData(currentUser?.uid, selectedPatientId);
  
  // Use a more comprehensive loading check to prevent flashing "No Data Available"
  const isContentLoading = metricsLoading || 
    uriLoading ||
    isLoadingPatients || 
    isFilteredPatientsLoading || 
    (!!selectedPatientId && selectedPatientId?.valueOf() !== '' && !growthMetrics && !dataError);

  // Determine patient status after ensuring patients are properly loaded
  const patientStatus = usePatientStatusState(
    patients || [], 
    isLoadingPatients || isFilteredPatientsLoading
  );

  // Add refs to store previous metrics data
  const prevGrowthMetricsRef = useRef(growthMetrics);
  const prevStoolMetricsRef = useRef(stoolMetrics);
  const prevUriMetricsRef = useRef(uriMetrics);
  
  // Track navigation state for transitions
  const [isNavigating, setIsNavigating] = useState(false);
  
  // Update the refs when we have valid data
  useEffect(() => {
    if (growthMetrics) prevGrowthMetricsRef.current = growthMetrics;
    if (stoolMetrics) prevStoolMetricsRef.current = stoolMetrics;
    if (uriMetrics) prevUriMetricsRef.current = uriMetrics;
  }, [growthMetrics, stoolMetrics, uriMetrics]);
  
  // Set navigation flag when selected patient changes
  useEffect(() => {
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 500);
    return () => clearTimeout(timer);
  }, [selectedPatientId]);
  
  // Use cached data during transitions to prevent flashing
  const displayGrowthMetrics = (isContentLoading || isNavigating) ? 
    (prevGrowthMetricsRef.current || growthMetrics) : growthMetrics;
    
  const displayStoolMetrics = (isContentLoading || isNavigating) ? 
    (prevStoolMetricsRef.current || stoolMetrics) : stoolMetrics;
    
  const displayUriMetrics = (isContentLoading || isNavigating) ? 
    (prevUriMetricsRef.current || uriMetrics) : uriMetrics;

  const handlePatientChange = (patientId: PatientId | undefined) => {
    if (patientId) {
      setSelectedPatientId(patientId);
      setActiveTab('weight');
    }
  };

  const handleNavigateToNewPatient = () => {
    setCurrentPage('newPatients');
  };

  // Determine if there's an error to display
  const displayError = dataError || uriError;

  if (initError) {
    return (
      <ErrorState
        message={`Failed to initialize analytics: ${initError.message}`}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const headerProps = {
    currentPage,
    onNavigation: setCurrentPage,
    onLogout
  };

  return (
    <PageLayout headerProps={headerProps}>
      <div 
        className="transition-opacity duration-300 ease-in-out"
        style={{ opacity: isNavigating ? '0.5' : '1' }}
      >
        <TopHeader
          selectedPatient={selectedPatientId}
          patients={patients || []}
          onPatientChange={handlePatientChange}
          onAddNewClick={handleNavigateToNewPatient}
          onNewPatient={async (patientData: NewPatientData) => {
            // Handle new patient creation
          }}
          tutorialTopics={tutorialTopics}
          onSelectTutorial={handleTutorialSelect}
        />
      </div>

      <div className="p-3 md:p-6 lg:p-8 mt-header">
        {/* Display active tutorial if one is selected */}
        {activeTutorial && (
          <TutorialContent
            tutorial={activeTutorial}
            onClose={clearTutorial}
          />
        )}
        
        {/* Show tutorial loading state if needed */}
        {isTutorialLoading && (
          <div className="mb-4 p-4 bg-gray-50 rounded-md">
            <p className="text-gray-500">Loading tutorial...</p>
          </div>
        )}
        
        {/* Show tutorial error if needed */}
        {tutorialError && (
          <div className="mb-4 p-4 bg-red-50 rounded-md">
            <p className="text-red-500">Error loading tutorial: {tutorialError.message}</p>
          </div>
        )}

        <PatientStateDisplay
          status={patientStatus}
          selectedPatient={selectedPatientId}
          onAddNew={handleNavigateToNewPatient}
          emptyMessage="Please add a kitten to view growth analytics."
          isLoading={isLoadingPatients}
        >
          {/* Patient information with photo display using KittenPhotoWidget */}
          {selectedPatientId && (
            <KittenPhotoWidget 
              patientId={selectedPatientId}
              patientName={selectedPatientData?.name}
              className="mb-6" 
            />
          )}

          {/* Using ContentContainer component to handle padding and styling */}
          <ContentContainer>
            <AnalyticsContent
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              growthMetrics={displayGrowthMetrics}
              stoolMetrics={displayStoolMetrics}
              uriMetrics={displayUriMetrics}
              isLoading={isContentLoading}
              error={displayError && {
                message: displayError.message || 'An error occurred loading data'
              }}
            />
          </ContentContainer>
        </PatientStateDisplay>
      </div>
    </PageLayout>
  );
};

export default AnalyticsPage;