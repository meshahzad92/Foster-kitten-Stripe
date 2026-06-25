/**
 * File: CaregiverInfoForm.tsx
 * Path: src/features/caregiver/components/sections/forms
 */

import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { CAREGIVER_CONSTANTS } from '@/domain/caregiver';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import { TextField, Typography, Box } from '@mui/material';

interface CaregiverInfoFormProps {
  profile: CaregiverProfileUI;
  onFieldUpdate: (updates: Partial<CaregiverProfileUI>) => void;
  isSaving: boolean;
}

interface FormValues {
  name: string;
  age?: number;
  city?: string;
  state?: string;
}

// Define the ref type
export type CaregiverInfoFormRef = {
  saveChanges: () => void;
};

export const CaregiverInfoForm = forwardRef<CaregiverInfoFormRef, CaregiverInfoFormProps>(({
  profile,
  onFieldUpdate,
  isSaving
}, ref) => {
  const [formValues, setFormValues] = useState<FormValues>({
    name: profile.name,
    age: profile.age,
    city: profile.location?.city,
    state: profile.location?.state
  });
  
  // Track form changes locally
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setFormValues({
      name: profile.name,
      age: profile.age,
      city: profile.location?.city,
      state: profile.location?.state
    });
    setHasChanges(false);
  }, [profile]);

  // Expose saveChanges method to parent component via ref
  useImperativeHandle(ref, () => ({
    saveChanges: () => {
      saveChanges();
    }
  }));

  // Form change handlers with proper event typing
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Name changed to:', e.target.value);
    setFormValues(prev => ({ ...prev, name: e.target.value }));
    setHasChanges(true);
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Age changed to:', e.target.value);
    const age = e.target.value ? parseInt(e.target.value, 10) : undefined;
    setFormValues(prev => ({ ...prev, age }));
    setHasChanges(true);
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('City changed to:', e.target.value);
    setFormValues(prev => ({ ...prev, city: e.target.value }));
    setHasChanges(true);
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('State changed to:', e.target.value);
    setFormValues(prev => ({ ...prev, state: e.target.value }));
    setHasChanges(true);
  };

  // We'll collect all changes and let the parent component decide when to save
  const saveChanges = () => {
    console.log('saveChanges called, hasChanges:', hasChanges);
    console.log('Current formValues:', formValues);
    console.log('Current profile:', profile);
    
    if (!hasChanges) return;
    
    const updates: Partial<CaregiverProfileUI> = {};
    
    // Only include fields that have changed
    if (formValues.name !== profile.name) {
      console.log(`Name changed from "${profile.name}" to "${formValues.name}"`);
      updates.name = formValues.name;
    }
    
    if (formValues.age !== profile.age) {
      console.log(`Age changed from ${profile.age} to ${formValues.age}`);
      updates.age = formValues.age;
    }
    
    const currentLocation = profile.location || {};
    if (formValues.city !== currentLocation.city || 
        formValues.state !== currentLocation.state) {
      console.log(`Location changed from ${currentLocation.city}, ${currentLocation.state} to ${formValues.city}, ${formValues.state}`);
      updates.location = {
        city: formValues.city,
        state: formValues.state
      };
    }
    
    console.log('Updates to send to parent:', updates);
    
    // Pass all collected changes to parent component
    if (Object.keys(updates).length > 0) {
      console.log('Calling onFieldUpdate with:', updates);
      onFieldUpdate(updates);
    } else {
      console.log('No changes to send');
    }
    
    setHasChanges(false);
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#7c3aed' }}>Name</Typography>
        <TextField
          id="name"
          value={formValues.name}
          onChange={handleNameChange}
          disabled={isSaving}
          required
          size="small"
          variant="outlined"
          fullWidth
          inputProps={{
            minLength: CAREGIVER_CONSTANTS.MIN_NAME_LENGTH,
            maxLength: CAREGIVER_CONSTANTS.MAX_NAME_LENGTH
          }}
        />
      </Box>

      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#7c3aed' }}>Age</Typography>
        <TextField
          id="age"
          type="number"
          value={formValues.age?.toString() || ''}
          onChange={handleAgeChange}
          disabled={isSaving}
          size="small"
          variant="outlined"
          fullWidth
          inputProps={{
            min: CAREGIVER_CONSTANTS.MIN_AGE,
            max: CAREGIVER_CONSTANTS.MAX_AGE
          }}
        />
      </Box>

      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#7c3aed' }}>City</Typography>
        <TextField
          id="city"
          value={formValues.city || ''}
          onChange={handleCityChange}
          disabled={isSaving}
          size="small"
          variant="outlined"
          fullWidth
        />
      </Box>

      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#7c3aed' }}>State</Typography>
        <TextField
          id="state"
          value={formValues.state || ''}
          onChange={handleStateChange}
          disabled={isSaving}
          size="small"
          variant="outlined"
          fullWidth
        />
      </Box>
    </Box>
  );
});

// Set display name for debugging
CaregiverInfoForm.displayName = 'CaregiverInfoForm';