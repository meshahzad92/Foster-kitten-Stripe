/**
 * File: DiagnosisUIMapper.ts
 * Path: src/features/patient-records/utils
 */

import { 
  IUIMapper, 
  IPartialUIMapper, 
  IArrayUIMapper 
} from '@/api/interfaces/mappers/IUIMapper';
import type { 
  Diagnosis, 
  DiagnosisId,
  Symptom,
  Medication,
  TreatmentProtocol,
  DiagnosisCategory,
  DiagnosisStatus,
  DiagnosisSeverity
} from '@/domain/diagnosis';
import { createDiagnosisId } from '@/domain/diagnosis';
import { ISO8601Date, createISO8601Date } from '@/domain/shared/DateType';
import { PatientId, createPatientId } from '@/domain/patient';

// UI representation of a diagnosis
export interface DiagnosisUI {
  id: string;
  patientId: string;
  name: string;
  category: string;
  status: string;
  severity: string;
  diagnosisDate: string; // YYYY-MM-DD format
  resolutionDate?: string; // YYYY-MM-DD format
  symptoms: Symptom[];
  possibleCauses?: string[];
  medications?: Medication[];
  treatmentProtocol?: TreatmentProtocol;
  notes?: string;
  veterinarianName?: string;
  // UI-specific fields
  displayName?: string;
  statusLabel?: string;
  severityLabel?: string;
  categoryLabel?: string;
  diagnosisDateFormatted?: string;
  resolutionDateFormatted?: string;
  isActive?: boolean;
}

/**
 * Mapper for Diagnosis ↔ DiagnosisUI conversion
 */
