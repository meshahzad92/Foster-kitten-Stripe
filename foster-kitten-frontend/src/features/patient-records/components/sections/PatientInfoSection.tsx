/**
 * File: PatientInfoSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, useEffect } from 'react';
import { Button, Box } from '@mui/material';
import { CheckCircle, Cancel } from '@mui/icons-material';
import { PatientInfoForm } from '@/features/patient-records/components/sections/forms/PatientInfoForm';
import { PatientInfoView } from '@/features/patient-records/components/sections/views/PatientInfoView';
import { ThemedSection } from './ThemedSection';
import type { PatientProfile } from '@/domain/patient';

interface PatientInfoSectionProps {
  patient: PatientProfile;
  isSaving: boolean;
  onFieldUpdate: (field: keyof PatientProfile, value: unknown) => Promise<void>;
  className?: string;
  initialEditMode?: boolean;
}

export const PatientInfoSection: React.FC<PatientInfoSectionProps> = ({
  patient,
  isSaving,
  onFieldUpdate,
  className,
  initialEditMode = false
}) => {
  const [isEditing, setIsEditing] = useState(initialEditMode || patient.id.valueOf().toString().startsWith('temp-'));
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);
  const sectionType = 'info';

  // Update local patient state when patient prop changes
  useEffect(() => {
    setLocalPatient(patient);
  }, [patient]);

  // Handle field updates to update local state immediately
  const handleFieldUpdate = async (field: keyof PatientProfile, value: unknown) => {
    // First update local state for immediate UI feedback
    setLocalPatient(prev => {
      if (field === 'name' || field === 'dateOfBirth') {
        return {
          ...prev,
          [field]: value
        };
      } else if (field === 'intake') {
        return {
          ...prev,
          intake: {
            ...prev.intake,
            ...(value as any)
          }
        };
      }
      return prev;
    });

    // Then update backend
    await onFieldUpdate(field, value);
  };

  // Handle Done button click
  const handleDoneClick = () => {
    setIsEditing(false);
  };

  // Handle Cancel button click
  const handleCancel = () => {
    setLocalPatient(patient);
    setIsEditing(false);
  };

  return (
    <ThemedSection
      title="Patient Information"
      sectionType={sectionType}
      isEditing={isEditing}
      onEditToggle={setIsEditing}
      className={className}
      isCollapsible={false}
    >
      {isEditing ? (
        <>
          <PatientInfoForm
            patient={localPatient}
            onFieldUpdate={handleFieldUpdate}
            isSaving={isSaving}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 1 }}>
            <Button
              onClick={handleCancel}
              disabled={isSaving}
              variant="outlined"
              startIcon={<Cancel />}
              sx={{
                borderRadius: 6,
                textTransform: 'none',
                borderColor: '#7c3aed',
                color: '#7c3aed',
                '&:hover': {
                  borderColor: '#6d28d9',
                  bgcolor: '#f3e8ff'
                }
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDoneClick}
              disabled={isSaving}
              variant="contained"
              startIcon={<CheckCircle />}
              sx={{
                borderRadius: 6,
                textTransform: 'none',
                bgcolor: '#7c3aed',
                '&:hover': {
                  bgcolor: '#6d28d9'
                }
              }}
            >
              Done
            </Button>
          </Box>
        </>
      ) : (
        <PatientInfoView patient={localPatient} />
      )}
    </ThemedSection>
  );
};