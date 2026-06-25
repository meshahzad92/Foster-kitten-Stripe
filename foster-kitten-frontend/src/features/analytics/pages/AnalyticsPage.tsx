/**
 * File: AnalyticsPage.tsx
 * Path: src/features/analytics/pages
 */

// src/features/analytics/pages/AnalyticsPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Paper, Fade } from '@mui/material';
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
  const navigate = useNavigate();
  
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
    // Navigate to the new patient page instead of setting current page
    navigate('/patients/records/new');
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
      <Fade in={!isNavigating} timeout={300}>
        <Box>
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
        </Box>
      </Fade>

      <Box sx={{ p: { xs: 1.5, md: 3, lg: 4 }, mt: '64px' }}>
        {/* Display active tutorial if one is selected */}
        {activeTutorial && (
          <TutorialContent
            tutorial={activeTutorial}
            onClose={clearTutorial}
          />
        )}
        
        {/* Show tutorial loading state if needed */}
        {isTutorialLoading && (
          <Paper 
            sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: '#f5f5f5',
              elevation: 0
            }}
          >
            <Box sx={{ color: 'text.secondary' }}>Loading tutorial...</Box>
          </Paper>
        )}
        
        {/* Show tutorial error if needed */}
        {tutorialError && (
          <Paper 
            sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: '#fee',
              elevation: 0
            }}
          >
            <Box sx={{ color: 'error.main' }}>Error loading tutorial: {tutorialError.message}</Box>
          </Paper>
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
              key={`photo-${selectedPatientId.valueOf()}`} // Add key to force remount on patient change
              patientId={selectedPatientId}
              patientName={selectedPatientData?.name}
              patientData={selectedPatientData} // Pass full patient data to prevent double-fetch
              className="mb-6 mt-6" // Add mt-6 to create more space between header and widget
            />
          )}

          {/* Using ContentContainer component to match ProgressPage styling */}
          <ContentContainer className="pb-header">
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
      </Box>
    </PageLayout>
  );
};

export default AnalyticsPage;