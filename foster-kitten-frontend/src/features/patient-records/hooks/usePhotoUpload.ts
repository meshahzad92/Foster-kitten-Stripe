/**
 * File: usePhotoUpload.ts
 * Path: src/features/patient-records/hooks
 */

// src/features/patient-records/hooks/usePhotoUpload.ts
import { useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { patientRecordService } from '@/api/services/patient/PatientRecordService';
import { resizeImage } from '@/utils/images/imageResizer';
import type { PhotoMetadata } from '@/domain/patient';

export const usePhotoUpload = (patientId?: string) => {
  const { currentUser } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const uploadPhoto = useCallback(async (
    file: File,
    adjustments?: PhotoMetadata['adjustments']
  ) => {
    if (!currentUser?.uid || !patientId) return null;

    try {
      setIsUploading(true);
      
      // Resize image before upload for better performance
      // Max size of 800x800 should be plenty for profile photos
      const resizedBlob = await resizeImage(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.85,
        format: 'jpeg'
      });
      
      // Convert blob back to file
      const resizedFile = new File(
        [resizedBlob], 
        file.name, 
        { type: resizedBlob.type }
      );
      
      console.log(`Image resized: ${file.size} bytes → ${resizedFile.size} bytes (${Math.round((1 - resizedFile.size/file.size) * 100)}% reduction)`);
      
      const photoMetadata = await patientRecordService.updatePhoto(
        currentUser.uid,
        patientId,
        resizedFile,
        adjustments
      );
      setError(null);
      return photoMetadata;
    } catch (err) {
      console.error('Error uploading photo:', err);
      setError(err instanceof Error ? err : new Error('Failed to upload photo'));
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, [currentUser?.uid, patientId]);

  const deletePhoto = useCallback(async () => {
    if (!currentUser?.uid || !patientId) return;

    try {
      setIsUploading(true);
      await patientRecordService.deletePhoto(currentUser.uid, patientId);
      setError(null);
    } catch (err) {
      console.error('Error deleting photo:', err);
      setError(err instanceof Error ? err : new Error('Failed to delete photo'));
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, [currentUser?.uid, patientId]);

  return {
    isUploading,
    error,
    uploadPhoto,
    deletePhoto
  };
};