/**
 * File: profile.ts
 * Path: src/domain/patient
 */

// src/domain/types/patient/profile.ts

import { ISO8601Date } from '@/domain/shared/DateType';
import { DischargeReason } from "./discharge";
import { PatientId } from "./id";
import { PhotoMetadata } from "./photo";
import { Sex } from "./sex";
import { PatientStatus } from "./status";

// src/domain/types/patient/profile.ts
export interface PatientProfile {
    id: PatientId;
    name: string;
    dateOfBirth: ISO8601Date;
    intake: {
      date: ISO8601Date;
      initialAssessment: {
        breed?: string;
        sex: Sex;
        notes?: string;
      }
    };
    status: PatientStatus;
    discharge?: {
      date: ISO8601Date;
      reason: DischargeReason;
      finalAssessment?: {
        notes?: string;
      }
    };
    photo?: PhotoMetadata;
    metadata: {
      createdAt: ISO8601Date;
      updatedAt: ISO8601Date;
      version: number;
    };
  }