/**
 * File: useTreatmentProtocols.ts
 * Path: src/features/patient-records/hooks
 */

import { useState, useEffect } from 'react';
import { nanoid } from 'nanoid';

// Types
interface TreatmentProtocol {
  id: string;
  name: string;
  description?: string;
  instructions?: string;
  duration?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  diagnosisId?: string;
}

interface NewTreatmentProtocol {
  name: string;
  description?: string;
  instructions?: string;
  duration?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  diagnosisId?: string;
}

/**
 * Hook for managing treatment protocols for a patient
 * 
 * This is a simplified implementation that uses localStorage
 * In a real app, you'd connect this to your backend service
 */
export function useTreatmentProtocols(patientId: string) {
  const [protocols, setProtocols] = useState<TreatmentProtocol[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load protocols from localStorage on initial render
  useEffect(() => {
    const loadProtocols = async () => {
      try {
        setIsLoading(true);
        // In a real app, replace with API call
        const storedData = localStorage.getItem(`protocols-${patientId}`);
        const initialProtocols = storedData ? JSON.parse(storedData) : [];
        setProtocols(initialProtocols);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsLoading(false);
      }
    };

    loadProtocols();
  }, [patientId]);

  // Save protocols to localStorage whenever they change
  useEffect(() => {
    if (protocols.length > 0 || localStorage.getItem(`protocols-${patientId}`)) {
      localStorage.setItem(`protocols-${patientId}`, JSON.stringify(protocols));
    }
  }, [protocols, patientId]);

  // Add a new protocol
  const addProtocol = async (newProtocol: NewTreatmentProtocol): Promise<TreatmentProtocol> => {
    try {
      const protocol: TreatmentProtocol = {
        id: nanoid(),
        ...newProtocol,
        startDate: newProtocol.startDate || new Date().toISOString().split('T')[0]
      };

      setProtocols(prev => [...prev, protocol]);
      return protocol;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Update an existing protocol
  const updateProtocol = async (updatedProtocol: TreatmentProtocol): Promise<TreatmentProtocol> => {
    try {
      setProtocols(prev => 
        prev.map(prot => 
          prot.id === updatedProtocol.id ? updatedProtocol : prot
        )
      );
      return updatedProtocol;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Remove a protocol
  const removeProtocol = async (id: string): Promise<void> => {
    try {
      setProtocols(prev => prev.filter(prot => prot.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  // Get protocols by diagnosis
  const getProtocolsByDiagnosis = (diagnosisId: string): TreatmentProtocol[] => {
    return protocols.filter(prot => prot.diagnosisId === diagnosisId);
  };

  return {
    protocols,
    isLoading,
    error,
    addProtocol,
    updateProtocol,
    removeProtocol,
    getProtocolsByDiagnosis
  };
}