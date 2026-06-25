/**
 * File: urls.ts
 * Path: src/features/patient-records/utils
 */

// src/features/patient-records/utils/urls.ts
/**
 * Generate URLs for patient record routes
 */
export const patientUrls = {
    /**
     * Get URL for a specific patient record
     */
    patientRecord: (patientId: string) => `/patients/records/${patientId}`,
  
    /**
     * Get URL for creating a new patient record
     */
    newPatient: () => '/patients/records/new',
  
    /**
     * Get URL for the patient records list
     */
    patientList: () => '/patients/records',
  
    /**
     * Check if a given URL is a patient record URL
     */
    isPatientUrl: (url: string) => /^\/patients\/records(\/|$)/.test(url)
  };