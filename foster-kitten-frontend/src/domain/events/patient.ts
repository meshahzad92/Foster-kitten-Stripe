/**
 * File: patient.ts
 * Path: src/domain/events
 */

// src/domain/events/patient.ts

import type { 
    PatientId, 
    PatientStatus, 
    DischargeReason,
    Weight,
    PhotoMetadata 
  } from '@/domain/patient';
  
  export interface BasePatientEvent {
    patientId: PatientId;
    timestamp: Date;
    userId: string;
  }
  
  export interface PatientCreatedEvent extends BasePatientEvent {
    type: 'patient.created';
    data: {
      name: string;
      dateOfBirth: string;
      initialWeight?: Weight;
    };
  }
  
  export interface PatientUpdatedEvent extends BasePatientEvent {
    type: 'patient.updated';
    data: {
      changes: {
        name?: string;
        status?: PatientStatus;
        photo?: PhotoMetadata;
      };
      version: number;
    };
  }
  
  export interface PatientDischargedEvent extends BasePatientEvent {
    type: 'patient.discharged';
    data: {
      reason: DischargeReason;
      finalWeight?: Weight;
      dischargeDate: string;
    };
  }
  
  export interface PatientPhotoUpdatedEvent extends BasePatientEvent {
    type: 'patient.photo.updated';
    data: {
      photoMetadata: PhotoMetadata;
    };
  }
  
  export interface PatientPhotoRemovedEvent extends BasePatientEvent {
    type: 'patient.photo.removed';
  }
  
  export type PatientEvent =
    | PatientCreatedEvent
    | PatientUpdatedEvent
    | PatientDischargedEvent
    | PatientPhotoUpdatedEvent
    | PatientPhotoRemovedEvent;
  
  // Event publisher interface
  export interface PatientEventPublisher {
    publish(event: PatientEvent): Promise<void>;
  }
  
  // Simple event publisher implementation
  export class SimplePatientEventPublisher implements PatientEventPublisher {
    private listeners: Array<(event: PatientEvent) => Promise<void>> = [];
  
    async publish(event: PatientEvent): Promise<void> {
      await Promise.all(
        this.listeners.map(listener => listener(event))
      );
    }
  
    subscribe(listener: (event: PatientEvent) => Promise<void>): () => void {
      this.listeners.push(listener);
      return () => {
        this.listeners = this.listeners.filter(l => l !== listener);
      };
    }
  }
  
  // Export singleton instance
  export const patientEventPublisher = new SimplePatientEventPublisher();