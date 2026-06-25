/**
 * File: PhotoDisplay.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/PhotoDisplay.tsx
import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';
import type { PhotoDisplayProps } from './types';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

export const PhotoDisplay: React.FC<PhotoDisplayProps & { localPhotoUrl: string | null, photoDeleted: boolean }> = ({
  patient,
  scale,
  position,
  isEditing,
  isImageLoaded: externalImageLoaded,
  adjustmentsLoaded,
  imageError: externalImageError,
  isDragging,
  localPhotoUrl,
  photoDeleted,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onImageLoad,
  onImageError
}) => {
  // Local state
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // If we have a blob URL (from local file selection), use it directly
  const isBlobUrl = localPhotoUrl?.startsWith('blob:') || false;
  
  // Determine what URL to use
  const imageUrl = photoDeleted 
    ? null 
    : (isBlobUrl ? localPhotoUrl : patient.photo?.url || null);
  
  // Force image to reload when retrying
  const [forceReload, setForceReload] = useState(0);
  
  // Reset error state when URL changes
  useEffect(() => {
    setHasError(false);
    
    // Also call onImageLoad to reset parent error state
    if (imageUrl) {
      onImageLoad();
    }
  }, [imageUrl, onImageLoad]);
  
  // Handle successful image load
  const handleLoadSuccess = () => {
    setIsLoading(false);
    setHasError(false);
    onImageLoad();
  };
  
  // Handle image load error
  const handleLoadError = () => {
    setIsLoading(false);
    setHasError(true);
    onImageError();
  };
  
  // Function to fix the photo by refreshing auth token
  const fixPhoto = async () => {
    setIsLoading(true);
    setHasError(false);
    
    try {
      // Refresh auth token
      const auth = getAuth();
      if (auth.currentUser) {
        await auth.currentUser.getIdToken(true);
        console.log('Auth token refreshed for fix photo');
      }
      
      // Force reload by incrementing key
      setForceReload(prev => prev + 1);
    } catch (error) {
      console.error('Error refreshing token:', error);
      setHasError(true);
      setIsLoading(false);
    }
  };

  // Use useEffect to preload the image when URL changes
  const [preloadedImage, setPreloadedImage] = useState<HTMLImageElement | null>(null);
  
  useEffect(() => {
    if (!imageUrl) return;
    
    // Create a new image element to preload
    const img = new Image();
    img.src = imageUrl;
    img.referrerPolicy = "no-referrer";
    
    // Set loading state
    setIsLoading(true);
    
    // Handle load/error events
    img.onload = () => {
      setPreloadedImage(img);
      handleLoadSuccess();
    };
    
    img.onerror = () => {
      setPreloadedImage(null);
      handleLoadError();
    };
    
    // Cleanup
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [imageUrl, forceReload]);
  
  // Build CSS classes
  const imageContainerClasses = `relative aspect-square w-32 md:w-40 rounded-full overflow-hidden border-4 ${
    isDragging ? 'border-blue-400' : 'border-[#a3e0c6]'
  } ${isEditing && imageUrl && !hasError ? 'cursor-move' : ''}`;
  
  // Render the component
  return (
    <div 
      className={imageContainerClasses}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Render the image if available */}
      {imageUrl ? (
        <>
          {/* Actual image - only show once preloaded */}
          {preloadedImage && (
            <img
              key={`${imageUrl}-${forceReload}`}
              src={imageUrl}
              alt={`${patient.name}'s photo`}
              className={`w-full h-full object-cover transition-opacity duration-300 ${hasError ? 'hidden' : ''}`}
              style={{
                transform: `scale(${scale}) translate(${
                  -(position.x - 50)/scale
                }%, ${
                  -(position.y - 50)/scale
                }%)`,
                transformOrigin: 'center',
                opacity: 1, // Always full opacity since we know it's loaded
              }}
              draggable="false"
              referrerPolicy="no-referrer"
            />
          )}
          
          {/* Loading spinner */}
          {isLoading && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7fcfaa]"></div>
            </div>
          )}
          
          {/* Error message */}
          {hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
              <div className="text-center p-4">
                <ImageOff size={24} className="text-red-500 mx-auto mb-2" />
                <p className="text-gray-500">Photo unavailable</p>
                <button
                  className="text-blue-500 text-sm hover:underline mt-2"
                  onClick={() => setForceReload(prev => prev + 1)}
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          
          {/* Error notification at bottom */}
          {hasError && (
            <div className="absolute bottom-0 left-0 right-0 bg-red-50 p-3 rounded-b-md">
              <h3 className="text-red-700 text-sm font-medium mb-1">Unable to load photo</h3>
              <ul className="text-xs text-red-600 list-disc ml-4">
                <li>Ensure you're signed in</li>
                <li>Check your internet connection</li>
                <li>The photo might have been deleted</li>
              </ul>
              
              <button
                className="mt-2 w-full bg-blue-500 text-white text-xs py-1 px-3 rounded"
                onClick={fixPhoto}
              >
                Fix Photo
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
          <span className="text-gray-400">No Photo</span>
        </div>
      )}
    </div>
  );
};

export default PhotoDisplay;