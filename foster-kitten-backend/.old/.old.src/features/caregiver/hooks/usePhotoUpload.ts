/**
 * File: usePhotoUpload.ts
 * Path: src/features/caregiver/hooks
 */

// src/features/caregiver/hooks/usePhotoUpload.ts
import { useRef, useState, useCallback } from 'react';
import type { CaregiverPhotoMetadata } from '@/domain/caregiver';

export const usePhotoUpload = (
  onPhotoUpdate: (file: File, adjustments?: CaregiverPhotoMetadata['adjustments']) => Promise<void>,
  onPhotoDelete: () => Promise<void>
) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    try {
      setIsUploading(true);
      setError(null);
      await onPhotoUpdate(file);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to upload photo'));
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, [onPhotoUpdate]);

  const handleDeletePhoto = useCallback(async () => {
    try {
      setIsUploading(true);
      setError(null);
      await onPhotoDelete();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete photo'));
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, [onPhotoDelete]);

  return {
    fileInputRef,
    isUploading,
    error,
    handleFileSelect,
    handleDeletePhoto
  };
};