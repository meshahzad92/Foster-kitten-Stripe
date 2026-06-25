/**
 * File: LoadingIndicator.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/LoadingIndicator.tsx
import React from 'react';

interface LoadingIndicatorProps {
  isUploading: boolean;
  message?: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  isUploading,
  message = "Uploading..."
}) => {
  if (!isUploading) return null;
  
  return (
    <div className="flex items-center justify-center h-12 text-gray-500">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#7fcfaa]"></div>
      <span className="ml-2">{message}</span>
    </div>
  );
};

export default LoadingIndicator;