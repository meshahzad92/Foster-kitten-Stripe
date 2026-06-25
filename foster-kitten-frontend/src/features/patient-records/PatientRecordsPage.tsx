/**
 * File: PatientRecordsPage.tsx
 * Path: src/features/patient-records
 */

// src/features/patient-records/PatientRecordsPage.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import TopHeader from '@/components/common/layout/TopHeader';
import PageLayout from '@/components/common/layout/PageLayout';
import SafeArea from '@/components/common/layout/SafeArea';
import { NewPatientRecord } from '@/features/patient-records/components/NewPatientRecord';
import { ErrorAlert } from '@/components/common/ui/ErrorAlert';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';
import { usePhotoUpload } from '@/features/patient-records/hooks/usePhotoUpload';
import { createPatientId } from '@/domain/patient';
import { PatientStateDisplay } from '@/components/common/components/PatientStateDisplay';
import { usePatientStatusState } from '@/hooks/usePatientStatusState';
import { usePatients } from '@/features/progress/hooks/common/usePatients';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import { useTutorial } from '@/tutorials';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import { Button } from '@mui/material';

// Import section components
import { PatientStatusSection } from './components/sections/PatientStatusSection';
import { KittenPhotoSection } from './components/sections/KittenPhotoSection';
import { DiagnosisSection } from './components/sections/DiagnosisSection';
import { PatientInfoSection } from './components/sections/PatientInfoSection';
import { MedicationsSection } from './components/sections/MedicationsSection';
import { TreatmentProtocolsSection } from './components/sections/TreatmentProtocolsSection';

// Import tab navigation components
import { TabNavigation, TabContent } from './components/navigation/TabNavigation';
import { MoreSectionsView } from './components/navigation/MoreSectionsView';
import { useTabNavigation } from './hooks/useTabNavigation';
import { DEFAULT_TABS } from './utils/tabViewUtils';

import type { BasePageProps } from '@/types/pages';
import type { NewPatientData, PatientId, PatientProfile } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';

interface PatientRecordsPageProps extends BasePageProps {
  isNew?: boolean;
  onLogout: () => Promise<void>;
}

