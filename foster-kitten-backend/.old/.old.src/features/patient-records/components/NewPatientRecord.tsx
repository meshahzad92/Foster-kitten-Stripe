/**
 * File: NewPatientRecord.tsx
 * Path: src/features/patient-records/components
 */

// src/features/patient-records/components/NewPatientRecord.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientInfoSection } from './sections/PatientInfoSection';
import { SaveStatus } from '@/components/common/ui/SaveStatus';
import { useNewPatient } from '@features/patient-records/hooks/useNewPatient';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { AlertCircle } from 'lucide-react';
import type { PatientProfile } from '@/domain/patient';

export const NewPatientRecord: React.FC = () => {
  const navigate = useNavigate();
  const { 
    patient, 
    updatePatient, 
    savePatient, 
    isSaving, 
    error 
  } = useNewPatient();

  const { 
    isUploading, 
    uploadPhoto, 
    deletePhoto 
  } = usePhotoUpload(patient?.id);

  const handlePhotoUpdate = async (
    file: File, 
    adjustments?: { scale: number; position: { x: number; y: number } }
  ) => {
    if (!patient?.id) return;
    await uploadPhoto(file, adjustments);
  };

  const handlePhotoDelete = async () => {
    if (!patient?.id) return;
    await deletePhoto();
  };

  const handleFieldUpdate = async (field: keyof PatientProfile, value: unknown) => {
    await updatePatient({ [field]: value });
  };

  const handleSave = async () => {
    const savedPatient = await savePatient();
    if (savedPatient) {
      navigate(`/patients/records/${savedPatient.id}`);
    }
  };

  // Clear any selected patient when mounting
  useEffect(() => {
    const header = document.querySelector('top-header') as HTMLElement;
    if (header) {
      const event = new CustomEvent('clearPatientSelection');
      header.dispatchEvent(event);
    }
  }, []);

  if (!patient) return null;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <p className="ml-3 text-sm text-red-700">{error.message}</p>
          </div>
        </div>
      )}

      <PatientInfoSection
        patient={patient}
        //isUploading={isUploading}
        //onPhotoUpdate={handlePhotoUpdate}
        //onPhotoDelete={handlePhotoDelete}
        onFieldUpdate={handleFieldUpdate}
        isSaving={isSaving}
      />

      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          disabled={isSaving}
        >
          Cancel
        </button>

        <div className="flex items-center gap-4">
          <SaveStatus 
            status={isSaving || isUploading ? 'saving' : error ? 'error' : 'idle'}
          />
          
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700 disabled:opacity-50"
            disabled={isSaving || isUploading}
          >
            Create Kitten Record
          </button>
        </div>
      </div>
    </div>
  );
};