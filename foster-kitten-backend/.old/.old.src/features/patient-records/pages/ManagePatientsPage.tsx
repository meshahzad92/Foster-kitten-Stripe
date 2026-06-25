/**
 * File: ManagePatientsPage.tsx
 * Path: src/features/patient-records/pages
 */

// src/features/patient-records/pages/ManagePatientsPage.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Plus } from 'lucide-react';
import TopHeader from '@/components/common/layout/TopHeader';
import PageLayout from '@/components/common/layout/PageLayout';
import ContentContainer from '@/components/common/layout/ContentContainer';
import SafeArea from '@/components/common/layout/SafeArea';
import { ErrorAlert } from '@/components/common/ui/ErrorAlert';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import PatientListView from '@/features/patient-records/components/manage/PatientListView';
import { useManagePatients } from '@/features/patient-records/hooks/useManagePatients';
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
            showManagePatientsButton={true}
            onManagePatients={handleNavigation.toRecords}
          />
        </div>

        <div className="p-4 md:p-8 mt-header">
          <SafeArea position="both">
            <ContentContainer className="min-h-[calc(100vh-120px)]">
              <div className="space-y-6">
                {error && (
                  <ErrorAlert message={error.message} />
                )}
  
                <div className="flex justify-between items-center">
                  <h1 className="text-2xl font-bold text-gray-900">Manage Patients</h1>
                  <button
                    onClick={() => handleNavigation.toNewPatient({} as NewPatientData)}
                    className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Patient
                  </button>
                </div>
  
                {isLoading ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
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