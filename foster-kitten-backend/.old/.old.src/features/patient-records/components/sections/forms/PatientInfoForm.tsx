/**
 * File: PatientInfoForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React, { useState, useEffect } from 'react';
import { validateKittenDates } from '@/features/patient-records/utils/kittenDateValidation';
import type { PatientProfile, Sex } from '@/domain/patient';
import type { ISO8601Date } from '@/domain/shared/DateType';

// Import shadcn UI components
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import your custom DatePicker component
import DatePicker from '@/components/common/forms/DatePicker';

// Import form components from shadcn/ui
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Import zod and react-hook-form for validation
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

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
    <Form {...form}>
      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name Field */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter name" 
                    {...field} 
                    disabled={isSaving}
                    autoFocus={autoFocus === 'name'}
                    onBlur={() => {
                      if (field.value !== patient.name) {
                        handleFieldChange('name', field.value);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Date of Birth Field */}
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <div>
                    <DatePicker
                      label=""
                      date={field.value}
                      onSelect={(e) => {
                        field.onChange(e.target.value);
                        handleFieldChange('dateOfBirth', e.target.value);
                      }}
                      disabled={isSaving}
                      required
                      error={dateErrors.dateOfBirth}
                    />
                  </div>
                </FormControl>
                {dateErrors.dateOfBirth && (
                  <p className="text-sm font-medium text-destructive">
                    {dateErrors.dateOfBirth}
                  </p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Intake Date Field */}
          <FormField
            control={form.control}
            name="intakeDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Intake Date</FormLabel>
                <FormControl>
                  <div>
                    <DatePicker
                      label=""
                      date={field.value}
                      onSelect={(e) => {
                        field.onChange(e.target.value);
                        handleFieldChange('intakeDate', e.target.value);
                      }}
                      disabled={isSaving}
                      required
                      error={dateErrors.intakeDate}
                    />
                  </div>
                </FormControl>
                {dateErrors.intakeDate && (
                  <p className="text-sm font-medium text-destructive">
                    {dateErrors.intakeDate}
                  </p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Sex Dropdown */}
          <FormField
            control={form.control}
            name="sex"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sex</FormLabel>
                <Select
                  disabled={isSaving}
                  onValueChange={(value) => {
                    field.onChange(value);
                    handleFieldChange('sex', value);
                  }}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select sex" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Breed Field */}
          <FormField
            control={form.control}
            name="breed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Breed</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter breed (optional)" 
                    {...field} 
                    disabled={isSaving}
                    onBlur={() => {
                      if (field.value !== (patient.intake.initialAssessment.breed || '')) {
                        handleFieldChange('breed', field.value);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Notes Field - spans two columns */}
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Enter notes (optional)" 
                    {...field} 
                    rows={4}
                    disabled={isSaving}
                    onBlur={() => {
                      if (field.value !== (patient.intake.initialAssessment.notes || '')) {
                        handleFieldChange('notes', field.value);
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
};

export default PatientInfoForm;