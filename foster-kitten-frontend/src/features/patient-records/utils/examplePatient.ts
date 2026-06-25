/**
 * File: examplePatient.ts
 * Path: src/features/patient-records/utils
 * 
 * Example patient data for new users
 */

import { PatientProfile, PatientId, PatientStatus } from '@/domain/patient';
import { ISO8601Date } from '@/domain/shared/DateType';
import { Sex } from '@/domain/patient/sex';
import exampleKittenPhoto from '@/assets/images/example-kitten.webp';

// Create a special ID for the example patient
export const EXAMPLE_PATIENT_ID = 'example-kitten-001' as PatientId;

export const createExamplePatient = (): PatientProfile => {
  const today = new Date();
  const birthDate = new Date();
  birthDate.setDate(today.getDate() - 42); // 6 weeks old
  
  const intakeDate = new Date();
  intakeDate.setDate(today.getDate() - 14); // 2 weeks ago
  
  return {
    id: EXAMPLE_PATIENT_ID,
    name: 'Example Kitten',
    dateOfBirth: birthDate.toISOString() as ISO8601Date,
    intake: {
      date: intakeDate.toISOString() as ISO8601Date,
      initialAssessment: {
        breed: 'Domestic Shorthair',
        sex: Sex.FEMALE,
        notes: 'This is an example kitten to help you explore Foster Kitten\'s features. Feel free to view the analytics, add progress data, or delete this record when you\'re ready to add your own kittens!'
      }
    },
    status: PatientStatus.ACTIVE,
    photo: {
      url: exampleKittenPhoto,
      path: '/images/example-kitten.webp',
      uploadedAt: intakeDate.toISOString() as ISO8601Date
    },
    metadata: {
      createdAt: intakeDate.toISOString() as ISO8601Date,
      updatedAt: intakeDate.toISOString() as ISO8601Date,
      version: 1
    }
  };
};

export const isExamplePatient = (patientId: PatientId | string): boolean => {
  return patientId === EXAMPLE_PATIENT_ID || patientId.valueOf() === EXAMPLE_PATIENT_ID;
};