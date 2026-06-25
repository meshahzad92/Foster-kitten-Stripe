/**
 * File: diagnosis.ts
 * Path: src/features/patient-records/types
 */

import type { 
    Diagnosis, 
    DiagnosisStatus, 
    DiagnosisSeverity, 
    DiagnosisCategory 
  } from '@/domain/diagnosis';
  
  /**
   * Filter options for diagnosis list
   */
  export interface DiagnosisFilters {
    status?: DiagnosisStatus[];
    category?: DiagnosisCategory[];
    severity?: DiagnosisSeverity[];
    dateRange?: {
      start?: string;
      end?: string;
    };
    searchTerm?: string;
  }
  
  /**
   * Props for diagnosis section component
   */
  export interface DiagnosisSectionProps {
    patientId: string;
    className?: string;
  }
  
  /**
   * Props for diagnosis detail component
   */
  export interface DiagnosisDetailProps {
    diagnosis: Diagnosis;
    onUpdate?: (updates: Partial<Diagnosis>) => Promise<void>;
    onDelete?: () => Promise<void>;
    isEditable?: boolean;
  }
  
  /**
   * Props for diagnosis list component
   */
  export interface DiagnosisListProps {
    diagnoses: Diagnosis[];
    onSelectDiagnosis?: (diagnosisId: string) => void;
    filters?: DiagnosisFilters;
    isLoading?: boolean;
  }
  
  /**
   * Props for diagnosis form component
   */
  export interface DiagnosisFormProps {
    patientId: string;
    initialValues?: Partial<Diagnosis>;
    onSubmit: (data: any) => Promise<void>;
    onCancel?: () => void;
    isSubmitting?: boolean;
  }
  
  /**
   * Statistics about a patient's diagnoses
   */
  export interface DiagnosisStatistics {
    totalCount: number;
    activeCount: number;
    resolvedCount: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
    mostRecent?: Diagnosis;
    mostSevere?: Diagnosis;
  }