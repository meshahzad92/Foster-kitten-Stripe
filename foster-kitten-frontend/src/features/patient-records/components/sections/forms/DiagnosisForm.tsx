/**
 * File: DiagnosisForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import DiagnosisWizardController from './wizard/DiagnosisWizardController';

interface DiagnosisFormProps {
  patientId: string;
  initialValues?: any;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const DiagnosisForm: React.FC<DiagnosisFormProps> = (props) => {
  return <DiagnosisWizardController {...props} />;
};