export class DiagnosisUIMapper implements 
  IUIMapper<Diagnosis, DiagnosisUI>,
  IPartialUIMapper<Diagnosis, DiagnosisUI>,
  IArrayUIMapper<Diagnosis, DiagnosisUI> {
  
  /**
   * Convert domain Diagnosis to UI representation
   */
  toUI(domain: Diagnosis): DiagnosisUI {
    const ui: DiagnosisUI = {
      id: domain.id.toString(),
      patientId: domain.patientId.toString(),
      name: domain.name,
      category: domain.category,
      status: domain.status,
      severity: domain.severity,
      diagnosisDate: this.domainDateToUI(domain.diagnosisDate),
      symptoms: domain.symptoms,
      possibleCauses: domain.possibleCauses,
      medications: domain.medications,
      treatmentProtocol: domain.treatmentProtocol,
      notes: domain.notes,
      veterinarianName: domain.veterinarianName
    };

    // Add optional properties
    if (domain.resolutionDate) {
      ui.resolutionDate = this.domainDateToUI(domain.resolutionDate);
    }

    // Add UI-specific fields
    ui.displayName = domain.name;
    ui.statusLabel = this.getStatusLabel(domain.status);
    ui.severityLabel = this.getSeverityLabel(domain.severity);
    ui.categoryLabel = this.getCategoryLabel(domain.category);
    ui.diagnosisDateFormatted = this.formatDate(new Date(domain.diagnosisDate));
    if (domain.resolutionDate) {
      ui.resolutionDateFormatted = this.formatDate(new Date(domain.resolutionDate));
    }
    ui.isActive = ['suspected', 'confirmed'].includes(domain.status);

    return ui;
  }

  /**
   * Convert UI representation to domain Diagnosis
   */
  toDomain(ui: DiagnosisUI): Diagnosis {
    const domain: Diagnosis = {
      id: createDiagnosisId(ui.id),
      patientId: createPatientId(ui.patientId),
      name: ui.name,
      category: ui.category as DiagnosisCategory,
      status: ui.status as DiagnosisStatus,
      severity: ui.severity as DiagnosisSeverity,
      diagnosisDate: this.uiDateToDomain(ui.diagnosisDate),
      symptoms: ui.symptoms,
      possibleCauses: ui.possibleCauses || [],
      medications: ui.medications || [],
      treatmentProtocol: ui.treatmentProtocol,
      notes: ui.notes,
      veterinarianName: ui.veterinarianName,
      metadata: {
        // Since metadata might not be present in UI, we need to create it
        createdAt: createISO8601Date(new Date().toISOString().split('T')[0]),
        updatedAt: createISO8601Date(new Date().toISOString().split('T')[0]),
        version: 1
      }
    };

    if (ui.resolutionDate) {
      domain.resolutionDate = this.uiDateToDomain(ui.resolutionDate);
    }

    return domain;
  }

  /**
   * Convert partial domain object to partial UI representation
   */
  partialToUI(domain: Partial<Diagnosis>): Partial<DiagnosisUI> {
    const result: Partial<DiagnosisUI> = {};
  
    if (domain.id) {
      result.id = domain.id.toString();
    }
    
    if (domain.patientId) {
      result.patientId = domain.patientId.toString();
    }
    
    if (domain.name !== undefined) {
      result.name = domain.name;
      // Also set displayName if name is provided
      result.displayName = domain.name;
    }
    
    if (domain.category !== undefined) {
      result.category = domain.category;
      result.categoryLabel = this.getCategoryLabel(domain.category);
    }
    
    if (domain.status !== undefined) {
      result.status = domain.status;
      result.statusLabel = this.getStatusLabel(domain.status);
      result.isActive = ['suspected', 'confirmed'].includes(domain.status);
    }
    
    if (domain.severity !== undefined) {
      result.severity = domain.severity;
      result.severityLabel = this.getSeverityLabel(domain.severity);
    }
    
    if (domain.diagnosisDate) {
      result.diagnosisDate = this.domainDateToUI(domain.diagnosisDate);
      result.diagnosisDateFormatted = this.formatDate(new Date(domain.diagnosisDate));
    }
    
    if (domain.resolutionDate) {
      result.resolutionDate = this.domainDateToUI(domain.resolutionDate);
      result.resolutionDateFormatted = this.formatDate(new Date(domain.resolutionDate));
    }
    
    if (domain.symptoms) {
      result.symptoms = domain.symptoms;
    }
    
    if (domain.possibleCauses) {
      result.possibleCauses = domain.possibleCauses;
    }
    
    if (domain.medications) {
      result.medications = domain.medications;
    }
    
    if (domain.treatmentProtocol) {
      result.treatmentProtocol = domain.treatmentProtocol;
    }
    
    if (domain.notes !== undefined) {
      result.notes = domain.notes;
    }
    
    if (domain.veterinarianName !== undefined) {
      result.veterinarianName = domain.veterinarianName;
    }
    
    return result;
  }

  /**
   * Convert partial UI representation to partial domain object
   */
  partialToDomain(ui: Partial<DiagnosisUI>): Partial<Diagnosis> {
    const result: Partial<Diagnosis> = {};
  
    if (ui.id) {
      result.id = createDiagnosisId(ui.id);
    }
    
    if (ui.patientId) {
      result.patientId = createPatientId(ui.patientId);
    }
    
    if (ui.name !== undefined) {
      result.name = ui.name;
    }
    
    if (ui.category !== undefined) {
      result.category = ui.category as DiagnosisCategory;
    }
    
    if (ui.status !== undefined) {
      result.status = ui.status as DiagnosisStatus;
    }
    
    if (ui.severity !== undefined) {
      result.severity = ui.severity as DiagnosisSeverity;
    }
    
    if (ui.diagnosisDate) {
      result.diagnosisDate = this.uiDateToDomain(ui.diagnosisDate);
    }
    
    if (ui.resolutionDate) {
      result.resolutionDate = this.uiDateToDomain(ui.resolutionDate);
    }
    
    if (ui.symptoms) {
      result.symptoms = ui.symptoms;
    }
    
    if (ui.possibleCauses) {
      result.possibleCauses = ui.possibleCauses;
    }
    
    if (ui.medications) {
      result.medications = ui.medications;
    }
    
    if (ui.treatmentProtocol) {
      result.treatmentProtocol = ui.treatmentProtocol;
    }
    
    if (ui.notes !== undefined) {
      result.notes = ui.notes;
    }
    
    if (ui.veterinarianName !== undefined) {
      result.veterinarianName = ui.veterinarianName;
    }
    
    return result;
  }

  /**
   * Convert array of domain objects to UI representations
   */
  arrayToUI(domains: Diagnosis[]): DiagnosisUI[] {
    return domains.map(domain => this.toUI(domain));
  }

  /**
   * Convert array of UI representations to domain objects
   */
  arrayToDomain(uis: DiagnosisUI[]): Diagnosis[] {
    return uis.map(ui => this.toDomain(ui));
  }

  // Helper methods for date conversion
  private domainDateToUI(date: ISO8601Date): string {
    return date as string; // Both are string types with YYYY-MM-DD format
  }

  private uiDateToDomain(date: string): ISO8601Date {
    // Validate date format
    if (!this.isValidDateString(date)) {
      throw new Error(`Invalid date format: ${date}`);
    }
    return createISO8601Date(date);
  }

  // Helper validation method
  private isValidDateString(date: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(date);
  }
 
  // Helper methods for UI labels
  private getStatusLabel(status: string): string {
    const statusLabels: Record<string, string> = {
      'suspected': 'Suspected',
      'confirmed': 'Confirmed',
      'resolved': 'Resolved',
      'ruled_out': 'Ruled Out'
    };
    return statusLabels[status] || status;
  }
 
  private getSeverityLabel(severity: string): string {
    const severityLabels: Record<string, string> = {
      'mild': 'Mild',
      'moderate': 'Moderate',
      'severe': 'Severe'
    };
    return severityLabels[severity] || severity;
  }
 
  private getCategoryLabel(category: string): string {
    const categoryLabels: Record<string, string> = {
      'respiratory': 'Respiratory',
      'gastrointestinal': 'Gastrointestinal',
      'parasitic': 'Parasitic',
      'infectious': 'Infectious',
      'nutritional': 'Nutritional',
      'developmental': 'Developmental',
      'other': 'Other'
    };
    return categoryLabels[category] || category;
  }
 
  // Format date for display
  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}
 
// Create singleton instance
export const diagnosisUIMapper = new DiagnosisUIMapper();