/**
 * File: PatientStatusSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Button, Box } from '@mui/material';
import { CheckCircle, Cancel } from '@mui/icons-material';
import { PatientStatusForm } from '@/features/patient-records/components/sections/forms/PatientStatusForm';
import { PatientStatusView } from '@/features/patient-records/components/sections/views/PatientStatusView';
import { ThemedSection } from './ThemedSection';
import type { PatientProfile, DischargeReason, ISO8601Date } from '@/domain/patient';

interface PatientStatusSectionProps {
  patient: PatientProfile;
  onUpdateStatus: (updates: {
    status: PatientProfile['status'];
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }) => Promise<void>;
  isUpdating: boolean;
  className?: string;
}

export const PatientStatusSection: React.FC<PatientStatusSectionProps> = ({
  patient,
  onUpdateStatus,
  isUpdating,
  className
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localPatient, setLocalPatient] = useState<PatientProfile>(patient);
  const sectionType = 'status';

  // Update local patient when prop changes
  useEffect(() => {
    setLocalPatient(patient);
  }, [patient]);

  // Wrapper for status updates to update local state
  const handleUpdateStatus = async (updates: {
    status: PatientProfile['status'];
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }) => {
    try {
      // Update local state immediately for responsive UI
      setLocalPatient(prev => {
        const updatedPatient = {
          ...prev,
          status: updates.status
        };
        
        // Handle discharge explicitly for both cases
        if (updates.status === 'active') {
          // When setting to active, ensure discharge is completely removed
          delete updatedPatient.discharge;
        } else {
          // When setting to non-active, ensure discharge data is properly set
          updatedPatient.discharge = {
            ...(prev.discharge || {}),
            date: updates.discharge?.date as ISO8601Date || prev.discharge?.date || '' as ISO8601Date,
            reason: updates.discharge?.reason || prev.discharge?.reason || 'other',
            finalAssessment: {
              notes: updates.discharge?.notes || prev.discharge?.finalAssessment?.notes || ''
            }
          };
        }
        
        return updatedPatient;
      });
      
      // Call the actual update function
      await onUpdateStatus(updates);
      setIsEditing(false);
    } catch (error) {
      // If there's an error, revert to original state
      setLocalPatient(patient);
      console.error('Error updating status:', error);
    }
  };

  // Handle Cancel button click
  const handleCancel = () => {
    setLocalPatient(patient);
    setIsEditing(false);
  };

  return (
    <ThemedSection
      title="Patient Status"
      sectionType={sectionType}
      isEditing={isEditing}
      onEditToggle={setIsEditing}
      className={className}
      isCollapsible={false}
    >
      {isEditing ? (
        <Box sx={{ position: 'relative' }}>
          <Card 
            variant="outlined"
            sx={{ 
              position: 'relative',
              bgcolor: 'white',
              borderRadius: 2,
              borderColor: '#7c3aed',
              borderWidth: 2,
              zIndex: 10
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <PatientStatusForm
                patient={localPatient}
                onUpdateStatus={handleUpdateStatus}
                isUpdating={isUpdating}
                onCancel={handleCancel}
              />
              
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 1 }}>
                <Button
                  onClick={handleCancel}
                  disabled={isUpdating}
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
                  type="submit"
                  form="status-form"
                  disabled={isUpdating}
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
                  {isUpdating ? "Saving..." : "Save"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      ) : (
        <PatientStatusView patient={localPatient} />
      )}
    </ThemedSection>
  );
};