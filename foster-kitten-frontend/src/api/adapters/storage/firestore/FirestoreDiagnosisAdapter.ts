/**
 * File: FirestoreDiagnosisAdapter.ts
 * Path: src/api/adapters/storage/firestore
 */

import {
  doc,
  collection,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  type DocumentReference,
  type DocumentData
} from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { firebaseServiceManager } from '@/api/services/firebase/FirebaseServiceManager';
import {
  Diagnosis,
  DiagnosisId,
  NewDiagnosisData,
  createDiagnosisId,
  DiagnosisError,
  DiagnosisErrorCodes
} from '@/domain/diagnosis';
import { PatientId } from '@/domain/patient';
import { createISO8601Date } from '@/domain/shared/DateType';
import { IDiagnosisStorageAdapter } from '@/api/interfaces/storage/IDiagnosisStorageAdapter';
import { 
  FirestoreErrorHandler, 
  FirestoreOperationType, 
  FirestoreAdapterError,
  FirestoreErrorCode
} from './utils/FirestoreErrorHandler';

/**
 * Firestore implementation of the Diagnosis Storage Adapter
 * Handles persistence operations for diagnosis records
 */
export class FirestoreDiagnosisAdapter implements IDiagnosisStorageAdapter {
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private readonly adapterId = 'diagnosis';

