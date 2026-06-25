/**
 * File: PatientPhotoDisplay.tsx
 * Path: src/components/common/photos
 */

import React, { useState, useEffect, useRef } from 'react';
import { ImageOff } from 'lucide-react';
import type { PatientProfile, PatientId } from '@/domain/patient';
import { usePatientRecord } from '@/features/patient-records/hooks/usePatientRecord';

interface PatientPhotoDisplayProps {
  /**
   * Patient ID or full patient object
   */
  patient: PatientId | string | PatientProfile;
  
  /**
   * Size of the photo container (width and height)
   * @default "medium"
   */
  size?: 'small' | 'medium' | 'large' | 'custom';
  
  /**
   * Custom width in pixels (only used when size='custom')
   */
  customWidth?: number;
  
  /**
   * Custom height in pixels (only used when size='custom')
   */
  customHeight?: number;
  
  /**
   * Shape of the photo container
   * @default "circle"
   */
  shape?: 'circle' | 'square' | 'rounded';
  
  /**
   * Border color
   * @default "emerald"
   */
  borderColor?: 'emerald' | 'blue' | 'purple' | 'amber' | 'gray' | 'none';
  
  /**
   * CSS class name for additional styling
   */
  className?: string;
  
  /**
   * Whether to show a placeholder when no photo is available
   * @default true
   */
  showPlaceholder?: boolean;
  
  /**
   * Text to display when no photo is available
   * @default "No Photo"
   */
  noPhotoText?: string;
  
  /**
   * Whether to show an error message when photo fails to load
   * @default true
   */
  showErrorMessage?: boolean;

  /**
   * Click handler for the photo
   */
  onClick?: () => void;
  
  /**
   * Whether to preload the image
   * @default false
   */
  preload?: boolean;
}

/**
 * A reusable component for displaying patient photos throughout the application
 */
