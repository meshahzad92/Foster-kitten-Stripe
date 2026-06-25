/**
 * File: PatientContent.tsx
 * Path: src/features/patient-records/components
 */

import React, { useState, useEffect } from 'react';
import { PatientInfoSection } from '@/features/patient-records/components/sections/PatientInfoSection';
import { PatientStatusSection } from './sections/PatientStatusSection';
import { KittenPhotoSection } from './sections/KittenPhotoSection';
import { PatientVitalsSection } from '@/features/patient-records/components/sections/PatientVitalsSection';
import { DiagnosisSection } from './sections/DiagnosisSection';
import { SaveStatus } from '@/components/common/ui/SaveStatus';
import DeleteConfirmDialog from '@/components/common/dialogs/DeleteConfirmDialog';
import { Separator } from "@/components/ui/separator";
import { usePatientRecord } from '../hooks/usePatientRecord';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { usePatientStatus } from '../hooks/usePatientStatus';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { PatientProfile, PatientId } from '@/domain/patient';

interface PatientContentProps {
  patient: PatientProfile;
}

export const PatientContent: React.FC<PatientContentProps> = ({ patient }) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // Add a key to force refresh
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);
  const { currentUser } = useAuth();
  const { updatePatient, isSaving } = usePatientRecord(patient.id);
  const { isUploading, uploadPhoto, deletePhoto } = usePhotoUpload(patient.id);
  const { updateStatus, isUpdating: isStatusUpdating } = usePatientStatus(patient.id);

  // Update local patient when prop changes
  useEffect(() => {
    setLocalPatient(patient);
  }, [patient]);

  // Combined loading state for SaveStatus indicator
  const isLoading = isSaving || isUploading || isStatusUpdating;

  const handlePhotoUpdate = async (file: File, adjustments?: { scale: number; position: { x: number; y: number } }) => {
    await uploadPhoto(file, adjustments);
  };

  const handlePhotoDelete = async () => {
    await deletePhoto();
  };

  const handlePatientUpdate = async (field: keyof PatientProfile, value: unknown) => {
    await updatePatient({ [field]: value });
  };

  // Updated to match the expected void return type
  const handleRefreshPatient = async (patientId: PatientId): Promise<void> => {
    try {
      if (!currentUser?.uid) return;

      // Get the latest data from the server
      const refreshedPatient = await patientRecordService.getPatient(
        currentUser.uid, 
        patientId.valueOf()
      );
      
      // Update our local state with the refreshed data
      setLocalPatient(refreshedPatient);
      
      // Force the component to remount with new key
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      console.error('Error refreshing patient data:', error);
      throw error;
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:auto-rows-fr">
        <div className="h-full">
          <KittenPhotoSection
            key={`photo-section-${refreshKey}`}
            patient={localPatient}
            isUploading={isUploading}
            onPhotoUpdate={handlePhotoUpdate}
            onPhotoDelete={handlePhotoDelete}
            onRefreshRequest={handleRefreshPatient}
            theme="green"
            className="h-full"
          />
        </div>
        <div className="h-full">
          <PatientVitalsSection
            patientId={localPatient.id}
            theme="amber"
            className="h-full"
          />
        </div>
      </div>

      {/* Simple separator */}
      <div className="py-2">
        <h2 className="text-lg font-medium text-muted-foreground mb-2">
          {localPatient.name}'s Record
        </h2>
        <Separator />
      </div>

      {/* Info Section */}
      <PatientInfoSection
        patient={localPatient}
        onFieldUpdate={handlePatientUpdate}
        isSaving={isSaving}
        className="w-full"
      />

      {/* Status Section */}
      <PatientStatusSection
        patient={localPatient}
        onUpdateStatus={updateStatus}
        isUpdating={isStatusUpdating}
      />

      {/* Diagnosis Section - Using 100% shadcn/ui approach */}
      <DiagnosisSection 
        patientId={localPatient.id.toString()}
        className="w-full"
      />

      {/* Save Status Indicator */}
      <div className="flex justify-end">
        <SaveStatus 
          status={isLoading ? 'saving' : 'idle'}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={async () => {
          // Handle delete logic here
          setShowDeleteDialog(false);
        }}
        isDeleting={false}
        title="Delete Patient Record"
        message="Are you sure you want to delete this patient record? This action cannot be undone."
      />
    </div>
  );
};

export default PatientContent;