/**
 * File: PatientRecordsPage.tsx
 * Path: src/features/patient-records
 */

// src/features/patient-records/PatientRecordsPage.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import TopHeader from '@/components/common/layout/TopHeader';
import PageLayout from '@/components/common/layout/PageLayout';
import ContentContainer from '@/components/common/layout/ContentContainer';
import SafeArea from '@/components/common/layout/SafeArea';
import { PatientContent } from '@/features/patient-records/components/PatientContent';
import { NewPatientRecord } from '@/features/patient-records/components/NewPatientRecord';
import { ErrorAlert } from '@/components/common/ui/ErrorAlert';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';
import { createPatientId } from '@/domain/patient';
import { PatientStateDisplay } from '@/components/common/components/PatientStateDisplay';
import { usePatientStatusState } from '@/hooks/usePatientStatusState';
import { usePatients } from '@/features/progress/hooks/common/usePatients';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import type { BasePageProps } from '@/types/pages';
import type { NewPatientData, PatientId } from '@/domain/patient';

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
    refetchPatient
  } = usePatientRecord(selectedPatientId ? selectedPatientId.valueOf() : undefined);
  
  // Simplify - use a single loading state
  const isLoading = patientsLoading || patientLoading;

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
            showManagePatientsButton={false}
          />
        </div>
  
        <div className="p-3 md:p-6 lg:p-8 mt-header">
          <ContentContainer>
            <NewPatientRecord />
          </ContentContainer>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout headerProps={headerProps}>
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
          showManagePatientsButton={true}
          onManagePatients={handleNavigation.toManagePatients}
        />
      </div>

      <div className="p-3 md:p-6 lg:p-8 mt-header">
        {patientError && (
          <ErrorAlert message={patientError.message} />
        )}

        <PatientStateDisplay
          status={patientStatus}
          selectedPatient={selectedPatientId}
          onAddNew={() => navigate('/patients/records/new')}
          emptyMessage="Please add a kitten to view patient records."
          isLoading={isLoading}
        >
          {/* Using ContentContainer component for consistent styling */}
          <ContentContainer>
            {patient ? (
              <PatientContent patient={patient} />
            ) : isLoading ? (
              <div className="py-4 px-2 bg-gray-50/50 rounded-lg min-h-[200px]">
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
              selectedPatientId && <div>No patient data available</div>
            )}
          </ContentContainer>
        </PatientStateDisplay>
      </div>
    </PageLayout>
  );
};

export default PatientRecordsPage;