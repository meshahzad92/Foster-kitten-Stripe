/**
 * File: AnalyticsPatientInfo.tsx
 * Path: src/features/analytics/components
 */

// src/features/analytics/components/AnalyticsPatientInfo.tsx
import React from 'react';
import { PatientPhotoDisplay } from '@/components/common/photos';
import { formatAge } from '@/features/analytics/types/growth';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';
import type { PatientId } from '@/domain/patient';

interface AnalyticsPatientInfoProps {
  patientId: PatientId | string | undefined;
  patientName?: string;
}

/**
 * Component to display patient information in the analytics page
 */
export const AnalyticsPatientInfo: React.FC<AnalyticsPatientInfoProps> = ({
  patientId,
  patientName
}) => {
  if (!patientId) return null;
  
  // Get full patient data to display age
  const { patient, isLoading } = usePatientRecord(patientId);
  
  // Calculate age to display if patient data is available
  const age = patient ? 
    Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24)) : 
    null;
  
  const ageDisplay = age !== null ? formatAge(age) : '';
  
  return (
    <div className="flex items-center bg-white p-4 rounded-lg shadow-sm mb-6">
      {/* Patient photo */}
      <PatientPhotoDisplay 
        patient={patientId}
        size="medium"
        borderColor="purple"
      />
      
      {/* Patient details */}
      <div className="ml-4">
        <h3 className="text-lg font-medium text-gray-900">
          {patientName || patient?.name || (isLoading ? 'Loading...' : 'Unknown Patient')}
        </h3>
        
        <div className="flex flex-col sm:flex-row sm:items-center">
          {ageDisplay && (
            <p className="text-sm text-gray-600 font-medium">
              {ageDisplay}
            </p>
          )}
          
          {ageDisplay && <span className="hidden sm:inline mx-2 text-gray-300">•</span>}
          
          <p className="text-sm text-purple-600">
            Analytics Dashboard
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPatientInfo;