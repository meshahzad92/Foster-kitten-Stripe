/**
 * File: types.ts
 * Path: src/components/common/forms
 */

// src/components/common/forms/types.ts

import type { PhotoMetadata } from '@/domain/patient/photo';

// Define PhotoAdjustments type from PhotoMetadata
type PhotoAdjustments = NonNullable<PhotoMetadata['adjustments']>;

// Constants moved from patient.ts
export const PHOTO_DIMENSIONS = {
  standard: "400px",
  thumbnail: "48px",
  profile: "200px"
} as const;

export const FILE_SIZE_LIMITS = {
  standard: "5MB",
  large: "10MB"
} as const;

export const DEFAULT_PHOTO_ADJUSTMENTS: PhotoAdjustments = {
  scale: 1,
  position: { x: 50, y: 50 }
};

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface PhotoUpdateParams {
  photoUrl: string;
  photoPath: string | null;
  adjustments?: PhotoAdjustments;
}

export interface BasePhotoData {
  photoUrl?: string;
  photoPath?: string;
  photoAdjustments?: PhotoAdjustments;
}

export interface PhotoUploadProps {
  photoUrl?: string;
  isUploading: boolean;
  onUploadClick: () => void;
  onDeletePhoto: () => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  altText?: string;
  maxSize?: string;
  dimension?: string;
  photoAdjustments?: PhotoAdjustments;
  onAdjustmentsChange?: (adjustments: PhotoAdjustments) => Promise<void>;
}

export interface StandardPhotoSectionProps {
  title: string;
  photoUrl?: string;
  photoPath?: string;
  photoAdjustments?: PhotoAdjustments;
  isUploading: boolean;
  isEditing?: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onPhotoUpdate: (photoUrl: string, photoPath: string | null, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoAdjustments?: (adjustments: PhotoAdjustments) => Promise<void>;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDeletePhoto: () => void;
  altText?: string;
}

export interface PhotoHandlers {
  onPhotoUpdate: (photoUrl: string, photoPath: string | null, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoAdjustments?: (adjustments: PhotoAdjustments) => Promise<void>;
  onDeletePhoto: () => void;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
}