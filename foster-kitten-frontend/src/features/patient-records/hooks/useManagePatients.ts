/**
 * File: useManagePatients.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/useManagePatients.ts

import { useState, useEffect, useMemo, useCallback } from 'react';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { useAuth } from '@/features/auth/context/AuthContext';
import { 
  DEFAULT_FILTER, 
  DEFAULT_SORT 
} from '@/features/patient-records/types/filters';
import type { 
  PatientFilter, 
  SortConfig 
} from '@/features/patient-records/types/filters';
import type { PatientProfile, PatientId, ISO8601Date } from '@/domain/patient';
import { createPatientId } from '@/domain/patient';
import { createExamplePatient, isExamplePatient, EXAMPLE_PATIENT_ID } from '../utils/examplePatient';

// Interface for patient with additional analytics data for filter operations
interface EnhancedPatient extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number | null;
    lastUpdated?: Date;
  };
}

// Hook return type
interface UseManagePatientsReturn {
  patients: EnhancedPatient[];
  filteredPatients: EnhancedPatient[];
  isLoading: boolean;
  error: Error | null;
  filters: PatientFilter;
  setFilters: (filters: PatientFilter) => void;
  sortConfig: SortConfig;
  setSortConfig: (config: SortConfig) => void;
  selectedPatients: Set<string>;
  togglePatientSelection: (patientId: PatientId) => void;
  clearSelection: () => void;
  selectAll: () => void;
  deletePatients: (patientIds: PatientId[]) => Promise<void>;
  isDeleting: boolean;
  archivePatients: (patientIds: PatientId[]) => Promise<void>;
  isArchiving: boolean;
  refreshPatients: () => Promise<void>;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

/**
 * Custom hook for managing patients with filter, sort, and selection functionality
 */
