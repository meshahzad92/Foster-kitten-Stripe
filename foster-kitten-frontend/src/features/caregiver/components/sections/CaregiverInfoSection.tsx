/**
 * File: CaregiverInfoSection.tsx
 * Path: src/features/caregiver/components/sections
 */

import React, { useState } from 'react';
import { Card, CardContent, CardActions, CardHeader, IconButton, Typography, Box } from '@mui/material';
import { Button } from '@mui/material';
import { CaregiverInfoForm } from '@/features/caregiver/components/sections/forms/CaregiverInfoForm';
import { CaregiverInfoView } from '@/features/caregiver/components/sections/views/CaregiverInfoView';
import { CheckCircle, Edit, Close, AccountCircle } from '@mui/icons-material';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import { useSubscription } from '../../../subscriptions/hooks/useSubscription';
import { useNavigate } from 'react-router-dom';

// Define PhotoAdjustments type similar to PatientInfoSection
type PhotoAdjustments = {
  scale: number;
  position: { x: number; y: number };
};

interface CaregiverInfoSectionProps {
  profile: CaregiverProfileUI;
  isSaving: boolean;
  onFieldUpdate: (updates: Partial<CaregiverProfileUI>) => void;
}

export const CaregiverInfoSection: React.FC<CaregiverInfoSectionProps> = ({
  profile,
  isSaving,
  onFieldUpdate
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<{ saveChanges: () => void }>(null);

  const { status } = useSubscription();
  const navigate = useNavigate();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePhotoUpdate(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Photo update directly saves because it's a complex process
  const handlePhotoUpdate = async (file: File, adjustments?: PhotoAdjustments) => {
    setIsUploading(true);
    try {
      // Example implementation - replace with actual photo upload logic
      const photoData = {
        url: URL.createObjectURL(file),
        path: `caregivers/${profile.id}/photos/${file.name}`,
        uploadedAt: new Date().toISOString().split('T')[0],
        adjustments
      };

      onFieldUpdate({ photo: photoData });
    } catch (error) {
      console.error('Error uploading photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Placeholder for photo delete - implement actual photo delete logic
  const handlePhotoDelete = async () => {
    setIsUploading(true);
    try {
      onFieldUpdate({ photo: undefined });
    } catch (error) {
      console.error('Error deleting photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Field changes go directly to the onFieldUpdate when Done is clicked
  const handleFieldChanges = (updates: Partial<CaregiverProfileUI>) => {
    console.log('Form changes saved to parent:', updates);
    onFieldUpdate(updates);
  };

  // Save changes to backend when "Done" is clicked
  const handleDoneClick = () => {
    console.log('handleDoneClick called');
    if( status !== 'active') {
      console.error('Subscription is not active. Cannot save changes.');
      navigate('/subscription');
      return;
    }
    if (formRef.current) {
      console.log('Calling saveChanges on form');
      formRef.current.saveChanges();
    }
    // Exit edit mode
    setIsEditing(false);
  };


  // Cancel editing without saving changes
  const handleCancelClick = () => {
    setIsEditing(false);
  };

  return (
    <Card 
      variant="outlined"
      sx={{
        borderWidth: 2,
        borderColor: '#e9d5ff',
        boxShadow: 1,
        overflow: 'hidden'
      }}
    >
      <CardHeader 
        title={
          <Typography variant="h6" sx={{ fontWeight: 500, color: '#7c3aed' }}>
            Caregiver Information
          </Typography>
        }
        action={
          <IconButton
            onClick={() => setIsEditing(!isEditing)}
            size="small"
            sx={{
              color: '#7c3aed',
              bgcolor: 'transparent',
              '&:hover': {
                bgcolor: '#e9d5ff'
              },
              borderRadius: '50%',
              p: 1
            }}
          >
            {isEditing ? (
              <Close sx={{ fontSize: 16 }} />
            ) : (
              <Edit sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        }
        sx={{
          bgcolor: '#f3e8ff',
          borderBottom: '1px solid #e9d5ff'
        }}
      />

      <CardContent sx={{ p: 2 }}>
        {/* Photo placeholder - could be implemented later */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Box sx={{ 
            height: 96, 
            width: 96, 
            borderRadius: '50%', 
            bgcolor: '#f3e8ff', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <AccountCircle sx={{ fontSize: 64, color: '#a855f7' }} />
          </Box>
        </Box>

        {isEditing ? (
          <CaregiverInfoForm
            profile={profile}
            onFieldUpdate={handleFieldChanges}
            isSaving={isSaving}
            ref={formRef}
          />
        ) : (
          <CaregiverInfoView profile={profile} />
        )}
      </CardContent>

      {isEditing && (
        <CardActions sx={{ 
          justifyContent: 'flex-end', 
          gap: 1.5, 
          bgcolor: '#faf7ff', 
          borderTop: '1px solid #e9d5ff', 
          py: 1.5 
        }}>
          <Button
            variant="outlined"
            onClick={handleCancelClick}
            disabled={isSaving}
            sx={{
              borderRadius: '9999px',
              borderColor: '#d1d5db',
              color: 'text.secondary',
              '&:hover': {
                borderColor: '#9ca3af',
                bgcolor: '#f9fafb'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDoneClick}
            disabled={isSaving}
            variant="contained"
            startIcon={<CheckCircle sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: '9999px',
              bgcolor: '#7c3aed',
              '&:hover': {
                bgcolor: '#6d28d9'
              },
              color: 'white'
            }}
          >
            Done
          </Button>
        </CardActions>
      )}
    </Card>
  );
};