/**
 * File: Controls.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/Controls.tsx

import React from 'react';
import { Camera, Upload, Trash2, CheckCircle } from 'lucide-react';
import type { ControlsProps } from './types';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";

export const Controls: React.FC<ControlsProps> = ({
  isEditing,
  isUploading,
  hasPhoto,
  hasError,
  scale,
  onScaleChange,
  onScaleChangeEnd,
  onUploadClick,
  onCameraClick,
  onDeleteClick,
  onDoneClick
}) => {
  if (!isEditing) return null;
  
  return (
    <div className="w-full space-y-4">
      {/* Zoom Control - Only show if photo is available and not errored */}
      {hasPhoto && !hasError && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Zoom</label>
          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={scale}
            onChange={onScaleChange}
            onMouseUp={onScaleChangeEnd}
            onTouchEnd={onScaleChangeEnd}
            className="w-full accent-[#7fcfaa]"
          />
          <p className="text-xs text-gray-500 text-center">
            {hasPhoto && !hasError ? 'Drag photo to position' : ''}
          </p>
        </div>
      )}

      {/* Action Buttons - Using grid for responsive layout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onUploadClick}
                disabled={isUploading}
                type="button"
                className="flex items-center justify-center py-2 px-3 bg-[#a3e0c6] text-white rounded-md hover:bg-[#7fcfaa] disabled:opacity-50 text-sm"
                aria-label="Upload photo"
              >
                <Upload className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Upload photo</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onCameraClick}
                disabled={isUploading}
                type="button"
                className="flex items-center justify-center py-2 px-3 bg-[#a3e0c6] text-white rounded-md hover:bg-[#7fcfaa] disabled:opacity-50 text-sm"
                aria-label="Take photo with camera"
              >
                <Camera className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Take photo with camera</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        {hasPhoto ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onDeleteClick}
                  disabled={isUploading}
                  type="button"
                  className="flex items-center justify-center py-2 px-3 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 text-sm"
                  aria-label="Remove photo"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Remove photo</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          // Empty placeholder div to maintain grid layout when no photo
          <div className="hidden sm:block"></div>
        )}
        
        {/* Done button */}
        <button
          onClick={onDoneClick}
          className="flex items-center justify-center py-2 px-3 bg-purple-500 text-white rounded-md hover:bg-purple-600 disabled:opacity-50 text-sm"
          disabled={isUploading}
          type="button"
        >
          <CheckCircle className="w-4 h-4 mr-1" />
          <span>Done</span>
        </button>
      </div>
    </div>
  );
};

export default Controls;