  /**
   * Check if the adapter has been initialized
   * @returns true if initialized, false otherwise
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Initialize the adapter
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      try {
        // Ensure Firebase and auth are ready
        await firebaseServiceManager.waitForFirebase();

        // Check if the user is authenticated
        const currentUser = auth.currentUser;
        if (!currentUser) {
          console.warn("FirestoreDiagnosisAdapter initialized without an authenticated user");
        }

        // Check connection but don't fail initialization if it doesn't work
        await this.checkConnection().catch(err => {
          console.warn("FirestoreDiagnosisAdapter connection check failed:", err);
        });

        this.initialized = true;
      } catch (error) {
        const enhancedError = FirestoreErrorHandler.initializationError(error, this.adapterId);
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      } finally {
        // Clear initialization promise to allow future attempts
        this.initializationPromise = null;
      }
    })();

    return this.initializationPromise;
  }

  /**
   * Check connection to Firestore
   */
  async checkConnection(): Promise<boolean> {
    try {
      // First check if the user is authenticated
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.log("Cannot check Firestore connection: User not authenticated");
        // Return true anyway to allow initialization to continue
        return true;
      }

      // Try a simple query that should work for authenticated users
      const userDocRef = doc(db, `users/${currentUser.uid}`);
      await getDoc(userDocRef);
      return true;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.CONNECT,
        'users',
        { adapterId: this.adapterId }
      );
      FirestoreErrorHandler.logError(enhancedError);
      return false;
    }
  }

  /**
   * Ensure the adapter is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * Get diagnosis reference
   */
  private getDiagnosisRef(userId: string, patientId: string, diagnosisId: string): DocumentReference {
    return doc(db, `users/${userId}/patients/${patientId}/diagnoses/${diagnosisId}`);
  }

  /**
   * Get diagnoses collection reference
   */
  private getDiagnosesCollectionRef(userId: string, patientId: string) {
    return collection(db, `users/${userId}/patients/${patientId}/diagnoses`);
  }

  /**
   * Convert Firestore data to domain Diagnosis
   */
  private toDomainDiagnosis(id: string, data: DocumentData): Diagnosis {
    return {
      id: createDiagnosisId(id),
      patientId: data.patientId,
      name: data.name,
      category: data.category,
      status: data.status,
      severity: data.severity,
      diagnosisDate: createISO8601Date(data.diagnosisDate.toDate()),
      resolutionDate: data.resolutionDate ? createISO8601Date(data.resolutionDate.toDate()) : undefined,
      symptoms: data.symptoms,
      possibleCauses: data.possibleCauses || [],
      medications: data.medications || [],
      treatmentProtocol: data.treatmentProtocol,
      notes: data.notes,
      veterinarianName: data.veterinarianName,
      metadata: {
        createdAt: createISO8601Date(data.metadata.createdAt.toDate()),
        updatedAt: createISO8601Date(data.metadata.updatedAt.toDate()),
        version: data.metadata.version
      }
    };
  }

  /**
   * Convert domain Diagnosis to Firestore data
   */
  private toFirestoreDiagnosis(diagnosis: Diagnosis): DocumentData {
    return {
      patientId: diagnosis.patientId,
      name: diagnosis.name,
      category: diagnosis.category,
      status: diagnosis.status,
      severity: diagnosis.severity,
      diagnosisDate: Timestamp.fromDate(new Date(diagnosis.diagnosisDate)),
      resolutionDate: diagnosis.resolutionDate
        ? Timestamp.fromDate(new Date(diagnosis.resolutionDate))
        : null,
      symptoms: diagnosis.symptoms,
      possibleCauses: diagnosis.possibleCauses || [],
      medications: diagnosis.medications || [],
      treatmentProtocol: diagnosis.treatmentProtocol || null, // Convert undefined to null
      notes: diagnosis.notes || null,
      veterinarianName: diagnosis.veterinarianName || null,
      metadata: {
        createdAt: Timestamp.fromDate(new Date(diagnosis.metadata.createdAt)),
        updatedAt: Timestamp.fromDate(new Date(diagnosis.metadata.updatedAt)),
        version: diagnosis.metadata.version
      }
    };
  }

  /**
   * Helper to convert DiagnosisError to enhanced FirestoreAdapterError
   */
  private convertDiagnosisErrorToFirestoreError(
    error: DiagnosisError,
    operation: FirestoreOperationType,
    path: string,
    context: Record<string, unknown> = {}
  ): FirestoreAdapterError {
    // Map diagnosis error codes to appropriate Firestore error codes
    let code = FirestoreErrorCode.UNKNOWN;
    
    switch (error.code) {
      case DiagnosisErrorCodes.DIAGNOSIS_NOT_FOUND:
        code = FirestoreErrorCode.DOCUMENT_NOT_FOUND;
        break;
      case DiagnosisErrorCodes.OPERATION_FAILED:
        code = FirestoreErrorCode.INTERNAL;
        break;
      case DiagnosisErrorCodes.VALIDATION_ERROR:
        code = FirestoreErrorCode.INVALID_ARGUMENT;
        break;
    }
    
    return new FirestoreAdapterError({
      message: error.message,
      code,
      originalError: error,
      operation,
      path,
      context
    });
  }

  /**
   * Get a diagnosis by ID
   */
  async getDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<Diagnosis> {
    try {
      await this.ensureInitialized();
      
      const path = `users/${userId}/patients/${patientId}/diagnoses/${diagnosisId}`;
      const diagnosisRef = this.getDiagnosisRef(userId, patientId.toString(), diagnosisId.toString());
      const snapshot = await getDoc(diagnosisRef);

      if (!snapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, { 
          userId, 
          patientId: patientId.toString(), 
          diagnosisId: diagnosisId.toString() 
        });
      }

      return this.toDomainDiagnosis(diagnosisId.toString(), snapshot.data());
    } catch (error) {
      // Handle specific diagnosis errors
      if (error instanceof DiagnosisError) {
        const enhancedError = this.convertDiagnosisErrorToFirestoreError(
          error,
          FirestoreOperationType.READ,
          `users/${userId}/patients/${patientId}/diagnoses/${diagnosisId}`,
          { userId, patientId: patientId.toString(), diagnosisId: diagnosisId.toString() }
        );
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      }
      
      // Handle other errors using the standard handler
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.READ,
        `users/${userId}/patients/${patientId}/diagnoses/${diagnosisId}`,
        { userId, patientId: patientId.toString(), diagnosisId: diagnosisId.toString() }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Get all diagnoses for a patient
   */
  async getDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]> {
    try {
      await this.ensureInitialized();
      
      const path = `users/${userId}/patients/${patientId}/diagnoses`;
      const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientId.toString());
      const q = query(diagnosesRef, orderBy('diagnosisDate', 'desc'));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc =>
        this.toDomainDiagnosis(doc.id, doc.data())
      );
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientId}/diagnoses`,
        { userId, patientId: patientId.toString() }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array instead of throwing to improve resilience
      return [];
    }
  }

  /**
   * Get active diagnoses for a patient (not resolved or ruled out)
   */
  async getActiveDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]> {
    try {
      await this.ensureInitialized();
      
      const path = `users/${userId}/patients/${patientId}/diagnoses`;
      const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientId.toString());
      const q = query(
        diagnosesRef,
        where('status', 'in', ['suspected', 'confirmed']),
        orderBy('diagnosisDate', 'desc')
      );

      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc =>
        this.toDomainDiagnosis(doc.id, doc.data())
      );
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientId}/diagnoses`,
        { userId, patientId: patientId.toString(), statusFilter: ['suspected', 'confirmed'] }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array instead of throwing to improve resilience
      return [];
    }
  }

  /**
   * Create a new diagnosis
   */
  async createDiagnosis(userId: string, data: NewDiagnosisData): Promise<Diagnosis> {
    try {
      await this.ensureInitialized();
      
      const patientIdStr = data.patientId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses`;
      
      // Create a new document reference
      const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientIdStr);

      const newDiagnosisRef = doc(diagnosesRef);
      const diagnosisId = createDiagnosisId(newDiagnosisRef.id);

      // Create timestamps for metadata
      const now = new Date();

      // Construct the diagnosis object
      const diagnosis: Diagnosis = {
        id: diagnosisId,
        patientId: data.patientId,
        name: data.name,
        category: data.category,
        status: data.status,
        severity: data.severity,
        diagnosisDate: createISO8601Date(data.diagnosisDate),
        resolutionDate: data.resolutionDate ? createISO8601Date(data.resolutionDate) : undefined,
        symptoms: data.symptoms || [],
        possibleCauses: data.possibleCauses || [],
        medications: data.medications || [],
        // Using undefined to match the Diagnosis interface type
        treatmentProtocol: data.treatmentProtocol,
        notes: data.notes || '',
        veterinarianName: data.veterinarianName || '',
        metadata: {
          createdAt: createISO8601Date(now),
          updatedAt: createISO8601Date(now),
          version: 1
        }
      };

      // Convert to Firestore data
      const firestoreData = this.toFirestoreDiagnosis(diagnosis);

      // Save to Firestore
      await setDoc(newDiagnosisRef, firestoreData);

      return diagnosis;
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        `users/${userId}/patients/${data.patientId}/diagnoses`,
        { userId, patientId: data.patientId.toString(), diagnosisData: data }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Update an existing diagnosis
   */
  async updateDiagnosis(
    userId: string,
    patientId: PatientId,
    diagnosisId: DiagnosisId,
    updates: Partial<Diagnosis>
  ): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const patientIdStr = patientId.toString();
      const diagnosisIdStr = diagnosisId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses/${diagnosisIdStr}`;
      
      // Get reference to the diagnosis document
      const diagnosisRef = this.getDiagnosisRef(userId, patientIdStr, diagnosisIdStr);

      // Get current document to update metadata
      const snapshot = await getDoc(diagnosisRef);

      if (!snapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, {
          userId,
          patientId: patientIdStr,
          diagnosisId: diagnosisIdStr
        });
      }

      const currentData = snapshot.data();
      const currentMetadata = currentData.metadata || {};

      // Prepare update data
      const updateData: any = {};

      // Only include fields that are being updated
      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.category !== undefined) updateData.category = updates.category;
      if (updates.status !== undefined) updateData.status = updates.status;
      if (updates.severity !== undefined) updateData.severity = updates.severity;
      if (updates.diagnosisDate !== undefined) {
        updateData.diagnosisDate = Timestamp.fromDate(new Date(updates.diagnosisDate));
      }
      if (updates.resolutionDate !== undefined) {
        updateData.resolutionDate = updates.resolutionDate
          ? Timestamp.fromDate(new Date(updates.resolutionDate))
          : null;
      }
      if (updates.symptoms !== undefined) updateData.symptoms = updates.symptoms;
      if (updates.possibleCauses !== undefined) updateData.possibleCauses = updates.possibleCauses;
      if (updates.medications !== undefined) updateData.medications = updates.medications;
      if (updates.treatmentProtocol !== undefined) updateData.treatmentProtocol = updates.treatmentProtocol;
      if (updates.notes !== undefined) updateData.notes = updates.notes;
      if (updates.veterinarianName !== undefined) updateData.veterinarianName = updates.veterinarianName;

      // Always update metadata
      updateData['metadata.updatedAt'] = serverTimestamp();
      updateData['metadata.version'] = (currentMetadata.version || 0) + 1;

      // Update the document
      await setDoc(diagnosisRef, updateData, { merge: true });
    } catch (error) {
      const patientIdStr = patientId.toString();
      const diagnosisIdStr = diagnosisId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses/${diagnosisIdStr}`;
      
      // Handle specific diagnosis errors
      if (error instanceof DiagnosisError) {
        const enhancedError = this.convertDiagnosisErrorToFirestoreError(
          error,
          FirestoreOperationType.WRITE,
          path,
          { userId, patientId: patientIdStr, diagnosisId: diagnosisIdStr, updates }
        );
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      }
      
      // Handle other errors
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.WRITE,
        path,
        { userId, patientId: patientIdStr, diagnosisId: diagnosisIdStr, updates }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Delete a diagnosis
   */
  async deleteDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const patientIdStr = patientId.toString();
      const diagnosisIdStr = diagnosisId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses/${diagnosisIdStr}`;
      
      const diagnosisRef = this.getDiagnosisRef(userId, patientIdStr, diagnosisIdStr);

      // Check if diagnosis exists
      const snapshot = await getDoc(diagnosisRef);

      if (!snapshot.exists()) {
        throw FirestoreErrorHandler.documentNotFoundError(path, {
          userId,
          patientId: patientIdStr,
          diagnosisId: diagnosisIdStr
        });
      }

      // Delete the document
      await deleteDoc(diagnosisRef);
    } catch (error) {
      const patientIdStr = patientId.toString();
      const diagnosisIdStr = diagnosisId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses/${diagnosisIdStr}`;
      
      // Handle specific diagnosis errors
      if (error instanceof DiagnosisError) {
        const enhancedError = this.convertDiagnosisErrorToFirestoreError(
          error,
          FirestoreOperationType.DELETE,
          path,
          { userId, patientId: patientIdStr, diagnosisId: diagnosisIdStr }
        );
        FirestoreErrorHandler.logError(enhancedError);
        throw enhancedError;
      }
      
      // Handle other errors
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.DELETE,
        path,
        { userId, patientId: patientIdStr, diagnosisId: diagnosisIdStr }
      );
      FirestoreErrorHandler.logError(enhancedError);
      throw enhancedError;
    }
  }

  /**
   * Get diagnoses by category
   */
  async getDiagnosesByCategory(userId: string, patientId: PatientId, category: string): Promise<Diagnosis[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdStr = patientId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses`;
      
      const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientIdStr);
      const q = query(
        diagnosesRef,
        where('category', '==', category),
        orderBy('diagnosisDate', 'desc')
      );

      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc =>
        this.toDomainDiagnosis(doc.id, doc.data())
      );
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientId}/diagnoses`,
        { userId, patientId: patientId.toString(), category }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array instead of throwing to improve resilience
      return [];
    }
  }

  /**
   * Get diagnoses by status
   */
  async getDiagnosesByStatus(userId: string, patientId: PatientId, status: string): Promise<Diagnosis[]> {
    try {
      await this.ensureInitialized();
      
      const patientIdStr = patientId.toString();
      const path = `users/${userId}/patients/${patientIdStr}/diagnoses`;
      
      const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientIdStr);
      const q = query(
        diagnosesRef,
        where('status', '==', status),
        orderBy('diagnosisDate', 'desc')
      );

      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc =>
        this.toDomainDiagnosis(doc.id, doc.data())
      );
    } catch (error) {
      const enhancedError = FirestoreErrorHandler.handleError(
        error,
        FirestoreOperationType.QUERY,
        `users/${userId}/patients/${patientId}/diagnoses`,
        { userId, patientId: patientId.toString(), status }
      );
      FirestoreErrorHandler.logError(enhancedError);
      // Return empty array instead of throwing to improve resilience
      return [];
    }
  }
}

// Create singleton instance
export const firestoreDiagnosisAdapter = new FirestoreDiagnosisAdapter();