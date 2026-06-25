/**
 * File: useCaregiverProfile.ts
 * Path: src/features/caregiver/hooks
 */

// src/features/caregiver/hooks/useCaregiverProfile.ts

import { useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { caregiverService } from '@/api/services/caregiver/CaregiverService';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';

export const useCaregiverProfile = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<CaregiverProfileUI | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Load profile
  const loadProfile = useCallback(async () => {
    if (!currentUser?.uid) {
      console.error('useCaregiverProfile - No current user ID');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // Initialize the service first
      await caregiverService.initialize();
      
      const response = await caregiverService.getProfile(currentUser.uid);
      
      if (response.success) {
        // Explicitly handle the undefined case
        setProfile(response.data || null);
      } else if (response.error) {
        throw new Error(response.error.message);
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error('useCaregiverProfile - Error loading profile:', err);
      setError(err instanceof Error ? err : new Error('Failed to load profile'));
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.uid]);

  // Update profile - can handle multiple fields at once
  const updateProfile = useCallback(async (updates: Partial<CaregiverProfileUI>) => {
    if (!currentUser?.uid) {
      console.error('useCaregiverProfile - No current user ID for update');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      
      // Initialize the service first
      await caregiverService.initialize();
      
      const response = await caregiverService.updateProfile(currentUser.uid, updates);
      
      if (!response.success && response.error) {
        throw new Error(response.error.message);
      }
      
      // Update the local state optimistically
      setProfile(currentProfile => {
        if (!currentProfile) return null;
        
        // Apply all updates to the current profile
        return {
          ...currentProfile,
          ...updates,
          // Handle nested location object properly
          location: updates.location 
            ? { 
                ...currentProfile.location, 
                ...updates.location 
              } 
            : currentProfile.location
        };
      });
      
      // Still reload to ensure consistency with server
      await loadProfile();
    } catch (err) {
      console.error('useCaregiverProfile - Error updating profile:', err);
      setError(err instanceof Error ? err : new Error('Failed to update profile'));
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [currentUser?.uid, loadProfile]);

  // Create profile if it doesn't exist yet
  const createProfile = useCallback(async (data: Partial<CaregiverProfileUI>) => {
    if (!currentUser?.uid) {
      console.error('useCaregiverProfile - No current user ID for creation');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      
      // Initialize the service first
      await caregiverService.initialize();
      
      const response = await caregiverService.createProfile(currentUser.uid, data);
      
      if (response.success && response.data) {
        setProfile(response.data);
      } else if (response.error) {
        throw new Error(response.error.message);
      }
    } catch (err) {
      console.error('useCaregiverProfile - Error creating profile:', err);
      setError(err instanceof Error ? err : new Error('Failed to create profile'));
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [currentUser?.uid]);

  return {
    profile,
    isLoading,
    isSaving,
    error,
    loadProfile,
    updateProfile,
    createProfile
  };
};