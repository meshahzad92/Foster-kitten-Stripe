/**
 * File: NewPatientRecord.tsx
 * Path: src/features/patient-records/components
 */

// src/features/patient-records/components/NewPatientRecord.tsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Alert,
  AlertTitle,
  Stack,
  Container
} from '@mui/material';
import {
  Warning as AlertCircleIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { PatientInfoSection } from "./sections/PatientInfoSection";
import { SaveStatus } from "@/components/common/ui/SaveStatus";
import { useNewPatient } from "@features/patient-records/hooks/useNewPatient";
import { usePhotoUpload } from "../hooks/usePhotoUpload";
import type { PatientProfile } from "@/domain/patient";
import { useSubscription } from "@/features/subscriptions/hooks/useSubscription";

export const NewPatientRecord: React.FC = () => {
  const navigate = useNavigate();
  const { patient, updatePatient, savePatient, isSaving, error } =
    useNewPatient();

  const { isUploading, uploadPhoto, deletePhoto } = usePhotoUpload(patient?.id);

  const { status } = useSubscription();

  const handlePhotoUpdate = async (
    file: File,
    adjustments?: { scale: number; position: { x: number; y: number } }
  ) => {
    if (!patient?.id) return;
    await uploadPhoto(file, adjustments);
  };

  const handlePhotoDelete = async () => {
    if (!patient?.id) return;
    await deletePhoto();
  };

  const handleFieldUpdate = async (
    field: keyof PatientProfile,
    value: unknown
  ) => {
    await updatePatient({ [field]: value });
  };

  const handleSave = async () => {
    if (status !== "active") {
      console.error("Subscription is not active. Cannot save patient record.");
      //add popup logic to suggest subscription
      navigate("/subscription");
      return;
    }
    const savedPatient = await savePatient();
    if (savedPatient) {
      navigate(`/patients/records/${savedPatient.id}`);
    }
  };

  // Clear any selected patient when mounting
  useEffect(() => {
    const header = document.querySelector("top-header") as HTMLElement;
    if (header) {
      const event = new CustomEvent("clearPatientSelection");
      header.dispatchEvent(event);
    }
  }, []);

  if (!patient) return null;

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        {error && (
          <Alert 
            severity="error" 
            icon={<AlertCircleIcon />}
            sx={{
              bgcolor: '#fef2f2',
              border: '1px solid #fca5a5',
              '& .MuiAlert-icon': {
                color: '#dc2626'
              }
            }}
          >
            <AlertTitle>Error</AlertTitle>
            {error.message}
          </Alert>
        )}

        <PatientInfoSection
          patient={patient}
          //isUploading={isUploading}
          //onPhotoUpdate={handlePhotoUpdate}
          //onPhotoDelete={handlePhotoDelete}
          onFieldUpdate={handleFieldUpdate}
          isSaving={isSaving}
          initialEditMode={true}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button
            onClick={() => navigate(-1)}
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            disabled={isSaving}
            sx={{
              borderColor: '#7c3aed',
              color: '#7c3aed',
              '&:hover': {
                borderColor: '#6d28d9',
                bgcolor: '#faf5ff'
              },
              '&:disabled': {
                borderColor: '#d1d5db',
                color: '#9ca3af'
              }
            }}
          >
            Cancel
          </Button>

          <Stack direction="row" spacing={2} alignItems="center">
            <SaveStatus
              status={
                isSaving || isUploading ? "saving" : error ? "error" : "idle"
              }
            />

            <Button
              onClick={handleSave}
              variant="contained"
              disabled={isSaving || isUploading}
              sx={{
                bgcolor: '#7c3aed',
                '&:hover': {
                  bgcolor: '#6d28d9'
                },
                '&:disabled': {
                  bgcolor: '#d1d5db',
                  color: '#9ca3af'
                }
              }}
            >
              Create Kitten Record
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
};
