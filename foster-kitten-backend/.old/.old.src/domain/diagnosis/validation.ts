/**
 * File: validation.ts
 * Path: src/domain/diagnosis
 */

import { 
    Diagnosis, 
    DiagnosisStatus,
    Medication,
    TreatmentProtocol,
    Symptom,
    NewDiagnosisData
  } from './types';
  import { PatientError } from '../patient/errors';
  
  /**
   * Error class specific to diagnosis validation
   */
  export class DiagnosisError extends PatientError {
    constructor(message: string, code: string, details?: unknown) {
      super(message, code, details);
      this.name = 'DiagnosisError';
    }
  }
  
  /**
   * Validate a diagnosis object
   * @param diagnosis The diagnosis to validate
   * @throws DiagnosisError if validation fails
   */
  export function validateDiagnosis(diagnosis: Partial<Diagnosis>): asserts diagnosis is Diagnosis {
    if (!diagnosis.id) {
      throw new DiagnosisError('Diagnosis ID is required', 'INVALID_DIAGNOSIS_ID');
    }
    
    if (!diagnosis.patientId) {
      throw new DiagnosisError('Patient ID is required', 'INVALID_PATIENT_ID');
    }
    
    if (!diagnosis.name || diagnosis.name.trim() === '') {
      throw new DiagnosisError('Diagnosis name is required', 'INVALID_DIAGNOSIS_NAME');
    }
    
    if (!diagnosis.category) {
      throw new DiagnosisError('Diagnosis category is required', 'INVALID_DIAGNOSIS_CATEGORY');
    }
    
    if (!diagnosis.status) {
      throw new DiagnosisError('Diagnosis status is required', 'INVALID_DIAGNOSIS_STATUS');
    }
    
    if (!diagnosis.severity) {
      throw new DiagnosisError('Diagnosis severity is required', 'INVALID_DIAGNOSIS_SEVERITY');
    }
    
    if (!diagnosis.diagnosisDate) {
      throw new DiagnosisError('Diagnosis date is required', 'INVALID_DIAGNOSIS_DATE');
    }
    
    // Validate that resolved diagnoses have a resolution date
    if (diagnosis.status === DiagnosisStatus.RESOLVED && !diagnosis.resolutionDate) {
      throw new DiagnosisError('Resolution date is required for resolved diagnoses', 'INVALID_RESOLUTION_DATE');
    }
    
    // Validate that symptoms array is present
    if (!Array.isArray(diagnosis.symptoms) || diagnosis.symptoms.length === 0) {
      throw new DiagnosisError('At least one symptom is required', 'INVALID_SYMPTOMS');
    }
    
    // If there are medications, ensure they're valid
    if (diagnosis.medications && Array.isArray(diagnosis.medications)) {
      diagnosis.medications.forEach(validateMedication);
    }
    
    // If there's a treatment protocol, ensure it's valid
    if (diagnosis.treatmentProtocol) {
      validateTreatmentProtocol(diagnosis.treatmentProtocol);
    }
  }
  
  /**
   * Validate medication data
   */
  function validateMedication(medication: Partial<Medication>): asserts medication is Medication {
    if (!medication.name || medication.name.trim() === '') {
      throw new DiagnosisError('Medication name is required', 'INVALID_MEDICATION_NAME');
    }
  }
  
  /**
   * Validate treatment protocol data
   */
  function validateTreatmentProtocol(protocol: Partial<TreatmentProtocol>): asserts protocol is TreatmentProtocol {
    if (!protocol.description || protocol.description.trim() === '') {
      throw new DiagnosisError('Treatment protocol description is required', 'INVALID_PROTOCOL_DESCRIPTION');
    }
    
    if (!protocol.instructions || protocol.instructions.trim() === '') {
      throw new DiagnosisError('Treatment protocol instructions are required', 'INVALID_PROTOCOL_INSTRUCTIONS');
    }
  }
  
  /**
   * Validate data for creating a new diagnosis
   */
  export function validateNewDiagnosisData(data: Partial<NewDiagnosisData>): asserts data is NewDiagnosisData {
    if (!data.patientId) {
      throw new DiagnosisError('Patient ID is required', 'INVALID_PATIENT_ID');
    }
    
    if (!data.name || data.name.trim() === '') {
      throw new DiagnosisError('Diagnosis name is required', 'INVALID_DIAGNOSIS_NAME');
    }
    
    if (!data.category) {
      throw new DiagnosisError('Diagnosis category is required', 'INVALID_DIAGNOSIS_CATEGORY');
    }
    
    if (!data.status) {
      throw new DiagnosisError('Diagnosis status is required', 'INVALID_DIAGNOSIS_STATUS');
    }
    
    if (!data.severity) {
      throw new DiagnosisError('Diagnosis severity is required', 'INVALID_DIAGNOSIS_SEVERITY');
    }
    
    if (!data.diagnosisDate) {
      throw new DiagnosisError('Diagnosis date is required', 'INVALID_DIAGNOSIS_DATE');
    }
    
    // Validate that symptoms array is present
    if (!Array.isArray(data.symptoms) || data.symptoms.length === 0) {
      throw new DiagnosisError('At least one symptom is required', 'INVALID_SYMPTOMS');
    }
  }
  
  /**
   * Check if a diagnosis is valid for a given patient
   * This can include business rules like age-appropriate diagnoses
   */
  export function isDiagnosisValidForPatient(
    diagnosis: Diagnosis, 
    patientAgeInDays: number
  ): boolean {
    // Example rule: Some diagnoses might not be appropriate for very young kittens
    if (diagnosis.name === 'Feline Calicivirus' && patientAgeInDays < 14) {
      return false;
    }
    
    return true;
  }