/**
 * File: CollapsedContent.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/CollapsedContent.tsx
import React from 'react';
import { AlertOctagon } from 'lucide-react';
import type { PatientProfile } from '@/domain/patient';

interface CollapsedContentProps {
  patient: PatientProfile;
  imageError: boolean;
}

export const CollapsedContent: React.FC<CollapsedContentProps> = ({
  patient,
  imageError
}) => {
  if (!patient.photo?.url) {
    return <div className="text-sm text-gray-500 py-0.5">No photo added yet</div>;
  }
  
  return (
    <div className="flex items-center py-0.5">
      <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-[#a3e0c6]">
        {!imageError ? (
          <img
            src={patient.photo.url}
            alt={`${patient.name}'s photo`}
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${patient.photo.adjustments?.scale || 1}) translate(${
                -(50 - (patient.photo.adjustments?.position?.x || 50))/(patient.photo.adjustments?.scale || 1)
              }%, ${
                -(50 - (patient.photo.adjustments?.position?.y || 50))/(patient.photo.adjustments?.scale || 1)
              }%)`,
              transformOrigin: 'center'
            }}
            onError={() => {}} // Error will be handled by parent
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <AlertOctagon size={16} className="text-red-400" />
          </div>
        )}
      </div>
      <span className="text-sm text-gray-500 ml-3">
        {imageError ? "Photo unavailable" : "Photo available"}
      </span>
    </div>
  );
};

export default CollapsedContent;