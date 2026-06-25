/**
 * File: navigation.ts
 * Path: src/features/patient-records/utils
 */

// src/features/patient-records/utils/navigation.ts
import { useNavigate } from 'react-router-dom';
import type { PatientProfile } from '@/domain/patient';

export const usePatientNavigation = () => {
  const navigate = useNavigate();

  return {
    /**
     * Navigate to a specific patient record
     */
    toPatient: (patientId: string) => {
      navigate(`/patients/records/${patientId}`);
    },

    /**
     * Navigate to create a new patient record
     */
    toNewPatient: () => {
      navigate('/patients/records/new');
    },

    /**
     * Navigate to the patient records list
     */
    toPatientList: () => {
      navigate('/patients/records');
    },

    /**
     * Navigate back to the previous page
     */
    goBack: () => {
      navigate(-1);
    }
  };
};