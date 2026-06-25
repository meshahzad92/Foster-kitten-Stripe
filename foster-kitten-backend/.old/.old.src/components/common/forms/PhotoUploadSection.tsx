/**
 * File: PhotoUploadSection.tsx
 * Path: src/components/common/forms
 */

// src/components/common/forms/PhotoUploadSection.tsx

import React, { useState, useRef, useEffect } from 'react';
import { Upload, Loader2, Trash2, Move } from 'lucide-react';
import type { PhotoMetadata } from '@/domain/patient/photo';

// Define PhotoAdjustments type from PhotoMetadata
type PhotoAdjustments = NonNullable<PhotoMetadata['adjustments']>;

interface PhotoUploadProps {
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
  onAdjustmentsChange?: (adjustments: PhotoAdjustments, isDragging: boolean) => void;
}

const PhotoUploadSection: React.FC<PhotoUploadProps> = ({
  photoUrl,
  isUploading,
  onUploadClick,
  onDeletePhoto,
  onFileSelect,
  fileInputRef,
  altText = "Photo",
  maxSize = "5MB",
  dimension = "32",
  photoAdjustments,
  onAdjustmentsChange
}) => {
  const [scale, setScale] = useState(photoAdjustments?.scale ?? 1);
  const [position, setPosition] = useState(photoAdjustments?.position ?? { x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  const lastPinchDistanceRef = useRef<number | null>(null);

  // Rest of the component implementation remains the same...
  // (All the existing functions and JSX remain unchanged)

  return (
    // Existing JSX remains unchanged
    <div className="flex flex-col items-center space-y-3 w-full max-w-sm mx-auto">
      {/* Existing component JSX */}
    </div>
  );
};

export default PhotoUploadSection;