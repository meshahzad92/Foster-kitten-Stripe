/**
 * File: CaregiverContent.tsx
 * Path: src/features/caregiver/components
 */

import React, { useEffect } from 'react';
import { AccountCircle } from '@mui/icons-material';
import { CircularProgress, Card, CardContent, CardHeader, Button, Typography, Box } from '@mui/material';
import { CaregiverInfoSection } from '@/features/caregiver/components/sections/CaregiverInfoSection';
import { SaveStatus } from '@/components/common/ui/SaveStatus';
import { useCaregiverProfile } from '../hooks/useCaregiverProfile';

export const CaregiverContent: React.FC = () => {
  const { 
    profile,
    isLoading,
    isSaving,
    error,
    loadProfile,
    updateProfile,
    createProfile
  } = useCaregiverProfile();

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <CircularProgress size={32} sx={{ color: '#a855f7' }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <Card 
        variant="outlined"
        sx={{
          borderWidth: 2,
          borderColor: '#e9d5ff'
        }}
      >
        <CardHeader 
          title={
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600, 
                color: '#7c3aed',
                textAlign: 'center'
              }}
            >
              Welcome to Your Caregiver Profile
            </Typography>
          }
          subheader={
            <Typography 
              variant="body2" 
              sx={{ 
                color: '#4b5563',
                textAlign: 'center',
                mt: 1
              }}
            >
              Please create your caregiver profile to personalize your experience. All information is optional.
              Adding information like your name, city, and state helps us tailor 
              resources to your location and makes it easier to keep track of your fostering journey.
            </Typography>
          }
          sx={{ textAlign: 'center' }}
        />
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pb: 3 }}>
          <AccountCircle sx={{ fontSize: 80, color: '#c084fc', mb: 2 }} />
          <Button 
            onClick={() => createProfile({ name: 'New Caregiver', email: '' })}
            size="large"
            variant="contained"
            sx={{
              borderRadius: '9999px',
              bgcolor: '#7c3aed',
              '&:hover': {
                bgcolor: '#6d28d9'
              },
              px: 4,
              py: 1.5
            }}
          >
            Create My Profile
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/*<h2 className="text-2xl font-semibold text-purple-800 mb-4">Caregiver Profile</h2>*/}
      
      <CaregiverInfoSection
        profile={profile}
        isSaving={isSaving}
        onFieldUpdate={updateProfile}
      />

      <div className="flex justify-end">
        <SaveStatus 
          status={isSaving ? 'saving' : error ? 'error' : 'idle'}
        />
      </div>
    </div>
  );
};