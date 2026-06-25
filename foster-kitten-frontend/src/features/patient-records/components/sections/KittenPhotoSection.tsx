/**
 * File: KittenPhotoSectionSimple.tsx
 * Path: src/features/patient-records/components/sections
 * 
 * Simplified photo section component focusing on core functionality
 */

import React from 'react';
import { useSimplePhotoEditor } from '@/features/patient-records/hooks/useSimplePhotoEditor';
import { ThemedSection } from './ThemedSection';
import { getSectionClasses } from '@/lib/theme';
import { 
  Card, 
  CardContent, 
  Button, 
  Slider, 
  Box,
  CircularProgress
} from "@mui/material";
import { 
  Upload as UploadIcon, 
  Delete as DeleteIcon, 
  PhotoCamera as CameraIcon, 
  ImageOutlined as ImageOffIcon 
} from '@mui/icons-material';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { PhotoAdjustments } from '@/domain/patient/photo';

interface KittenPhotoSectionProps {
  patient: PatientProfile;
  isUploading: boolean;
  onPhotoUpdate: (file: File, adjustments?: PhotoAdjustments) => Promise<void>;
  onPhotoDelete: () => Promise<void>;
  onRefreshRequest?: (patientId: PatientId) => Promise<void>;
  theme?: string;
  className?: string;
}

export const KittenPhotoSection: React.FC<KittenPhotoSectionProps> = ({
  patient,
  isUploading,
  onPhotoUpdate,
  onPhotoDelete,
  onRefreshRequest,
  theme = 'indigo',
  className = ''
}) => {
  const sectionType = 'info' as const;
  const sectionClasses = getSectionClasses(sectionType);
  
  const {
    isEditing,
    setIsEditing,
    scale,
    isImageLoaded,
    imageError,
    fileInputRef,
    handleFileSelect,
    handleDeletePhoto,
    handleImageLoaded,
    handleImageError,
    handleScaleChange,
    handleScaleChangeEnd,
    handleUploadClick,
  } = useSimplePhotoEditor({
    patient,
    onPhotoUpdate,
    onPhotoDelete,
    onRefreshRequest: onRefreshRequest ? () => onRefreshRequest(patient.id) : undefined
  });

  const hasPhoto = !!patient.photo?.url;
  const isLoading = isUploading;

  return (
    <ThemedSection
      title="Kitten Photo"
      sectionType={sectionType}
      icon={<CameraIcon className={`h-5 w-5 ${sectionClasses.highlight}`} />}
      isEditing={isEditing}
      onEditToggle={setIsEditing}
      className={className}
      isCollapsible={false}
    >
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
      />

      <Card sx={{ position: 'relative', borderRadius: 2, boxShadow: 1, zIndex: 10, border: 'none' }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 2, sm: 3 }, width: '100%' }}>
              
              {/* Photo display */}
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Box 
                  sx={{
                    position: 'relative',
                    width: { xs: 256, md: 320 },
                    height: { xs: 256, md: 320 },
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: 4,
                    borderColor: 'primary.main',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {hasPhoto && !imageError ? (
                    <>
                      <Box
                        component="img"
                        src={patient.photo?.url || ''}
                        alt={`${patient.name}'s photo`}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transform: `scale(${scale})`,
                          transformOrigin: 'center',
                          userSelect: 'none'
                        }}
                        onLoad={handleImageLoaded}
                        onError={handleImageError}
                        draggable={false}
                      />
                      {!isImageLoaded && (
                        <Box sx={{ 
                          position: 'absolute', 
                          inset: 0, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          backgroundColor: 'grey.100' 
                        }}>
                          <CircularProgress size={32} />
                        </Box>
                      )}
                    </>
                  ) : (
                    <Box sx={{ 
                      width: '100%', 
                      height: '100%', 
                      backgroundColor: 'grey.50', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      <ImageOffIcon sx={{ fontSize: 64, color: 'grey.400' }} />
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Zoom slider */}
              {hasPhoto && !imageError && isEditing && (
                <Box sx={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box component="span" sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.secondary' }}>Zoom</Box>
                    <Box component="span" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{Math.round(scale * 100)}%</Box>
                  </Box>
                  <Slider
                    value={scale}
                    min={1}
                    max={3}
                    step={0.05}
                    onChange={(_, value) => handleScaleChange(value as number)}
                    onChangeCommitted={handleScaleChangeEnd}
                    disabled={isLoading}
                    sx={{ color: 'primary.main' }}
                  />
                </Box>
              )}
              
              {/* Action buttons */}
              {isEditing && (
                <Box sx={{ width: '100%', maxWidth: 384 }}>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                    <Button
                      onClick={handleUploadClick}
                      disabled={isLoading}
                      variant="contained"
                      startIcon={<UploadIcon />}
                      sx={{
                        flex: 1,
                        backgroundColor: 'primary.main',
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                    >
                      Upload Photo
                    </Button>
                    
                    {hasPhoto && (
                      <Button
                        onClick={handleDeletePhoto}
                        disabled={isLoading}
                        variant="outlined"
                        startIcon={<DeleteIcon />}
                        color="error"
                        sx={{
                          '&:hover': {
                            backgroundColor: 'error.light',
                            opacity: 0.1
                          }
                        }}
                      >
                        Delete
                      </Button>
                    )}
                  </Box>
                </Box>
              )}
              
              {/* Error message */}
              {imageError && (
                <Box sx={{ 
                  mt: 2, 
                  p: 1.5, 
                  backgroundColor: 'grey.50', 
                  border: 1, 
                  borderColor: 'grey.200', 
                  borderRadius: 1 
                }}>
                  <Box component="p" sx={{ fontSize: '0.875rem', color: 'grey.600', textAlign: 'center', m: 0 }}>
                    Unable to load photo. Please check your internet connection or try uploading a new photo.
                  </Box>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
    </ThemedSection>
  );
};

export default KittenPhotoSection;