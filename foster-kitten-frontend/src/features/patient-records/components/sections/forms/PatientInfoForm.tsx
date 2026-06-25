/**
 * File: PatientInfoForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React, { useState, useEffect } from 'react';
import { 
  TextField, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Box,
  GridLegacy as Grid,
  Typography,
  Alert
} from '@mui/material';
import { DatePickerLazy, LocalizationProvider, AdapterDateFns } from '@/components/common/date/DatePickerLazy';
import { validateKittenDates } from '@/features/patient-records/utils/kittenDateValidation';
import { createUTCDate, dateToString } from '@/utils/dates/dateUtils';
import type { PatientProfile, Sex } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';

// Import zod and react-hook-form for validation
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";

// Custom label component that includes the required asterisk inline
const RequiredLabel: React.FC<{ children: React.ReactNode; required?: boolean }> = ({ 
  children, 
  required = false 
}) => (
  <>
    {children}
    {required && <span style={{ color: '#d32f2f', marginLeft: '4px' }}>*</span>}
  </>
);

interface PatientInfoFormProps {
  patient: PatientProfile;
  onFieldUpdate: (field: keyof PatientProfile, value: unknown) => Promise<void>;
  isSaving: boolean;
  autoFocus?: 'name';
}

// Create a schema for form validation
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  intakeDate: z.string().min(1, "Intake date is required"),
  sex: z.enum(["male", "female", "unknown"], {
    required_error: "Sex is required",
  }),
  breed: z.string().optional(),
  notes: z.string().optional(),
});

export const PatientInfoForm: React.FC<PatientInfoFormProps> = ({
  patient,
  onFieldUpdate,
  isSaving,
  autoFocus
}) => {
  // Track validation errors from the validateKittenDates utility
  const [dateErrors, setDateErrors] = useState<{ 
    dateOfBirth?: string; 
    intakeDate?: string; 
  }>({});

  // Create form with react-hook-form and zod resolver
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: patient.name,
      dateOfBirth: patient.dateOfBirth as string,
      intakeDate: patient.intake.date as string,
      sex: patient.intake.initialAssessment.sex,
      breed: patient.intake.initialAssessment.breed || "",
      notes: patient.intake.initialAssessment.notes || "",
    },
  });

  // Watch form values to update when patient prop changes
  useEffect(() => {
    form.reset({
      name: patient.name,
      dateOfBirth: patient.dateOfBirth as string,
      intakeDate: patient.intake.date as string,
      sex: patient.intake.initialAssessment.sex,
      breed: patient.intake.initialAssessment.breed || "",
      notes: patient.intake.initialAssessment.notes || "",
    });
  }, [patient, form]);

  // Validate dates when they change
  useEffect(() => {
    const dateOfBirth = form.watch("dateOfBirth");
    const intakeDate = form.watch("intakeDate");
    
    if (dateOfBirth && intakeDate) {
      const validationResult = validateKittenDates(dateOfBirth, intakeDate);
      setDateErrors(validationResult);
    }
  }, [form.watch("dateOfBirth"), form.watch("intakeDate")]);

  // Handle field changes and update the backend
  const handleFieldChange = async (field: keyof z.infer<typeof formSchema>, value: any) => {
    switch (field) {
      case 'name':
        await onFieldUpdate('name', value);
        break;
      case 'dateOfBirth':
        // Check if date is valid before updating
        if (!dateErrors.dateOfBirth) {
          await onFieldUpdate('dateOfBirth', value as ISO8601Date);
        }
        break;
      case 'intakeDate':
        // Check if date is valid before updating
        if (!dateErrors.intakeDate) {
          await onFieldUpdate('intake', {
            ...patient.intake,
            date: value as ISO8601Date
          });
        }
        break;
      case 'sex':
        await onFieldUpdate('intake', {
          ...patient.intake,
          initialAssessment: {
            ...patient.intake.initialAssessment,
            sex: value as Sex
          }
        });
        break;
      case 'breed':
        await onFieldUpdate('intake', {
          ...patient.intake,
          initialAssessment: {
            ...patient.intake.initialAssessment,
            breed: value || undefined // Convert empty string to undefined
          }
        });
        break;
      case 'notes':
        await onFieldUpdate('intake', {
          ...patient.intake,
          initialAssessment: {
            ...patient.intake.initialAssessment,
            notes: value || undefined // Convert empty string to undefined
          }
        });
        break;
    }
  };

  return (
    <Grid container spacing={3}>
      {/* Name Field */}
      <Grid item xs={12} md={6}>
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Name *"
                placeholder="Enter name"
                disabled={isSaving}
                autoFocus={autoFocus === 'name'}
                fullWidth
                variant="outlined"
                error={!!error}
                helperText={error?.message}
                sx={{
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
                }}
                onBlur={() => {
                  if (field.value !== patient.name) {
                    handleFieldChange('name', field.value);
                  }
                }}
              />
            )}
          />
      </Grid>

      {/* Date of Birth Field */}
      <Grid item xs={12} md={6}>
          <Controller
            name="dateOfBirth"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <Box>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePickerLazy
                    label="Date of Birth *"
                    value={field.value ? createUTCDate(field.value) : null}
                    onChange={(newValue) => {
                      const isoString = newValue ? dateToString(newValue) : '';
                      field.onChange(isoString);
                      handleFieldChange('dateOfBirth', isoString);
                    }}
                    disabled={isSaving}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'outlined',
                        error: !!error || !!dateErrors.dateOfBirth,
                        helperText: error?.message || dateErrors.dateOfBirth,
                        sx: {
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
                        }
                      }
                    }}
                  />
                </LocalizationProvider>
              </Box>
            )}
          />
      </Grid>

      {/* Intake Date Field */}
      <Grid item xs={12} md={6}>
          <Controller
            name="intakeDate"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <Box>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePickerLazy
                    label="Intake Date *"
                    value={field.value ? createUTCDate(field.value) : null}
                    onChange={(newValue) => {
                      const isoString = newValue ? dateToString(newValue) : '';
                      field.onChange(isoString);
                      handleFieldChange('intakeDate', isoString);
                    }}
                    disabled={isSaving}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'outlined',
                        error: !!error || !!dateErrors.intakeDate,
                        helperText: error?.message || dateErrors.intakeDate,
                        sx: {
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
                        }
                      }
                    }}
                  />
                </LocalizationProvider>
              </Box>
            )}
          />
      </Grid>

      {/* Sex Dropdown */}
      <Grid item xs={12} md={6}>
          <Controller
            name="sex"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <FormControl fullWidth variant="outlined" error={!!error}>
                <InputLabel sx={{ color: '#7c3aed', fontWeight: 500 }}>
                  Sex *
                </InputLabel>
                <Select
                  {...field}
                  disabled={isSaving}
                  label="Sex *"
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    handleFieldChange('sex', e.target.value);
                  }}
                >
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="unknown">Unknown</MenuItem>
                </Select>
                {error && (
                  <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5 }}>
                    {error.message}
                  </Typography>
                )}
              </FormControl>
            )}
          />
      </Grid>

      {/* Breed Field */}
      <Grid item xs={12} md={6}>
          <Controller
            name="breed"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Breed"
                placeholder="Enter breed (optional)"
                disabled={isSaving}
                fullWidth
                variant="outlined"
                error={!!error}
                helperText={error?.message}
                sx={{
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
                }}
                onBlur={() => {
                  if (field.value !== (patient.intake.initialAssessment.breed || '')) {
                    handleFieldChange('breed', field.value);
                  }
                }}
              />
            )}
          />
      </Grid>

      {/* Notes Field - spans two columns */}
      <Grid item xs={12}>
          <Controller
            name="notes"
            control={form.control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Notes"
                placeholder="Enter notes (optional)"
                disabled={isSaving}
                fullWidth
                multiline
                rows={4}
                variant="outlined"
                error={!!error}
                helperText={error?.message}
                sx={{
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
                  },
                  '& .MuiOutlinedInput-root': {
                    minHeight: 100
                  }
                }}
                onBlur={() => {
                  if (field.value !== (patient.intake.initialAssessment.notes || '')) {
                    handleFieldChange('notes', field.value);
                  }
                }}
              />
            )}
          />
      </Grid>
    </Grid>
  );
};

export default PatientInfoForm;