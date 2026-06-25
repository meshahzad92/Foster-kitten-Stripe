/**
 * File: StandardPhotoSection_DEPRECATED.tsx
 * Path: src/components/common/components
 */

// src/components/common/components/StandardPhotoSection.tsx

import React from 'react';
import PhotoUploadSection from '@/components/common/forms/PhotoUploadSection';
import type { PhotoMetadata } from '@/domain/patient/photo';

// Define PhotoAdjustments type from PhotoMetadata
type PhotoAdjustments = NonNullable<PhotoMetadata['adjustments']>;

interface StandardPhotoSectionProps {
  photoUrl?: string;
  photoAdjustments?: PhotoAdjustments;
  isUploading: boolean;
  isEditing?: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onPhotoUpdate: (photoUrl: string, photoPath: string | null, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoAdjustments?: (adjustments: PhotoAdjustments, isDragging: boolean) => Promise<void>;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDeletePhoto: () => void;
  altText?: string;
}

const StandardPhotoSection: React.FC<StandardPhotoSectionProps> = ({
  photoUrl,
  photoAdjustments,
  isUploading,
  isEditing = true,
  fileInputRef,
  onPhotoUpdate,
  onPhotoAdjustments,
  onFileSelect,
  onDeletePhoto,
  altText
}) => {
  // View mode rendering
  const renderViewMode = () => (
    <div className="flex justify-center">
      {photoUrl && (
        <div className="relative aspect-square w-32 max-w-[128px] rounded-full overflow-hidden">
          <img
            src={photoUrl}
            alt={altText || "Photo"}
            className="w-full h-full object-cover touch-none"
            style={{
              transform: `scale(${photoAdjustments?.scale || 1}) translate(${
                -(50 - (photoAdjustments?.position?.x || 50))/(photoAdjustments?.scale || 1)
              }%, ${
                -(50 - (photoAdjustments?.position?.y || 50))/(photoAdjustments?.scale || 1)
              }%)`,
              transformOrigin: 'center',
              willChange: 'transform'
            }}
            draggable="false"
          />
          <div className="absolute inset-0 border-2 border-[#a3e0c6] rounded-full pointer-events-none" />
        </div>
      )}
    </div>
  );

  // Handle photo adjustments with dragging state
  const handleAdjustments = async (adjustments: PhotoAdjustments, isDragging: boolean) => {
    if (onPhotoAdjustments) {
      await onPhotoAdjustments(adjustments, isDragging);
    }
  };

  return isEditing ? (
    <div className="flex justify-center">
      <PhotoUploadSection
        photoUrl={photoUrl}
        photoAdjustments={photoAdjustments}
        isUploading={isUploading}
        onUploadClick={() => fileInputRef.current?.click()}
        onDeletePhoto={onDeletePhoto}
        onFileSelect={onFileSelect}
        onAdjustmentsChange={handleAdjustments}
        fileInputRef={fileInputRef}
        altText={altText}
        dimension="32"
      />
    </div>
  ) : renderViewMode();
};

export default StandardPhotoSection;