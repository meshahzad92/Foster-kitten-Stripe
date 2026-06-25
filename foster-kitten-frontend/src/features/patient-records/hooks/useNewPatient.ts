/**
 * File: useNewPatient.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/useNewPatient.ts

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { createISO8601Date } from '@/domain/shared/DateType';
import { handleError } from '@/utils/error-handling';
import type { PatientId, PatientProfile, NewPatientData } from '@/domain/patient';

const createBlankPatient = (): PatientProfile => {
  const now = new Date();
  return {
    id: { __brand: 'PatientId', value: 'temp-' + now.getTime() } as unknown as PatientId,
    name: '',
    dateOfBirth: createISO8601Date(now),
    intake: {
      date: createISO8601Date(now),
      initialAssessment: {
        sex: 'unknown',
        breed: undefined,
        notes: undefined
      }
    },
    status: 'active',
    metadata: {
      createdAt: createISO8601Date(now),
      updatedAt: createISO8601Date(now),
      version: 1
    }
  };
};

export const useNewPatient = () => {
  const { currentUser } = useAuth();
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setPatient(createBlankPatient());
  }, []);

  const validatePatient = useCallback((patient: PatientProfile): boolean => {
    if (!patient.name.trim()) {
      throw new Error('Patient name is required');
    }

    if (!patient.intake.initialAssessment.sex) {
      throw new Error('Sex must be specified');
    }

    return true;
  }, []);

  const updatePatient = useCallback(async (updates: Partial<PatientProfile>): Promise<void> => {
    if (!patient) return;

    setPatient(current => {
      if (!current) return null;

      return {
        ...current,
        ...updates,
        metadata: {
          ...current.metadata,
          updatedAt: createISO8601Date(new Date())
        }
      };
    });
  }, [patient]);

  const savePatient = useCallback(async (): Promise<PatientProfile | null> => {
    if (!patient || !currentUser) return null;

    try {
      setIsSaving(true);
      setError(null);

      validatePatient(patient);
      
      // Create a new patient data object from the current patient state
      const newPatientData: NewPatientData = {
        name: patient.name,
        dateOfBirth: patient.dateOfBirth,
        intake: {
          date: patient.intake.date,
          initialAssessment: {
            sex: patient.intake.initialAssessment.sex,
            breed: patient.intake.initialAssessment.breed,
            notes: patient.intake.initialAssessment.notes
          }
        }
      };
      
      // Create the patient instead of trying to get a non-existent one
      return await patientRecordService.createPatient(currentUser.uid, newPatientData);
    } catch (err) {
      const error = handleError(err, {
        defaultMessage: 'Failed to create patient record',
        code: 'CREATE_PATIENT_ERROR'
      });
      setError(error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [patient, currentUser, validatePatient]);

  return {
    patient,
    updatePatient,
    savePatient,
    isSaving,
    error
  };
};