export const useManagePatients = (userId?: string): UseManagePatientsReturn => {
  // Auth context for user info
  const { currentUser } = useAuth();
  
  // Patient data state
  const [patients, setPatients] = useState<EnhancedPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // Filter and sort state
  const [filters, setFilters] = useState<PatientFilter>(DEFAULT_FILTER);
  const [sortConfig, setSortConfig] = useState<SortConfig>(DEFAULT_SORT);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selection state
  const [selectedPatients, setSelectedPatients] = useState<Set<string>>(new Set());
  
  // Operation states
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  // Fetch patients data
  const fetchPatients = useCallback(async () => {
    if (!userId) {
      setPatients([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Fetch patients from service
      const fetchedPatients = await patientRecordService.getPatients(userId);
      
      // If no patients exist, show the example patient
      const patientsToShow = fetchedPatients.length === 0 
        ? [createExamplePatient()] 
        : fetchedPatients;
      
      // Fetch analytics data for each patient using the specialized weightAnalyticsService
      const enhancedPatients = await Promise.all(
        patientsToShow.map(async (patient) => {
          try {
            // Skip analytics for example patient
            if (isExamplePatient(patient.id)) {
              return {
                ...patient,
                analyticsData: {
                  ageInDays: calculateAgeInDays(patient.dateOfBirth),
                  weight: 850, // Example weight in grams
                  lastUpdated: new Date(patient.metadata.updatedAt)
                }
              };
            }
            
            // Initialize weight analytics service
            await weightAnalyticsService.initialize();
            
            // Get growth metrics using specialized service
            const response = await weightAnalyticsService.getPatientGrowthMetrics(userId, patient.id);
            
            const enhancedPatient: EnhancedPatient = {
              ...patient,
              analyticsData: {
                ageInDays: response.data?.patientInfo.ageInDays,
                weight: response.data?.weightData.lastWeight,
                lastUpdated: patient.metadata.updatedAt 
                  ? new Date(patient.metadata.updatedAt) 
                  : undefined
              }
            };
            
            return enhancedPatient;
          } catch (error) {
            // Return patient without analytics data if fetch fails
            return {
              ...patient,
              analyticsData: {
                ageInDays: calculateAgeInDays(patient.dateOfBirth),
                lastUpdated: patient.metadata.updatedAt 
                  ? new Date(patient.metadata.updatedAt) 
                  : undefined
              }
            };
          }
        })
      );
      
      setPatients(enhancedPatients);
    } catch (err) {
      console.error('Error fetching patients:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch patients'));
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Initial data fetch
  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // Calculate age in days from date of birth
  const calculateAgeInDays = (dateOfBirth: string): number => {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Apply filters and sorting to patients
  const filteredPatients = useMemo(() => {
    // Start with all patients
    let result = [...patients];
    
    // Apply search filter
    if (searchTerm) {
      const lowercaseSearch = searchTerm.toLowerCase();
      result = result.filter(patient => 
        patient.name.toLowerCase().includes(lowercaseSearch)
      );
    }
    
    // Apply status filter
    if (filters.status.length > 0) {
      result = result.filter(patient => 
        filters.status.includes(patient.status)
      );
    }
    
    // Apply age range filter
    if (filters.ageRange.min !== undefined || filters.ageRange.max !== undefined) {
      result = result.filter(patient => {
        const ageInDays = patient.analyticsData?.ageInDays || 
          calculateAgeInDays(patient.dateOfBirth);
        
        const aboveMin = filters.ageRange.min === undefined || 
          ageInDays >= filters.ageRange.min;
        
        const belowMax = filters.ageRange.max === undefined || 
          ageInDays <= filters.ageRange.max;
        
        return aboveMin && belowMax;
      });
    }
    
    // Apply weight range filter
    if (filters.weightRange.min !== undefined || filters.weightRange.max !== undefined) {
      result = result.filter(patient => {
        const weight = patient.analyticsData?.weight;
        
        // Skip patients without weight data
        if (weight === undefined || weight === null) {
          return false;
        }
        
        const aboveMin = filters.weightRange.min === undefined || 
          weight >= filters.weightRange.min;
        
        const belowMax = filters.weightRange.max === undefined || 
          weight <= filters.weightRange.max;
        
        return aboveMin && belowMax;
      });
    }
    
    // Apply sorting
    result.sort((a, b) => {
      const direction = sortConfig.direction === 'asc' ? 1 : -1;
      
      switch (sortConfig.field) {
        case 'name':
          return a.name.localeCompare(b.name) * direction;
        
        case 'dateOfBirth': {
          const aAge = a.analyticsData?.ageInDays || calculateAgeInDays(a.dateOfBirth);
          const bAge = b.analyticsData?.ageInDays || calculateAgeInDays(b.dateOfBirth);
          return (aAge - bAge) * direction;
        }
        
        case 'intake.date': {
          const aDate = new Date(a.intake.date).getTime();
          const bDate = new Date(b.intake.date).getTime();
          return (aDate - bDate) * direction;
        }
        
        case 'status':
          return a.status.localeCompare(b.status) * direction;
        
        case 'weight': {
          const aWeight = a.analyticsData?.weight || 0;
          const bWeight = b.analyticsData?.weight || 0;
          return (aWeight - bWeight) * direction;
        }
        
        case 'updatedAt': {
          const aDate = a.analyticsData?.lastUpdated?.getTime() || 
            new Date(a.metadata.updatedAt).getTime();
          const bDate = b.analyticsData?.lastUpdated?.getTime() || 
            new Date(b.metadata.updatedAt).getTime();
          return (aDate - bDate) * direction;
        }
        
        default:
          return 0;
      }
    });
    
    return result;
  }, [patients, searchTerm, filters, sortConfig]);

  // Toggle selection of a patient
  const togglePatientSelection = useCallback((patientId: PatientId) => {
    setSelectedPatients(prevSelected => {
      const newSelected = new Set(prevSelected);
      const id = patientId.valueOf();
      
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      
      return newSelected;
    });
  }, []);

  // Clear all selections
  const clearSelection = useCallback(() => {
    setSelectedPatients(new Set());
  }, []);

  // Select all filtered patients
  const selectAll = useCallback(() => {
    const allIds = new Set(filteredPatients.map(p => p.id.valueOf()));
    setSelectedPatients(allIds);
  }, [filteredPatients]);

  // Delete patients
  const deletePatients = useCallback(async (patientIds: PatientId[]) => {
    if (!userId || patientIds.length === 0) return;
    
    setIsDeleting(true);
    
    try {
      // Separate example patient from real patients
      const realPatientIds = patientIds.filter(id => !isExamplePatient(id));
      const hasExamplePatient = patientIds.some(id => isExamplePatient(id));
      
      // Delete real patients from Firebase
      if (realPatientIds.length > 0) {
        await Promise.all(
          realPatientIds.map(id => 
            patientRecordService.deletePatient(userId, id.valueOf())
          )
        );
      }
      
      // If example patient was "deleted", just remove it from the display
      if (hasExamplePatient) {
        // The example patient will be hidden after refresh since we now have real patients
        // or if all patients were deleted, it will reappear
      }
      
      // Remove deleted patients from selection
      setSelectedPatients(prev => {
        const newSelected = new Set(prev);
        patientIds.forEach(id => newSelected.delete(id.valueOf()));
        return newSelected;
      });
      
      // Refresh patient list
      await fetchPatients();
    } catch (err) {
      console.error('Error deleting patients:', err);
      setError(err instanceof Error ? err : new Error('Failed to delete patients'));
    } finally {
      setIsDeleting(false);
    }
  }, [userId, fetchPatients]);

  // Archive patients (change status to 'archived')
  const archivePatients = useCallback(async (patientIds: PatientId[]) => {
    if (!userId || patientIds.length === 0) return;
    
    setIsArchiving(true);
    
    try {
      // Filter out example patient - it cannot be archived
      const realPatientIds = patientIds.filter(id => !isExamplePatient(id));
      
      if (realPatientIds.length > 0) {
        // Update each patient's status
        await Promise.all(
          realPatientIds.map(id => 
            patientRecordService.updatePatient(userId, id.valueOf(), {
              status: 'archived',
              discharge: {
                date: new Date().toISOString().split('T')[0] as ISO8601Date,
                reason: 'other',
                finalAssessment: {
                  notes: 'Archived via batch operation.'
                }
              }
            })
          )
        );
      }
      
      // Clear selection
      clearSelection();
      
      // Refresh patient list
      await fetchPatients();
    } catch (err) {
      console.error('Error archiving patients:', err);
      setError(err instanceof Error ? err : new Error('Failed to archive patients'));
    } finally {
      setIsArchiving(false);
    }
  }, [userId, fetchPatients, clearSelection]);

  // Function to refresh patients data
  const refreshPatients = useCallback(async () => {
    await fetchPatients();
  }, [fetchPatients]);

  return {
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
    selectAll,
    deletePatients,
    isDeleting,
    archivePatients,
    isArchiving,
    refreshPatients,
    searchTerm,
    setSearchTerm
  };
};

export default useManagePatients;