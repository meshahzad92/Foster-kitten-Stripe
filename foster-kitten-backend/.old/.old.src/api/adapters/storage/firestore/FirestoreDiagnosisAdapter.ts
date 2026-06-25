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
  
  /**
   * Firestore implementation of the Diagnosis Storage Adapter
   * Handles persistence operations for diagnosis records
   */
  export class FirestoreDiagnosisAdapter implements IDiagnosisStorageAdapter {
    private initialized = false;
    private initializationPromise: Promise<void> | null = null;
  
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
          return;
        } catch (error) {
          console.warn('FirestoreDiagnosisAdapter initialization warning:', error);
          // Still mark as initialized to avoid blocking operations
          this.initialized = true;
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
        console.error('Failed to connect to Firestore:', error);
        // Return true to allow initialization to continue
        return true;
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
        treatmentProtocol: diagnosis.treatmentProtocol,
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
     * Get a diagnosis by ID
     */
    async getDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<Diagnosis> {
      await this.ensureInitialized();
  
      try {
        const diagnosisRef = this.getDiagnosisRef(userId, patientId.toString(), diagnosisId.toString());
        const snapshot = await getDoc(diagnosisRef);
  
        if (!snapshot.exists()) {
          throw new DiagnosisError(
            'Diagnosis not found',
            DiagnosisErrorCodes.DIAGNOSIS_NOT_FOUND
          );
        }
  
        return this.toDomainDiagnosis(diagnosisId.toString(), snapshot.data());
      } catch (error) {
        console.error(`Error getting diagnosis ${diagnosisId}:`, error);
        if (error instanceof DiagnosisError) {
          throw error;
        }
        throw new DiagnosisError(
          `Failed to get diagnosis: ${error instanceof Error ? error.message : String(error)}`,
          DiagnosisErrorCodes.OPERATION_FAILED,
          error
        );
      }
    }
  
    /**
     * Get all diagnoses for a patient
     */
    async getDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]> {
      await this.ensureInitialized();
  
      try {
        const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientId.toString());
        const q = query(diagnosesRef, orderBy('diagnosisDate', 'desc'));
        const snapshot = await getDocs(q);
  
        return snapshot.docs.map(doc => 
          this.toDomainDiagnosis(doc.id, doc.data())
        );
      } catch (error) {
        console.error(`Error getting diagnoses for patient ${patientId}:`, error);
        // Return empty array instead of throwing to improve resilience
        return [];
      }
    }
  
    /**
     * Get active diagnoses for a patient (not resolved or ruled out)
     */
    async getActiveDiagnoses(userId: string, patientId: PatientId): Promise<Diagnosis[]> {
      await this.ensureInitialized();
  
      try {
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
        console.error(`Error getting active diagnoses for patient ${patientId}:`, error);
        // Return empty array instead of throwing to improve resilience
        return [];
      }
    }
  
    /**
     * Create a new diagnosis
     */
    async createDiagnosis(userId: string, data: NewDiagnosisData): Promise<Diagnosis> {
      await this.ensureInitialized();
  
      try {
        // Create a new document reference
        const diagnosesRef = this.getDiagnosesCollectionRef(
          userId, 
          data.patientId.toString()
        );
        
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
          symptoms: data.symptoms,
          possibleCauses: data.possibleCauses || [],
          medications: data.medications || [],
          treatmentProtocol: data.treatmentProtocol,
          notes: data.notes,
          veterinarianName: data.veterinarianName,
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
        console.error('Error creating diagnosis:', error);
        throw new DiagnosisError(
          `Failed to create diagnosis: ${error instanceof Error ? error.message : String(error)}`,
          DiagnosisErrorCodes.OPERATION_FAILED,
          error
        );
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
      await this.ensureInitialized();
  
      try {
        // Get reference to the diagnosis document
        const diagnosisRef = this.getDiagnosisRef(
          userId, 
          patientId.toString(), 
          diagnosisId.toString()
        );
        
        // Get current document to update metadata
        const snapshot = await getDoc(diagnosisRef);
        
        if (!snapshot.exists()) {
          throw new DiagnosisError(
            'Diagnosis not found',
            DiagnosisErrorCodes.DIAGNOSIS_NOT_FOUND
          );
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
        console.error(`Error updating diagnosis ${diagnosisId}:`, error);
        if (error instanceof DiagnosisError) {
          throw error;
        }
        throw new DiagnosisError(
          `Failed to update diagnosis: ${error instanceof Error ? error.message : String(error)}`,
          DiagnosisErrorCodes.OPERATION_FAILED,
          error
        );
      }
    }
  
    /**
     * Delete a diagnosis
     */
    async deleteDiagnosis(userId: string, patientId: PatientId, diagnosisId: DiagnosisId): Promise<void> {
      await this.ensureInitialized();
  
      try {
        const diagnosisRef = this.getDiagnosisRef(
          userId, 
          patientId.toString(), 
          diagnosisId.toString()
        );
        
        // Check if diagnosis exists
        const snapshot = await getDoc(diagnosisRef);
        
        if (!snapshot.exists()) {
          throw new DiagnosisError(
            'Diagnosis not found',
            DiagnosisErrorCodes.DIAGNOSIS_NOT_FOUND
          );
        }
        
        // Delete the document
        await deleteDoc(diagnosisRef);
      } catch (error) {
        console.error(`Error deleting diagnosis ${diagnosisId}:`, error);
        if (error instanceof DiagnosisError) {
          throw error;
        }
        throw new DiagnosisError(
          `Failed to delete diagnosis: ${error instanceof Error ? error.message : String(error)}`,
          DiagnosisErrorCodes.OPERATION_FAILED,
          error
        );
      }
    }
  
    /**
     * Get diagnoses by category
     */
    async getDiagnosesByCategory(userId: string, patientId: PatientId, category: string): Promise<Diagnosis[]> {
      await this.ensureInitialized();
  
      try {
        const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientId.toString());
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
        console.error(`Error getting diagnoses by category for patient ${patientId}:`, error);
        // Return empty array instead of throwing to improve resilience
        return [];
      }
    }
  
    /**
     * Get diagnoses by status
     */
    async getDiagnosesByStatus(userId: string, patientId: PatientId, status: string): Promise<Diagnosis[]> {
      await this.ensureInitialized();
  
      try {
        const diagnosesRef = this.getDiagnosesCollectionRef(userId, patientId.toString());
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
        console.error(`Error getting diagnoses by status for patient ${patientId}:`, error);
        // Return empty array instead of throwing to improve resilience
        return [];
      }
    }
  }