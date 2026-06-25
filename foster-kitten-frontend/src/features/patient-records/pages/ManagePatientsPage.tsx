/**
 * File: ManagePatientsPage.tsx
 * Path: src/features/patient-records/pages
 */

// src/features/patient-records/pages/ManagePatientsPage.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import TopHeader from '@/components/common/layout/TopHeader';
import PageLayout from '@/components/common/layout/PageLayout';
import ContentContainer from '@/components/common/layout/ContentContainer';
import SafeArea from '@/components/common/layout/SafeArea';
import { ErrorAlert } from '@/components/common/ui/ErrorAlert';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import { useTutorial } from '@/tutorials';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import PatientListView from '@/features/patient-records/components/manage/PatientListView';
import { useManagePatients } from '@/features/patient-records/hooks/useManagePatients';
import { getButtonClasses } from '@/lib/theme';
import type { BasePageProps } from '@/types/pages';
import type { NewPatientData, PatientId } from '@/domain/patient';

interface ManagePatientsPageProps extends BasePageProps {
  onLogout: () => Promise<void>;
}

const ManagePatientsPage: React.FC<ManagePatientsPageProps> = ({
  currentPage,
  setCurrentPage,
  onLogout
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { setSelectedPatientId } = usePatientContext();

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

  // State for view preferences
  const [viewType, setViewType] = useState<'table' | 'card'>('table');

  // Use the custom hook for patient data management
  const {
    patients,
    filteredPatients,
    isLoading,
    error,
    filters,
    setFilters,
    sortConfig,
    setSortConfig,
    selectedPatients,
    togglePatientSelection,
    clearSelection,
    deletePatients,
    isDeleting,
    archivePatients,
    isArchiving,
    searchTerm,
    setSearchTerm
  } = useManagePatients(currentUser?.uid);

  // Navigation handlers
  const handleNavigation = {
    toPage: (page: string) => {
      switch (page) {
        case 'home':
          navigate('/home');
          break;
        case 'progress':
          navigate('/progress');
          break;
        case 'analytics':
          navigate('/analytics');
          break;
        default:
          navigate('/patients/records');
      }
    },

    toNewPatient: async (patientData: NewPatientData) => {
      // Handle patientData if needed
      navigate('/patients/records/new');
    },

    toPatientDetails: (patientId: PatientId) => {
      setSelectedPatientId(patientId);
      navigate(`/patients/records/${patientId.valueOf()}`);
    },

    toRecords: () => {
      navigate('/patients/records');
    }
  };

  const headerProps = {
    currentPage,
    onNavigation: handleNavigation.toPage,
    onLogout
  };

  return (
    <PageLayout headerProps={headerProps}>
      <div className="min-h-[90vh] overflow-hidden">
        <div className="transition-opacity duration-300 ease-in-out">
          <TopHeader
            patients={patients} // Pass the patients data
            selectedPatient={undefined} // No patient selected on manage page
            onPatientChange={(id) => id && handleNavigation.toPatientDetails(id)}
            onNewPatient={handleNavigation.toNewPatient}
            showDecoration={true}
            showBackButton={true}
            onBackClick={handleNavigation.toRecords}
          />
        </div>

        <div className="p-4 md:p-8 mt-header">
          <SafeArea position="both">
            <ContentContainer className="min-h-[calc(100vh-120px)] border-2 border-purple-200">
              <div className="space-y-6">
                {error && (
                  <ErrorAlert message={error.message} />
                )}


                {isLoading ? (
                  <div className="flex justify-center items-center h-64">
                    <CircularProgress size={32} sx={{ color: '#10b981' }} />
                    <span className="ml-2 text-gray-600">Loading patients...</span>
                  </div>
                ) : (
                  <PatientListView
                    patients={filteredPatients}
                    viewType={viewType}
                    setViewType={setViewType}
                    onViewPatient={handleNavigation.toPatientDetails}
                    onSelectPatient={togglePatientSelection}
                    selectedPatients={selectedPatients}
                    clearSelection={clearSelection}
                    deletePatients={deletePatients}
                    isDeleting={isDeleting}
                    archivePatients={archivePatients}
                    isArchiving={isArchiving}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    filters={filters}
                    setFilters={setFilters}
                    sortConfig={sortConfig}
                    setSortConfig={setSortConfig}
                  />
                )}
              </div>
            </ContentContainer>
          </SafeArea>
        </div>
      </div>
    </PageLayout>
  );
};

export default ManagePatientsPage;