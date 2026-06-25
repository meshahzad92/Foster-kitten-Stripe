/**
 * File: ProgressPage.tsx
 * Path: src/features/progress
 */

// src/features/progress/ProgressPage.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from "@/config/firebase";
import { createPatientId } from '@/domain/patient';
import { useAuth } from "@/features/auth/context/AuthContext";
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { usePatientContext } from '@/features/patient/context/PatientContext';

import TopHeader from '@/components/common/layout/TopHeader';
import PageLayout from '@/components/common/layout/PageLayout';
import ContentContainer from '@/components/common/layout/ContentContainer';
import { PatientStateDisplay } from '@/components/common/components/PatientStateDisplay';
import { usePatientStatusState } from '@/hooks/usePatientStatusState';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import ProgressContent from './components/ProgressContent';
import { KittenPhotoWidget } from '@/components/common/photos/KittenPhotoWidget';

import { usePatients } from '@/features/progress/hooks/common/usePatients';
import useEntryExpansion from '@/features/progress/hooks/common/useEntryExpansion';
import useWeightEntries from '@/features/progress/hooks/weight/useWeightEntries';
import useStoolEntries from '@/features/progress/hooks/stool/useStoolEntries';
import useUriEntries from '@/features/progress/hooks/uri/useUriEntries';
import { createEmptyEntry } from '@/features/progress/utils/common/entryUtils';
import { asGrowthEntryUpdate } from '@/features/progress/utils/common/typeUtils';
import { asStoolEntryUpdate } from '@/features/progress/utils/common/typeUtils';
import { asUriEntryUpdate } from '@/features/progress/utils/uri/uriUtils';

// Import our new tutorial hook instead of the old tutorial data
import { useTutorial } from '@/tutorials';

import type { BasePageProps } from '@/types/pages/index';
import type { GrowthEntryUI, StoolEntryUI, UriEntryUI, ProgressEntryUI, ProgressTabType } from '@/types/core/progress';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { BaseHeaderProps } from '@/components/common/layout/BaseHeader';

interface NewPatientData {
  name?: string;
  dateOfBirth?: string;
  intake?: {
    date?: string;
    initialAssessment?: {
      sex?: 'male' | 'female' | 'unknown';
      breed?: string;
      notes?: string;
    };
  };
}

