/**
 * File: PatientStatusForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import { useState } from 'react';
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  GridLegacy as Grid,
  Alert,
  Button,
  Typography
} from '@mui/material';
import { createISO8601Date, DischargeReason, PatientProfile, PatientStatus } from '@/domain/patient';
import { format } from "date-fns";

interface PatientStatusFormProps {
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
  onCancel: () => void;
}

export const PatientStatusForm: React.FC<PatientStatusFormProps> = ({
  patient,
  onUpdateStatus,
  isUpdating,
  onCancel
}) => {
  const [status, setStatus] = useState<PatientStatus>(patient.status);
  const [dischargeDate, setDischargeDate] = useState<Date>(
    patient.discharge?.date ? new Date(patient.discharge.date) : new Date()
  );
  const [dischargeReason, setDischargeReason] = useState<DischargeReason>(
    patient.discharge?.reason || 'adopted'
  );
  const [notes, setNotes] = useState(patient.discharge?.finalAssessment?.notes || '');
  const [error, setError] = useState<string | null>(null);

  // Make all status options available regardless of current status
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'archived', label: 'Archived' }
  ];

  const reasonOptions = [
    { value: 'adopted', label: 'Adopted' },
    { value: 'transferred', label: 'Transferred' },
    { value: 'deceased', label: 'Deceased' },
    { value: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      const updates = {
        status,
        // Explicitly include discharge as undefined for active status
        discharge: status !== 'active' 
          ? {
              date: createISO8601Date(dischargeDate.toISOString()),
              reason: dischargeReason,
              finalAssessment: notes.trim() ? { notes: notes.trim() } : {} 
            }
          : undefined
      };
    
      await onUpdateStatus(updates);
      onCancel(); // Close the form after successful submission
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while updating status');
    }
  };

  // Common field styling
  const fieldSx = {
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#7c3aed',
      borderWidth: 2
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#6d28d9'
    },
    '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#7c3aed'
    },
    '& .MuiInputLabel-root': {
      color: '#7c3aed',
      fontWeight: 500
    }
  };

  return (
    <Grid container component="form" id="status-form" onSubmit={handleSubmit} sx={{ mt: 2 }} spacing={3}>
        {error && (
          <Grid item xs={12}>
            <Alert severity="error">
              {error}
            </Alert>
          </Grid>
        )}
        
        {/* Status Field */}
        <Grid item xs={12}>
            <FormControl fullWidth variant="outlined">
              <InputLabel sx={{ color: '#7c3aed', fontWeight: 500 }}>Status</InputLabel>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as PatientStatus)}
                disabled={isUpdating}
                label="Status"
                sx={fieldSx}
              >
                {statusOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
        </Grid>

        {status !== 'active' && (
          <>
            {/* Discharge Date Field */}
            <Grid item xs={12} md={6}>
                <TextField
                  label="Discharge Date"
                  type="date"
                  value={dischargeDate.toISOString().split('T')[0]}
                  onChange={(e) => setDischargeDate(new Date(e.target.value))}
                  disabled={isUpdating}
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  sx={fieldSx}
                />
            </Grid>

            {/* Discharge Reason Field */}
            <Grid item xs={12} md={6}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: '#7c3aed', fontWeight: 500 }}>Discharge Reason</InputLabel>
                  <Select
                    value={dischargeReason}
                    onChange={(e) => setDischargeReason(e.target.value as DischargeReason)}
                    disabled={isUpdating}
                    label="Discharge Reason"
                    sx={fieldSx}
                  >
                    {reasonOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
            </Grid>

            {/* Notes Field */}
            <Grid item xs={12}>
                <TextField
                  label="Notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  multiline
                  rows={4}
                  fullWidth
                  variant="outlined"
                  placeholder="Add discharge notes here..."
                  disabled={isUpdating}
                  sx={{
                    ...fieldSx,
                    '& .MuiOutlinedInput-root': {
                      minHeight: 100
                    }
                  }}
                />
            </Grid>
          </>
        )}
    </Grid>
  );
};