/**
 * File: useMedications.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect } from 'react';
import { nanoid } from 'nanoid';

// Types
interface Medication {
  id: string;
  name: string;
  dosage?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  diagnosisId?: string;
}

interface NewMedication {
  name: string;
  dosage?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  diagnosisId?: string;
}

/**
 * Hook for managing medications for a patient
 * 
 * This is a simplified implementation that uses localStorage
 * In a real app, you'd connect this to your backend service
 */
export function useMedications(patientId: string) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load medications from localStorage on initial render
  useEffect(() => {
    const loadMedications = async () => {
      try {
        setIsLoading(true);
        // In a real app, replace with API call
        const storedData = localStorage.getItem(`medications-${patientId}`);
        const initialMedications = storedData ? JSON.parse(storedData) : [];
        setMedications(initialMedications);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsLoading(false);
      }
    };

    loadMedications();
  }, [patientId]);

  // Save medications to localStorage whenever they change
  useEffect(() => {
    if (medications.length > 0 || localStorage.getItem(`medications-${patientId}`)) {
      localStorage.setItem(`medications-${patientId}`, JSON.stringify(medications));
    }
  }, [medications, patientId]);

  // Add a new medication
  const addMedication = async (newMedication: NewMedication): Promise<Medication> => {
    try {
      const medication: Medication = {
        id: nanoid(),
        ...newMedication,
        startDate: newMedication.startDate || new Date().toISOString().split('T')[0]
      };

      setMedications(prev => [...prev, medication]);
      return medication;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Update an existing medication
  const updateMedication = async (updatedMedication: Medication): Promise<Medication> => {
    try {
      setMedications(prev => 
        prev.map(med => 
          med.id === updatedMedication.id ? updatedMedication : med
        )
      );
      return updatedMedication;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Remove a medication
  const removeMedication = async (id: string): Promise<void> => {
    try {
      setMedications(prev => prev.filter(med => med.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Get medications by diagnosis
  const getMedicationsByDiagnosis = (diagnosisId: string): Medication[] => {
    return medications.filter(med => med.diagnosisId === diagnosisId);
  };

  return {
    medications,
    isLoading,
    error,
    addMedication,
    updateMedication,
    removeMedication,
    getMedicationsByDiagnosis
  };
}