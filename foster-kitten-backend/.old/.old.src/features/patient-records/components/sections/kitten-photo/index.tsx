/**
 * File: index.tsx
 * Path: src/features/patient-records/components/sections/kitten-photo
 */

// src/features/patient-records/components/sections/kitten-photo/index.tsx
import React from 'react';
import { StandardSection } from '@/components/common/layout/StandardSection';
import PhotoDisplay from './PhotoDisplay';
import CameraInterface from './CameraInterface';
import Controls from './Controls';
import CollapsedContent from './CollapsedContent';
import LoadingIndicator from './LoadingIndicator';
import usePhotoEditor from './usePhotoEditor';
import type { KittenPhotoSectionProps } from './types';

export const KittenPhotoSection: React.FC<KittenPhotoSectionProps> = ({
  patient,
  isUploading,
  onPhotoUpdate,
  onPhotoDelete,
  onRefreshRequest,
  theme = 'purple',
  defaultExpanded = true,
  className = ''
}) => {
  const {
    // State
    isEditing,
    setIsEditing,
    showCamera,
    scale,
    position,
    adjustmentsLoaded,
    isImageLoaded,
    imageError,
    isDragging,
    
    // Refs
    fileInputRef,
    videoRef,
    canvasRef,
    containerRef,
    
    // Handlers
    handleDoneEditing,
    handleFileSelect,
    handleDeletePhoto,
    handleImageLoaded,
    handleImageError,
    startCamera,
    stopCamera,
    capturePhoto,
    handleMouseDown,
    handleMouseMove,
    handleDragEnd,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleScaleChange,
    handleScaleChangeEnd,
    handleUploadClick
  } = usePhotoEditor({
    patient,
    isUploading,
    onPhotoUpdate,
    onPhotoDelete,
    onRefreshRequest,
    defaultExpanded
  });

  return (
    <div ref={containerRef}>
      <StandardSection
        title="Kitten Photo"
        isEditing={isEditing}
        onEditToggle={setIsEditing}
        theme={theme}
        defaultExpanded={defaultExpanded}
        className={className}
        collapsedContent={<CollapsedContent patient={patient} imageError={imageError} />}
      >
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
        />

        {/* Hidden canvas for camera capture */}
        <canvas ref={canvasRef} className="hidden" />

        <div className="rounded-lg border-2 border-[#a3e0c6] bg-white p-4">
          <div className="flex flex-col items-center space-y-6">
            <PhotoDisplay 
              patient={patient}
              scale={scale}
              position={position}
              isEditing={isEditing}
              isImageLoaded={isImageLoaded}
              adjustmentsLoaded={adjustmentsLoaded}
              imageError={imageError}
              isDragging={isDragging}
              localPhotoUrl={patient.photo?.url || null}
              photoDeleted={!patient.photo?.url}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onImageLoad={handleImageLoaded}
              onImageError={handleImageError}
            />

            {showCamera && (
              <CameraInterface 
                videoRef={videoRef}
                onCapture={capturePhoto}
                onCancel={stopCamera}
              />
            )}

            <Controls 
              isEditing={isEditing}
              isUploading={isUploading}
              hasPhoto={!!patient.photo?.url}
              hasError={imageError}
              scale={scale}
              onScaleChange={handleScaleChange}
              onScaleChangeEnd={handleScaleChangeEnd}
              onUploadClick={handleUploadClick}
              onCameraClick={startCamera}
              onDeleteClick={handleDeletePhoto}
              onDoneClick={handleDoneEditing}
            />
            
            <LoadingIndicator isUploading={isUploading} />
          </div>
        </div>
      </StandardSection>
    </div>
  );
};

export default KittenPhotoSection;