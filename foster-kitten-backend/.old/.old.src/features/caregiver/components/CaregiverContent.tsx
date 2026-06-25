/**
 * File: CaregiverContent.tsx
 * Path: src/features/caregiver/components
 */

import React, { useEffect } from 'react';
import { Loader2, UserCircle } from 'lucide-react';
import { CaregiverInfoSection } from '@/features/caregiver/components/sections/CaregiverInfoSection';
import { SaveStatus } from '@/components/common/ui/SaveStatus';
import { useCaregiverProfile } from '../hooks/useCaregiverProfile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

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
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <Card className="border-2 border-purple-200">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-semibold text-purple-800">Welcome to Your Caregiver Profile</CardTitle>
          <CardDescription className="text-gray-600">
            Please create your caregiver profile to personalize your experience. All information is optional.
            Adding information like your name, city, and state helps us tailor 
            resources to your location and makes it easier to keep track of your fostering journey.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center pb-6">
          <UserCircle className="h-20 w-20 text-purple-400 mb-4" />
          <Button 
            variant="purple"
            onClick={() => createProfile({ name: 'New Caregiver', email: '' })}
            size="lg"
          >
            Create My Profile
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-purple-800 mb-4">Caregiver Profile</h2>
      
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