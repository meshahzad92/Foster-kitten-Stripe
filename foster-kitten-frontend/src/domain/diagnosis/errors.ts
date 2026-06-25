/**
 * File: errors.ts
 * Path: src/domain/diagnosis
 */

/**
 * Base error class for diagnosis-related errors
 */
export class DiagnosisError extends Error {
    constructor(
      message: string,
      public code: string,
      public details?: unknown
    ) {
      super(message);
      this.name = 'DiagnosisError';
    }
  }
  
  /**
   * Error codes for diagnosis errors
   */
  export const DiagnosisErrorCodes = {
    INVALID_ID: 'INVALID_DIAGNOSIS_ID',
    INVALID_NAME: 'INVALID_DIAGNOSIS_NAME',
    INVALID_PATIENT_ID: 'INVALID_PATIENT_ID',
    INVALID_STATUS: 'INVALID_DIAGNOSIS_STATUS',
    INVALID_CATEGORY: 'INVALID_DIAGNOSIS_CATEGORY',
    INVALID_SEVERITY: 'INVALID_DIAGNOSIS_SEVERITY',
    INVALID_DATE: 'INVALID_DIAGNOSIS_DATE',
    INVALID_SYMPTOMS: 'INVALID_SYMPTOMS',
    INVALID_RESOLUTION: 'INVALID_RESOLUTION_DATA',
    INVALID_TREATMENT: 'INVALID_TREATMENT_DATA',
    INVALID_MEDICATION: 'INVALID_MEDICATION_DATA',
    UNAUTHORIZED_DIAGNOSIS: 'UNAUTHORIZED_DIAGNOSIS',
    DIAGNOSIS_NOT_FOUND: 'DIAGNOSIS_NOT_FOUND',
    OPERATION_FAILED: 'DIAGNOSIS_OPERATION_FAILED',
    VALIDATION_ERROR: 'DIAGNOSIS_VALIDATION_ERROR'
  } as const;
  
  export type DiagnosisErrorCode = typeof DiagnosisErrorCodes[keyof typeof DiagnosisErrorCodes];
  
  /**
   * Error messages corresponding to error codes
   */
  export const DiagnosisErrorMessages: Record<DiagnosisErrorCode, string> = {
    INVALID_DIAGNOSIS_ID: 'Diagnosis ID is required or invalid',
    INVALID_DIAGNOSIS_NAME: 'Diagnosis name is required',
    INVALID_PATIENT_ID: 'Patient ID is required or invalid',
    INVALID_DIAGNOSIS_STATUS: 'Diagnosis status is required or invalid',
    INVALID_DIAGNOSIS_CATEGORY: 'Diagnosis category is required or invalid',
    INVALID_DIAGNOSIS_SEVERITY: 'Diagnosis severity is required or invalid',
    INVALID_DIAGNOSIS_DATE: 'Diagnosis date is required or invalid',
    INVALID_SYMPTOMS: 'At least one symptom is required',
    INVALID_RESOLUTION_DATA: 'Resolution data is invalid or incomplete',
    INVALID_TREATMENT_DATA: 'Treatment data is invalid or incomplete',
    INVALID_MEDICATION_DATA: 'Medication data is invalid or incomplete',
    UNAUTHORIZED_DIAGNOSIS: 'This diagnosis requires veterinary approval',
    DIAGNOSIS_NOT_FOUND: 'Diagnosis not found',
    DIAGNOSIS_OPERATION_FAILED: 'Operation on diagnosis failed',
    DIAGNOSIS_VALIDATION_ERROR: 'Diagnosis data failed validation'
  };
  
  /**
   * Create a diagnosis error with the appropriate message based on code
   * @param code The error code
   * @param details Optional details about the error
   * @returns A DiagnosisError instance
   */
  export function createDiagnosisError(code: DiagnosisErrorCode, details?: unknown): DiagnosisError {
    return new DiagnosisError(
      DiagnosisErrorMessages[code] || 'Unknown diagnosis error',
      code,
      details
    );
  }