/**
 * File: types.ts
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/types.ts
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { PhotoMetadata, PhotoAdjustments } from '@/domain/patient/photo';

export interface KittenPhotoSectionProps {
  patient: PatientProfile;
  isUploading: boolean;
  onPhotoUpdate: (file: File, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoDelete: () => Promise<void>;
  onRefreshRequest?: (patientId: PatientId) => Promise<void>;
  theme?: 'purple' | 'blue' | 'green' | 'amber';
  defaultExpanded?: boolean;
  className?: string;
}

export interface PhotoDisplayProps {
  patient: PatientProfile;
  scale: number;
  position: { x: number; y: number };
  isEditing: boolean;
  isImageLoaded: boolean;
  adjustmentsLoaded: boolean;
  imageError: boolean;
  isDragging: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  onImageLoad: () => void;
  onImageError: () => void;
}

export interface CameraProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onCapture: () => void;
  onCancel: () => void;
}

export interface ControlsProps {
  isEditing: boolean;
  isUploading: boolean;
  hasPhoto: boolean;
  hasError: boolean;
  scale: number;
  onScaleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onScaleChangeEnd: () => void;
  onUploadClick: () => void;
  onCameraClick: () => void;
  onDeleteClick: () => void;
  onDoneClick: () => void;
}