export const PatientPhotoDisplay: React.FC<PatientPhotoDisplayProps> = ({
  patient,
  size = 'medium',
  customWidth,
  customHeight,
  shape = 'circle',
  borderColor = 'emerald',
  className = '',
  showPlaceholder = true,
  noPhotoText = 'No Photo',
  showErrorMessage = true,
  onClick,
  preload = false
}) => {
  // State for image loading and errors
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Track if component is mounted
  const isMounted = useRef(true);
  
  // Keep previous photo URL to prevent flickering when changing photos
  const [previousPhotoUrl, setPreviousPhotoUrl] = useState<string | null>(null);
  
  // Determine if we have a patient ID or a full patient object
  const isPatientProfile = typeof patient !== 'string' && 'name' in patient;
  
  // Get patient data if only ID was provided
  const patientId = isPatientProfile 
    ? patient.id 
    : typeof patient === 'string' 
      ? patient 
      : (patient as PatientId);
  
  const { patient: patientData, isLoading: isPatientLoading } = usePatientRecord(
    !isPatientProfile ? patientId : undefined
  );
  
  // Use the provided patient object or the one fetched from the hook
  const displayPatient = isPatientProfile ? patient : patientData;
  
  // Track if we should show a loading indicator
  const showLoading = isPatientLoading || isLoading;
  
  // Cleanup effect
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  // Handle changes to the photo URL
  useEffect(() => {
    const photoUrl = displayPatient?.photo?.url;
    
    if (photoUrl) {
      setIsLoading(true);
      
      if (preload) {
        // Preload the image
        const img = new Image();
        img.src = photoUrl;
        img.onload = () => {
          if (isMounted.current) {
            setIsLoading(false);
            setHasError(false);
            setImageLoaded(true);
            setPreviousPhotoUrl(photoUrl);
          }
        };
        img.onerror = () => {
          if (isMounted.current) {
            setIsLoading(false);
            setHasError(true);
            setImageLoaded(false);
          }
        };
      }
    } else {
      // No photo URL available
      if (!isPatientLoading) {
        setIsLoading(false);
      }
    }
  }, [displayPatient?.photo?.url, isPatientLoading, preload]);
  
  // Determine size based on prop
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'w-10 h-10';
      case 'large':
        return 'w-24 h-24 md:w-32 md:h-32';
      case 'custom':
        return '';
      default: // medium
        return 'w-16 h-16 md:w-20 md:h-20';
    }
  };
  
  // Determine shape classes
  const getShapeClasses = () => {
    switch (shape) {
      case 'square':
        return '';
      case 'rounded':
        return 'rounded-lg';
      default: // circle
        return 'rounded-full';
    }
  };
  
  // Determine border classes
  const getBorderClasses = () => {
    switch (borderColor) {
      case 'blue':
        return 'border-2 border-blue-300';
      case 'purple':
        return 'border-2 border-purple-300';
      case 'amber':
        return 'border-2 border-amber-300';
      case 'gray':
        return 'border-2 border-gray-300';
      case 'none':
        return '';
      default: // emerald
        return 'border-2 border-emerald-300';
    }
  };
  
  // Handle image load success
  const handleImageLoaded = () => {
    setIsLoading(false);
    setHasError(false);
    setImageLoaded(true);
    setPreviousPhotoUrl(displayPatient?.photo?.url || null);
  };
  
  // Handle image load error
  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
    setImageLoaded(false);
  };
  
  // Build container style for custom sizing
  const containerStyle = size === 'custom' ? {
    width: `${customWidth}px`,
    height: `${customHeight}px`
  } : {};
  
  // Set cursor style if clickable
  const cursorStyle = onClick ? 'cursor-pointer' : '';
  
  // Combine all classes
  const containerClasses = `
    relative overflow-hidden ${getSizeClasses()} ${getShapeClasses()} ${getBorderClasses()} 
    ${className} ${cursorStyle}
  `;
  
  // Determine if we should show photo content
  const hasPhoto = displayPatient?.photo?.url && !hasError;
  const hasPhotoToShow = hasPhoto || previousPhotoUrl;
  
  // Extract photo adjustment values with proper defaults
  const getPhotoStyles = (photoUrl: string | null | undefined) => {
    if (!photoUrl) return {};
    
    // Get photo adjustments from the current patient or use defaults
    const currentPatient = displayPatient?.photo?.url === photoUrl ? displayPatient : null;
    
    if (!currentPatient?.photo) {
      return {
        transform: 'scale(1) translate(0%, 0%)',
        transformOrigin: 'center'
      };
    }
    
    const scale = currentPatient.photo.adjustments?.scale || 1;
    
    // Default position is center (50, 50) if not specified
    const positionX = currentPatient.photo.adjustments?.position?.x ?? 50;
    const positionY = currentPatient.photo.adjustments?.position?.y ?? 50;
    
    // Calculate the transform exactly like in KittenPhotoSection
    return {
      transform: `scale(${scale}) translate(${
        -(positionX - 50)/scale
      }%, ${
        -(positionY - 50)/scale
      }%)`,
      transformOrigin: 'center'
    };
  };
  
  return (
    <div 
      className={containerClasses} 
      style={containerStyle}
      onClick={onClick}
    >
      {hasPhotoToShow ? (
        <>
          {/* Show the current photo if available */}
          {hasPhoto && (
            <img
              src={displayPatient.photo?.url}
              alt={`${displayPatient.name || 'Patient'}'s photo`}
              className={`
                w-full h-full object-cover transition-opacity duration-300
                ${imageLoaded ? 'opacity-100' : 'opacity-0'}
              `}
              style={getPhotoStyles(displayPatient.photo?.url)}
              onLoad={handleImageLoaded}
              onError={handleImageError}
              draggable="false"
              referrerPolicy="no-referrer"
            />
          )}
          
          {/* Show previous photo while loading if available to prevent flashing */}
          {isLoading && previousPhotoUrl && previousPhotoUrl !== displayPatient?.photo?.url && (
            <img
              src={previousPhotoUrl}
              alt={`${displayPatient?.name || 'Patient'}'s previous photo`}
              className="w-full h-full object-cover absolute inset-0 opacity-50"
              style={getPhotoStyles(previousPhotoUrl)}
              draggable="false"
              referrerPolicy="no-referrer"
            />
          )}
          
          {/* Loading indicator */}
          {showLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-50">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-400"></div>
            </div>
          )}
          
          {/* Error overlay */}
          {hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 bg-opacity-90">
              <ImageOff size={size === 'small' ? 14 : 20} className="text-red-500 mb-1" />
              {showErrorMessage && size !== 'small' && (
                <span className="text-xs text-gray-500">Error</span>
              )}
            </div>
          )}
        </>
      ) : (
        // No photo (actual no photo, not loading)
        !showLoading && showPlaceholder && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 w-full h-full">
            <span className={`text-gray-400 text-center ${size === 'small' ? 'text-xs' : 'text-sm'}`}>
              {noPhotoText}
            </span>
          </div>
        )
      )}
      
      {/* Always show loading indicator when initially loading */}
      {showLoading && !hasPhotoToShow && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-400"></div>
        </div>
      )}
    </div>
  );
};

export default PatientPhotoDisplay;