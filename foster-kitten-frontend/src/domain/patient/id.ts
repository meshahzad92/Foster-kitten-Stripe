/**
 * File: id.ts
 * Path: src/domain/patient
 */

// src/domain/patient/id.ts

import { Brand } from "../types/brand";

export type PatientId = Brand<string, 'PatientId'>;

export function createPatientId(id: string): PatientId {
  // Add validation if needed
  return id as PatientId;
}