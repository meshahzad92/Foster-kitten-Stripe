/**
 * File: CameraInterface.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/CameraInterface.tsx
import React from 'react';
import type { CameraProps } from './types';

export const CameraInterface: React.FC<CameraProps> = ({
  videoRef,
  onCapture,
  onCancel
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-75 flex flex-col items-center justify-center p-4">
      <div className="relative bg-white rounded-lg overflow-hidden w-full max-w-md">
        <div className="p-2 bg-[#a3e0c6] text-white font-medium">Take a Photo</div>
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline
          className="w-full" 
        />
        <div className="p-4 bg-white flex justify-between">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={onCapture}
            className="px-4 py-2 bg-[#a3e0c6] text-white rounded-md"
            type="button"
          >
            Capture
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraInterface;