/**
 * File: patientSorting.ts
 * Path: src/utils/sorting
 */

// src/utils/sorting/patientSorting.ts
import type { Patient } from '@/types/core/patient';
import type { WeightData } from '@/domain/analytics';

interface PatientWithWeight extends Patient {
  weightData?: WeightData;
}

export const sortPatientsByWeightDate = (patients: PatientWithWeight[]): PatientWithWeight[] => {
  return [...patients].sort((a, b) => {
    // Get the last weight dates (most recent weight should be at index 0)
    const aWeight = a.weightData?.previousWeights?.[0]?.date;
    const bWeight = b.weightData?.previousWeights?.[0]?.date;

    // If neither patient has a weight date, sort alphabetically
    if (!aWeight && !bWeight) {
      return a.name.localeCompare(b.name);
    }

    // Patients with weight dates should come first
    if (!aWeight) return 1;  // a goes after b
    if (!bWeight) return -1; // a goes before b

    // Convert dates to timestamps for comparison
    const aTime = new Date(aWeight).getTime();
    const bTime = new Date(bWeight).getTime();

    // Sort by date descending (most recent first)
    if (aTime !== bTime) {
      return bTime - aTime;  // Reverse the comparison for descending order
    }

    // If dates are equal, sort alphabetically
    return a.name.localeCompare(b.name);
  });
};