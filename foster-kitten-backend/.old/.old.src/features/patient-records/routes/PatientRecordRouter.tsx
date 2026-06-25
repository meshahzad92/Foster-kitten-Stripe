/**
 * File: PatientRecordRouter.tsx
 * Path: src/features/patient-records/routes
 */

// src/features/patient-records/routes/PatientRecordRouter.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import PatientRecordsPage from '@/features/patient-records/PatientRecordsPage';
import ManagePatientsPage from '@/features/patient-records/pages/ManagePatientsPage';
import { PatientListProvider } from '../context/PatientListContext';
import { ROUTES } from '@/constants/routes';
import type { AuthenticatedPageProps } from '@/types/pages';

export const PatientRecordRouter: React.FC<AuthenticatedPageProps> = ({
  currentPage,
  setCurrentPage,
  onLogout,
  currentUser
}) => {
  return (
    <Routes>
      {/* Default route - redirects to records list */}
      <Route 
        path={ROUTES.PATIENTS.NESTED.DEFAULT} 
        element={<Navigate to={ROUTES.PATIENTS.NESTED.RECORDS} replace />} 
      />

      {/* New patient record - must come before :id pattern */}
      <Route 
        path={ROUTES.PATIENTS.NESTED.NEW_RECORD} 
        element={
          <PatientRecordsPage 
            key="new-patient-record" // Add key to force remount
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onLogout={onLogout}
            isNew
          />
        }
      />

      {/* Manage patients page */}
      <Route 
        path={ROUTES.PATIENTS.NESTED.MANAGE} 
        element={
          <ManagePatientsPage 
            key="manage-patients"
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onLogout={onLogout}
          />
        }
      />

      {/* Individual patient record */}
      <Route 
        path={ROUTES.PATIENTS.NESTED.DETAIL} 
        element={
          <PatientRecordsPage 
            key="patient-record" // Using consistent key to preserve component state
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onLogout={onLogout}
          />
        }
      />

      {/* Records list view */}
      <Route 
        path={ROUTES.PATIENTS.NESTED.RECORDS} 
        element={
          <PatientRecordsPage 
            key="patient-record" // Using same key as detail to preserve component state
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onLogout={onLogout}
          />
        }
      />

      {/* Catch any other routes and redirect */}
      <Route 
        path="*" 
        element={<Navigate to={ROUTES.PATIENTS.NESTED.RECORDS} replace />} 
      />
    </Routes>
  );
};

export default PatientRecordRouter;