const ProgressPage: React.FC<BasePageProps> = ({ setCurrentPage, currentPage }) => {
  // URL params for tab state
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Active tab from URL or default to 'growth'
  const activeTab: ProgressTabType = 
    (searchParams.get('tab') as ProgressTabType) || 'growth';
  
  // Use our new tutorial hook instead of the old tutorial state
  const { 
    topics: tutorialTopics, 
    activeTutorial,
    isLoading: isTutorialLoading,
    error: tutorialError,
    selectTutorial: handleTutorialSelect,
    clearTutorial
  } = useTutorial({ 
    feature: 'progress', 
    context: activeTab 
  });
    
  // Update URL when tab changes
  const handleTabChange = (tab: ProgressTabType) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('tab', tab);
    setSearchParams(newSearchParams);
  };
  
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Get patient context
  const { selectedPatientId, setSelectedPatientId, setLastVisitedPage } = usePatientContext();
  const [currentPatient, setCurrentPatient] = useState<PatientProfile | null>(null);
  
  // Update last visited page when location changes
  useEffect(() => {
    setLastVisitedPage(location.pathname + location.search);
  }, [location, setLastVisitedPage]);
  
  // Entry management
  const [isLoading, setIsLoading] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [forceRefresh, setForceRefresh] = useState(0);

  // Hooks
  const { currentUser } = useAuth();
  const {
    patients,
    isLoading: patientsLoading,
    error: patientError,
    reloadPatients
  } = usePatients(currentUser?.uid);
  const patientStatus = usePatientStatusState(patients, patientsLoading);
  const { isExpanded, setExpanded, reset: resetExpansion } = useEntryExpansion();
  
  // Custom hooks for entry management with service initialization
  const {
    entries: weightEntries,
    setEntries: setWeightEntries,
    isLoading: weightEntriesLoading,
    error: weightEntriesError,
    isInitializing: isWeightInitializing,
    isInitialized: isWeightInitialized,
    retryInitialization: retryWeightInit,
    addEntry: addWeightEntry,
    updateEntry: updateWeightEntry,
    deleteEntry: deleteWeightEntry,
    reloadEntries: loadWeightEntries
  } = useWeightEntries(currentUser?.uid, selectedPatientId?.valueOf());
  
  const {
    entries: stoolEntries,
    setEntries: setStoolEntries,
    isLoading: stoolEntriesLoading,
    error: stoolEntriesError,
    isInitializing: isStoolInitializing,
    isInitialized: isStoolInitialized,
    retryInitialization: retryStoolInit,
    addEntry: addStoolEntry,
    updateEntry: updateStoolEntry,
    deleteEntry: deleteStoolEntry,
    reloadEntries: loadStoolEntries
  } = useStoolEntries(currentUser?.uid, selectedPatientId?.valueOf());
  
  const {
    entries: uriEntries,
    setEntries: setUriEntries,
    isLoading: uriEntriesLoading,
    error: uriEntriesError,
    isInitializing: isUriInitializing,
    isInitialized: isUriInitialized,
    retryInitialization: retryUriInit,
    addEntry: addUriEntry,
    updateEntry: updateUriEntry,
    deleteEntry: deleteUriEntry,
    reloadEntries: loadUriEntries
  } = useUriEntries(currentUser?.uid, selectedPatientId?.valueOf());

  // Force refresh entries when needed
  useEffect(() => {
    if (forceRefresh > 0) {
      if (currentUser?.uid && selectedPatientId) {
        if (isWeightInitialized) loadWeightEntries();
        if (isStoolInitialized) loadStoolEntries();
        if (isUriInitialized) loadUriEntries();
      }
    }
  }, [
    forceRefresh,
    currentUser, 
    selectedPatientId,
    isWeightInitialized,
    isStoolInitialized,
    isUriInitialized,
    loadWeightEntries,
    loadStoolEntries,
    loadUriEntries
  ]);

  // Set current patient data when selected patient changes
  useEffect(() => {
    if (selectedPatientId && patients.length > 0) {
      const patient = patients.find(p => p.id.valueOf() === selectedPatientId.valueOf());
      setCurrentPatient(patient || null);
    } else {
      setCurrentPatient(null);
    }
  }, [selectedPatientId, patients]);

  // Reset expansion state when patient changes
  useEffect(() => {
    resetExpansion();
  }, [selectedPatientId, resetExpansion]);

  // Get active tab loading and error states
  const isActiveTabInitializing = 
    (activeTab === 'growth' && isWeightInitializing) ||
    (activeTab === 'stool' && isStoolInitializing) ||
    (activeTab === 'uri' && isUriInitializing);
    
  const activeTabInitError = 
    (activeTab === 'growth' && weightEntriesError) ||
    (activeTab === 'stool' && stoolEntriesError) ||
    (activeTab === 'uri' && uriEntriesError);
    
  // Get active tab entry loading states  
  const isActiveTabEntriesLoading = 
    (activeTab === 'growth' && weightEntriesLoading) ||
    (activeTab === 'stool' && stoolEntriesLoading) ||
    (activeTab === 'uri' && uriEntriesLoading);
    
  // Overall loading state
  const isPageLoading = patientsLoading || isActiveTabEntriesLoading || isActiveTabInitializing;

  const handlePatientChange = useCallback((patientId: PatientId | undefined) => {
    setSelectedPatientId(patientId);
    resetExpansion();
    setCurrentPatient(null);
    setErrorMessage(null);
  }, [resetExpansion, setSelectedPatientId]);

  const handleNewPatient = useCallback(async (patientData: NewPatientData): Promise<void> => {
    try {
      if (!currentUser) throw new Error('No authenticated user');

      const newPatient = await patientRecordService.createPatient(currentUser.uid, {
        name: patientData.name || '',
        dateOfBirth: patientData.dateOfBirth || new Date().toISOString(),
        intake: patientData.intake
      });

      await reloadPatients();

      if (newPatient.id) {
        setSelectedPatientId(newPatient.id);
        setCurrentPatient(newPatient);
      }
    } catch (error) {
      console.error("Error saving patient:", error);
      setErrorMessage('Error saving patient. Please try again.');
    }
  }, [currentUser, reloadPatients, setSelectedPatientId]);

  // Entry management handlers
  const handleAddEntry = useCallback(() => {
    if (!selectedPatientId) {
      setErrorMessage('Please select a patient before adding an entry.');
      return;
    }

    try {
      setErrorMessage(null);
      const entryType = activeTab;
      const newEntry = createEmptyEntry(
        entryType,
        selectedPatientId.valueOf()
      );

      const tempEntry = {
        ...newEntry,
        id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isNew: true
      };

      // Add to the appropriate entry list based on type
      if (entryType === 'growth') {
        setWeightEntries(prev => [tempEntry as GrowthEntryUI, ...prev]);
      } else if (entryType === 'stool') {
        setStoolEntries(prev => [tempEntry as StoolEntryUI, ...prev]);
      } else if (entryType === 'uri') {
        setUriEntries(prev => [tempEntry as UriEntryUI, ...prev]);
      }
      
      setEditingEntryId(tempEntry.id);
      setExpanded(tempEntry.id, true);
    } catch (error) {
      console.error(`Error creating ${activeTab} entry:`, error);
      setErrorMessage(`Unable to create new ${activeTab} entry. Please try again later.`);
    }
  }, [selectedPatientId, activeTab, setExpanded]);

  const handleUpdateEntry = useCallback(async (entryId: string, updates: Partial<ProgressEntryUI>) => {
    try {
      if (!currentUser?.uid || !selectedPatientId) return;

      // Special case for removing temporary entries (cancel button clicked)
      if (updates.isRemoved) {
        // Just remove the entry from our local state, no server update needed
        if (entryId.startsWith('temp-')) {
          if (activeTab === 'growth') {
            setWeightEntries(prev => prev.filter(e => e.id !== entryId));
          } else if (activeTab === 'stool') {
            setStoolEntries(prev => prev.filter(e => e.id !== entryId));
          } else if (activeTab === 'uri') {
            setUriEntries(prev => prev.filter(e => e.id !== entryId));
          }
          setEditingEntryId(null);
          return;
        }
      }
      
      // Update UI state first
      setEditingEntryId(null);
      
      // Set loading state
      setIsLoading(true);
      
      // Check if this is a temporary entry (new entry)
      if (entryId.startsWith('temp-')) {
        // This is a new entry, so use addEntry instead of updateEntry
        const completeEntry: Partial<ProgressEntryUI> = {
          ...updates,
          patientId: selectedPatientId.valueOf(),
          type: activeTab
        };
        
        // Add the entry to the appropriate service
        if (activeTab === 'growth') {
          await addWeightEntry({
            ...completeEntry as GrowthEntryUI,
            id: entryId,
          });
          // Remove temporary entry from UI
          setWeightEntries(prev => prev.filter(e => e.id !== entryId));
        } else if (activeTab === 'stool') {
          await addStoolEntry({
            ...completeEntry as StoolEntryUI,
            id: entryId,
          });
          setStoolEntries(prev => prev.filter(e => e.id !== entryId));
        } else if (activeTab === 'uri') {
          await addUriEntry({
            ...completeEntry as UriEntryUI,
            id: entryId,
            type: 'uri'
          });
          setUriEntries(prev => prev.filter(e => e.id !== entryId));
        }
      } else {
        // This is an existing entry, use updateEntry with appropriate type conversion
        if (activeTab === 'growth') {
          await updateWeightEntry(entryId, asGrowthEntryUpdate(updates));
        } else if (activeTab === 'stool') {
          await updateStoolEntry(entryId, asStoolEntryUpdate(updates));
        } else if (activeTab === 'uri') {
          await updateUriEntry(entryId, asUriEntryUpdate(updates));
        }
      }
      
      // Update UI state after successful update/add
      setExpanded(entryId, false);
      
      // Force a refresh to reload the data
      setForceRefresh(prev => prev + 1);
      
    } catch (error) {
      console.error(`Error updating ${activeTab} entry:`, error);
      setErrorMessage(`Error updating ${activeTab} entry: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser, 
    selectedPatientId, 
    activeTab, 
    setExpanded,
    addWeightEntry,
    addStoolEntry,
    addUriEntry,
    updateWeightEntry,
    updateStoolEntry,
    updateUriEntry
  ]);

  const handleDeleteEntry = useCallback(async (entryId: string) => {
    try {
      if (!currentUser?.uid || !selectedPatientId) return;

      setIsLoading(true);

      // Delete from the appropriate service based on active tab
      if (activeTab === 'growth') {
        await deleteWeightEntry(entryId);
      } else if (activeTab === 'stool') {
        await deleteStoolEntry(entryId);
      } else if (activeTab === 'uri') {
        await deleteUriEntry(entryId);
      }

      setEditingEntryId(null);
      setForceRefresh(prev => prev + 1);
    } catch (error) {
      console.error(`Error deleting ${activeTab} entry:`, error);
      setErrorMessage(`Error deleting ${activeTab} entry. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser, 
    selectedPatientId, 
    activeTab,
    deleteWeightEntry,
    deleteStoolEntry,
    deleteUriEntry
  ]);

  const headerProps: BaseHeaderProps = {
    currentPage,
    onNavigation: setCurrentPage,
    onLogout: async () => {
      try {
        await signOut(auth);
      } catch (error) {
        console.error('Error logging out:', error);
      }
    }
  };

  // Show initialization error with retry option for active tab
  if (activeTabInitError) {
    return (
      <PageLayout headerProps={headerProps}>
        <div className="p-4 md:p-8 mt-header">
          <div className="bg-white shadow-sm rounded-lg p-4 md:p-6 flex flex-col items-center justify-center min-h-[300px]">
            <div className="text-center text-red-600 max-w-md p-6">
              <p className="text-lg font-semibold">Unable to Load Data</p>
              <p className="mt-2">We encountered a problem initializing the service: {activeTabInitError.message}</p>
              <button
                onClick={() => {
                  // Call the appropriate retry function
                  if (activeTab === 'growth') retryWeightInit();
                  else if (activeTab === 'stool') retryStoolInit();
                  else if (activeTab === 'uri') retryUriInit();
                }}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  // Show loading state while initializing active tab service
  if (isActiveTabInitializing) {
    return (
      <PageLayout headerProps={headerProps}>
        <div className="p-4 md:p-8 mt-header">
          <div className="bg-white shadow-sm rounded-lg p-4 md:p-6 flex flex-col items-center justify-center min-h-[300px]">
            <p className="text-lg text-gray-600">Initializing service...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout headerProps={headerProps}>
      <div 
        className="transition-opacity duration-300 ease-in-out"
        style={{ opacity: isPageLoading ? '0.5' : '1' }}
      >
        <TopHeader
          selectedPatient={selectedPatientId}
          patients={patients}
          onPatientChange={handlePatientChange}
          onNewPatient={handleNewPatient}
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

        {errorMessage && (
          <div className="mb-4 bg-red-50 p-4 rounded-md border border-red-200">
            <p className="text-red-700">{errorMessage}</p>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-sm text-red-600 underline mt-1"
            >
              Dismiss
            </button>
          </div>
        )}

        <PatientStateDisplay
          status={patientStatus}
          selectedPatient={selectedPatientId}
          onAddNew={() => handleNewPatient({ name: "New Kitten" })}
          emptyMessage={`Please add a kitten to track ${activeTab === 'growth' ? 'weight' : activeTab} data.`}
          isLoading={patientsLoading}
        >
          {/* Patient information with photo display using KittenPhotoWidget */}
          {selectedPatientId && (
            <KittenPhotoWidget 
              patientId={selectedPatientId}
              patientName={currentPatient?.name}
              className="mb-6" 
            />
          )}

          {/* Using ContentContainer component for consistent styling */}
          <ContentContainer>
            <ProgressContent
              selectedPatient={selectedPatientId?.valueOf() || ''}
              patientData={currentPatient}
              entries={activeTab === 'growth' ? weightEntries : 
                      activeTab === 'stool' ? stoolEntries : uriEntries}
              isLoading={activeTab === 'growth' ? weightEntriesLoading : 
                        activeTab === 'stool' ? stoolEntriesLoading : uriEntriesLoading}
              error={activeTab === 'growth' ? weightEntriesError : 
                    activeTab === 'stool' ? stoolEntriesError : uriEntriesError}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              onAddEntry={handleAddEntry}
              onUpdateEntry={handleUpdateEntry}
              onDeleteEntry={handleDeleteEntry}
              isDeleting={isLoading}
              isExpanded={isExpanded}
              setExpanded={setExpanded}
              editingEntryId={editingEntryId}
              setEditingEntryId={setEditingEntryId}
            />
          </ContentContainer>
        </PatientStateDisplay>
      </div>
    </PageLayout>
  );
};

export default ProgressPage;