/**
 * File: usePhotoUpload.ts
 * Path: src/hooks
 */

// src/hooks/usePhotoUpload.ts
import { useState, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '@/config/firebase';
import type { PhotoMetadata } from '@/domain/patient/photo';

type PhotoAdjustments = NonNullable<PhotoMetadata['adjustments']>;

interface UsePhotoUploadOptions {
  userId: string;
  path: string;
  onPhotoChange?: (photoUrl: string, photoPath: string | null, adjustments?: PhotoAdjustments) => Promise<void>;
}

interface UsePhotoUploadReturn {
  isUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileSelect: (file: File) => Promise<void>;
  handleDeletePhoto: (photoPath: string) => Promise<void>;
}

export const DEFAULT_PHOTO_ADJUSTMENTS: PhotoAdjustments = {
  scale: 1,
  position: { x: 50, y: 50 }
};

export const usePhotoUpload = ({
  userId,
  path,
  onPhotoChange
}: UsePhotoUploadOptions): UsePhotoUploadReturn => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File): Promise<void> => {
    if (!userId) {
      throw new Error('User ID is required');
    }

    setIsUploading(true);
    try {
      const photoPath = `users/${userId}/${path}`;
      const storageRef = ref(storage, photoPath);
      await uploadBytes(storageRef, file);
      const photoUrl = await getDownloadURL(storageRef);

      if (onPhotoChange) {
        await onPhotoChange(photoUrl, photoPath, DEFAULT_PHOTO_ADJUSTMENTS);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = async (photoPath: string): Promise<void> => {
    setIsUploading(true);
    try {
      const storageRef = ref(storage, photoPath);
      await deleteObject(storageRef);

      if (onPhotoChange) {
        await onPhotoChange('', null);
      }
    } finally {
      setIsUploading(false);
    }
  };

  return {
    isUploading,
    fileInputRef,
    handleFileSelect,
    handleDeletePhoto
  };
};

export default usePhotoUpload;