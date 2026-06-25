/**
 * File: useSimplePhotoEditor.ts
 * Path: src/features/patient-records/hooks
 * 
 * Simplified photo editor hook focusing only on essential functionality
 */

import { useState, useRef, useCallback } from 'react';
import type { PatientProfile } from '@/domain/patient';
import type { PhotoAdjustments } from '@/domain/patient/photo';

interface UseSimplePhotoEditorProps {
  patient: PatientProfile;
  onPhotoUpdate: (file: File, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoDelete: () => Promise<void>;
  onRefreshRequest?: () => Promise<void>;
}

export const useSimplePhotoEditor = ({
  patient,
  onPhotoUpdate,
  onPhotoDelete,
  onRefreshRequest
}: UseSimplePhotoEditorProps) => {
  // Core state
  const [isEditing, setIsEditing] = useState(false);
  const [scale, setScale] = useState(patient.photo?.adjustments?.scale ?? 1);
  const [position, setPosition] = useState(patient.photo?.adjustments?.position ?? { x: 50, y: 50 });
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // File handling
  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      await onPhotoUpdate(file, { scale, position });
      if (onRefreshRequest) {
        await onRefreshRequest();
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error uploading photo:", error);
    }
  }, [onPhotoUpdate, onRefreshRequest, scale, position]);
  
  const handleDeletePhoto = useCallback(async () => {
    try {
      await onPhotoDelete();
      if (onRefreshRequest) {
        await onRefreshRequest();
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error deleting photo:", error);
    }
  }, [onPhotoDelete, onRefreshRequest]);
  
  // Image state handlers
  const handleImageLoaded = useCallback(() => {
    setIsImageLoaded(true);
    setImageError(false);
  }, []);
  
  const handleImageError = useCallback(() => {
    setImageError(true);
    setIsImageLoaded(false);
  }, []);
  
  // Scale adjustment
  const handleScaleChange = useCallback((newScale: number) => {
    setScale(newScale);
  }, []);
  
  const handleScaleChangeEnd = useCallback(async () => {
    if (patient.photo?.url) {
      try {
        // Create a dummy file for adjustment-only updates
        const blob = new Blob([''], { type: 'image/png' });
        const file = new File([blob], 'adjustment.png', { type: 'image/png' });
        await onPhotoUpdate(file, { scale, position });
      } catch (error) {
        console.error("Error updating adjustments:", error);
      }
    }
  }, [patient.photo?.url, onPhotoUpdate, scale, position]);
  
  return {
    // State
    isEditing,
    setIsEditing,
    scale,
    position,
    isImageLoaded,
    imageError,
    
    // Refs
    fileInputRef,
    
    // Handlers
    handleFileSelect,
    handleDeletePhoto,
    handleImageLoaded,
    handleImageError,
    handleScaleChange,
    handleScaleChangeEnd,
    handleUploadClick: () => fileInputRef.current?.click(),
  };
};

export default useSimplePhotoEditor;