const PatientRecordsPage: React.FC<PatientRecordsPageProps> = ({
  currentPage,
  setCurrentPage,
  onLogout,
  isNew = false
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  // Get patient context for selection state
  const { selectedPatientId, setSelectedPatientId, setLastVisitedPage } = usePatientContext();

  // Initialize tutorial system for patient records
  const {
    topics: tutorialTopics,
    activeTutorial,
    isLoading: isTutorialLoading,
    error: tutorialError,
    selectTutorial: handleTutorialSelect,
    clearTutorial
  } = useTutorial({
    feature: 'patients'
  });

  // Track page visits for patient context
  useEffect(() => {
    setLastVisitedPage(location.pathname + location.search);
  }, [location, setLastVisitedPage]);

  // Simple effect to sync URL and context once on initial load
  useEffect(() => {
    // Skip this effect for the new patient page
    if (isNew) return;

    // Only run this effect once on initial load
    if (id && (!selectedPatientId || selectedPatientId.valueOf() !== id)) {
      console.log('Initializing patient selection from URL:', id);
      setSelectedPatientId(createPatientId(id));
    } else if (selectedPatientId && !id) {
      // If we have a selectedPatientId but no ID in the URL, update the URL
      console.log('Updating URL from context:', selectedPatientId.valueOf());
      navigate(`/patients/records/${selectedPatientId.valueOf()}`, { replace: true });
    }
  }, []);  // Empty dependency array means this runs once on mount

  // Get the patient list for status determination
  const {
    patients,
    isLoading: patientsLoading,
    error: patientsError
  } = usePatients(currentUser?.uid);

  // Use the patient status state hook
  const patientStatus = usePatientStatusState(patients, patientsLoading);

  // Simple loading state for transitions
  const [isNavigating, setIsNavigating] = useState(false);

  // Use the patient ID from context for data fetching
  const {
    patient,
    isLoading: patientLoading,
    error: patientError,
    isSaving: patientSaving,
    updatePatient,
    refetchPatient
  } = usePatientRecord(selectedPatientId ? selectedPatientId.valueOf() : undefined);

  // Initialize photo upload hook
  const { isUploading, uploadPhoto, deletePhoto } = usePhotoUpload(
    selectedPatientId ? selectedPatientId.valueOf() : undefined
  );

  // Simplify - use a single loading state
  const isLoading = patientsLoading || patientLoading;

  // Initialize tab navigation system
  const {
    activeTab,
    setActiveTab,
    tabs
  } = useTabNavigation({
    defaultTabId: 'info'
  });

  // Check if we're viewing the "More" tab
  const isMoreView = activeTab === 'more';

  // Handle navigation between patients with the ProgressPage pattern
  const handlePatientChange = (patientId: PatientId | undefined) => {
    // Update the patient context
    setSelectedPatientId(patientId);

    // Update URL to match
    if (patientId) {
      navigate(`/patients/records/${patientId.valueOf()}`);

      // Explicitly trigger a refetch to ensure latest data
      if (refetchPatient) {
        refetchPatient();
      }
    }
  };

  // Handle new patient creation
  const handleNewPatient = async (patientData: NewPatientData): Promise<void> => {
    // Navigate to new patient form
    navigate('/patients/records/new');
  };

  // Navigation handlers
  const handleNavigation = {
    toPage: (page: string) => {
      // Build query param for patient ID to pass between pages
      const patientParam = selectedPatientId ? `?patientId=${selectedPatientId.valueOf()}` : '';

      switch (page) {
        case 'home':
          navigate('/home');
          break;
        case 'progress':
          navigate(`/progress${patientParam}`);
          break;
        case 'analytics':
          navigate(`/analytics${patientParam}`);
          break;
        default:
          navigate('/patients/records');
      }
    },

    toManagePatients: () => {
      navigate('/patients/manage');
    }
  };

  const headerProps = {
    currentPage,
    onNavigation: handleNavigation.toPage,
    onLogout
  };

  // If we're on the "new patient" page, we don't need patient status logic
  if (isNew) {
    return (
      <PageLayout headerProps={headerProps}>
        <div className="min-h-[90vh] overflow-hidden">
          <div
            className="transition-opacity duration-300 ease-in-out"
            style={{ opacity: isLoading ? '0.5' : '1' }}
          >
            <TopHeader
              selectedPatient={undefined}
              onPatientChange={handlePatientChange}
              patients={patients || []}
              onNewPatient={handleNewPatient}
              showDecoration={true}
              tutorialTopics={tutorialTopics}
              onSelectTutorial={handleTutorialSelect}
            />
          </div>

          <div className="p-4 md:p-8 mt-header pb-header">
            {/* Display active tutorial if one is selected */}
            {activeTutorial && (
              <TutorialContent
                tutorial={activeTutorial}
                onClose={clearTutorial}
              />
            )}

            {/* NewPatientRecord component will have its own white background */}
            <NewPatientRecord />
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout headerProps={headerProps}>
      <div className="min-h-[90vh] overflow-hidden">
        <div
          className="transition-opacity duration-300 ease-in-out"
          style={{ opacity: isLoading ? '0.5' : '1' }}
        >
          <TopHeader
            selectedPatient={selectedPatientId}
            onPatientChange={handlePatientChange}
            patients={patients || []}
            onNewPatient={handleNewPatient}
            showDecoration={true}
            tutorialTopics={tutorialTopics}
            onSelectTutorial={handleTutorialSelect}
          />
        </div>

        <div className="p-4 md:p-8 mt-header pb-header">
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

          {patientError && (
            <ErrorAlert message={patientError.message} />
          )}

          <SafeArea position="both">
            <PatientStateDisplay
              status={patientStatus}
              selectedPatient={selectedPatientId}
              onAddNew={() => navigate('/patients/records/new')}
              emptyMessage="Please add a kitten to view patient records."
              isLoading={isLoading}
            >
              {/* Removed ContentContainer - content renders directly */}
              {patient ? (
                <div className="space-y-3">
                  {/* Tab Navigation */}
                  <TabNavigation 
                    tabs={tabs}
                    activeTab={activeTab}
                    onChange={setActiveTab}
                  />
                  
                  {/* Tab Content */}
                  {isMoreView ? (
                    <MoreSectionsView 
                      tabs={tabs}
                      activeTab={activeTab}
                      onSelectTab={setActiveTab}
                    />
                  ) : (
                    <div>
                      <TabContent activeTab={activeTab} tabId="info">
                        {patient && (
                          <PatientInfoSection
                            patient={patient}
                            isSaving={patientSaving}
                            onFieldUpdate={async (field, value) => {
                              // Create update object based on field being updated
                              const updates: Partial<PatientProfile> = {};
                              
                              if (field === 'name') {
                                updates[field] = value as string;
                              } else if (field === 'dateOfBirth') {
                                updates[field] = value as ISO8601Date;
                              } else if (field === 'intake') {
                                updates.intake = value as typeof patient.intake;
                              }
                              
                              await updatePatient(updates);
                            }}
                            className="h-full"
                          />
                        )}
                      </TabContent>
                      
                      <TabContent activeTab={activeTab} tabId="status">
                        {patient && (
                          <PatientStatusSection
                            patient={patient}
                            onUpdateStatus={async (updatedStatus) => {
                              // Empty async function to satisfy Promise<void> return type
                              return Promise.resolve();
                            }}
                            isUpdating={false}
                          />
                        )}
                      </TabContent>
                      
                      <TabContent activeTab={activeTab} tabId="diagnosis">
                        {patient && (
                          <DiagnosisSection 
                            patientId={patient.id.toString()}
                            className="w-full"
                          />
                        )}
                      </TabContent>
                      
                      {/* Temporarily commented out during implementation phase
                      // New Medication Section
                      <TabContent activeTab={activeTab} tabId="medications">
                        {patient && (
                          <MedicationsSection 
                            patientId={patient.id.toString()}
                            className="w-full"
                          />
                        )}
                      </TabContent>
                      
                      // New Treatment Protocols Section
                      <TabContent activeTab={activeTab} tabId="treatments">
                        {patient && (
                          <TreatmentProtocolsSection 
                            patientId={patient.id.toString()}
                            className="w-full"
                          />
                        )}
                      </TabContent>
                      */}
                      
                      <TabContent activeTab={activeTab} tabId="photo">
                        {patient && (
                          <KittenPhotoSection
                            patient={patient}
                            isUploading={isUploading}
                            onPhotoUpdate={async (file, adjustments) => {
                              await uploadPhoto(file, adjustments);
                              if (refetchPatient) {
                                await refetchPatient();
                              }
                            }}
                            onPhotoDelete={async () => {
                              await deletePhoto();
                              if (refetchPatient) {
                                await refetchPatient();
                              }
                            }}
                            onRefreshRequest={async (patientId) => {
                              if (refetchPatient) {
                                await refetchPatient();
                              }
                            }}
                            theme="green"
                            className="h-full"
                          />
                        )}
                      </TabContent>
                    </div>
                  )}
                </div>
              ) : isLoading ? (
                <div className="py-4 px-2 bg-white/50 rounded-lg min-h-[200px]">
                  <div className="flex justify-center items-center h-full">
                    <div className="animate-pulse flex space-x-4">
                      <div className="rounded-full bg-gray-200 h-12 w-12"></div>
                      <div className="flex-1 space-y-4 py-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                selectedPatientId && <div className="bg-white rounded-lg p-4">No patient data available</div>
              )}
            </PatientStateDisplay>
          </SafeArea>
        </div>
      </div>
    </PageLayout>
  );
};

export default PatientRecordsPage;