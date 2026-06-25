/**
 * File: DiagnosisWizardController.tsx
 * Path: src/features/patient-records/components/sections/forms/wizard
 */

import React, { useState, useEffect, forwardRef } from 'react';
import {
  Dialog,
  DialogContent,
  Slide,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box
} from '@mui/material';
import type { SlideProps } from '@mui/material/Slide';
import { ArrowBack, MedicalServices } from '@mui/icons-material';
import DiagnosisSelectionScreen from './DiagnosisSelectionScreen';
import DiagnosisSeverityScreen from './DiagnosisSeverityScreen';
import DiagnosisDateScreen from './DiagnosisDateScreen';
import DiagnosisCausesScreen from './DiagnosisCausesScreen';
import DiagnosisSymptomsScreen from './DiagnosisSymptomsScreen';
import DiagnosisNotesScreen from './DiagnosisNotesScreen';
import DiagnosisVetScreen from './DiagnosisVetScreen';
import { DiagnosisCategory, DiagnosisSeverity, DiagnosisStatus, DIAGNOSES } from '@/domain/diagnosis';

// Slide transition for full-screen modal
const Transition = forwardRef<HTMLDivElement, SlideProps>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type WizardStep = 
  | 'diagnosis-selection'
  | 'severity-rating'
  | 'date-selection'
  | 'causes-selection'
  | 'symptoms-selection'
  | 'notes'
  | 'veterinarian'
  | 'complete';

interface DiagnosisFormData {
  name: string;
  category: DiagnosisCategory;
  severity: DiagnosisSeverity;
  status: DiagnosisStatus;
  diagnosisDate: string;
  resolutionDate?: string;
  veterinarianName: string;
  notes: string;
  symptoms: { description: string }[];
  possibleCauses: string[];
  secondaryCategories?: string[];
}

interface DiagnosisWizardControllerProps {
  patientId: string;
  initialValues?: Partial<DiagnosisFormData>;
  onSubmit: (data: DiagnosisFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  isOpen?: boolean;
}

const DiagnosisWizardController: React.FC<DiagnosisWizardControllerProps> = ({
  patientId,
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>('diagnosis-selection');
  const [formData, setFormData] = useState<DiagnosisFormData>({
    name: initialValues?.name || '',
    category: initialValues?.category || DiagnosisCategory.OTHER,
    severity: initialValues?.severity || DiagnosisSeverity.MILD,
    status: initialValues?.status || DiagnosisStatus.ACTIVE,
    diagnosisDate: initialValues?.diagnosisDate || new Date().toISOString().split('T')[0],
    resolutionDate: initialValues?.resolutionDate || '',
    veterinarianName: initialValues?.veterinarianName || '',
    notes: initialValues?.notes || '',
    symptoms: initialValues?.symptoms || [],
    possibleCauses: initialValues?.possibleCauses || [],
    secondaryCategories: initialValues?.secondaryCategories || []
  });

  // Initialize step based on existing data
  useEffect(() => {
    if (formData.name) {
      setCurrentStep('severity-rating');
    } else {
      setCurrentStep('diagnosis-selection');
    }
  }, []);

  // Handle diagnosis selection
  const handleDiagnosisSelect = (diagnosisName: string) => {
    // Find matching diagnosis from constants
    const selectedDiagnosis = Object.values(DIAGNOSES).find(d => d.name === diagnosisName);
    
    const updatedData = {
      ...formData,
      name: diagnosisName,
      category: selectedDiagnosis?.category || DiagnosisCategory.OTHER,
      secondaryCategories: selectedDiagnosis && 'secondaryCategories' in selectedDiagnosis && selectedDiagnosis.secondaryCategories 
        ? [...selectedDiagnosis.secondaryCategories] 
        : []
    };
    
    setFormData(updatedData);
    setCurrentStep('severity-rating');
  };

  // Handle severity selection
  const handleSeveritySelect = (severity: DiagnosisSeverity) => {
    setFormData({ ...formData, severity });
    setCurrentStep('date-selection');
  };

  // Handle date change
  const handleDateChange = (date: string) => {
    setFormData({ ...formData, diagnosisDate: date });
  };

  // Handle date continue
  const handleDateContinue = () => {
    setCurrentStep('causes-selection');
  };

  // Handle causes change
  const handleCausesChange = (causes: string[]) => {
    setFormData({ ...formData, possibleCauses: causes });
  };

  // Handle causes continue
  const handleCausesContinue = () => {
    setCurrentStep('symptoms-selection');
  };

  // Handle symptoms change
  const handleSymptomsChange = (symptoms: string[]) => {
    const symptomObjects = symptoms.map(symptom => ({ description: symptom }));
    setFormData({ ...formData, symptoms: symptomObjects });
  };

  // Handle symptoms continue
  const handleSymptomsContinue = () => {
    setCurrentStep('notes');
  };

  // Handle notes change
  const handleNotesChange = (notes: string) => {
    setFormData({ ...formData, notes });
  };

  // Handle notes continue
  const handleNotesContinue = () => {
    setCurrentStep('veterinarian');
  };

  // Handle veterinarian change
  const handleVeterinarianChange = (name: string) => {
    setFormData({ ...formData, veterinarianName: name });
  };

  // Handle save
  const handleSave = async () => {
    const finalData = {
      ...formData,
      patientId
    };
    await onSubmit(finalData);
  };

  // Handle back navigation
  const handleBackToSelection = () => {
    setCurrentStep('diagnosis-selection');
  };

  // Get current symptoms as string array for symptoms screen
  const getCurrentSymptoms = () => {
    return formData.symptoms.map(s => s.description);
  };

  // Render current step
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'diagnosis-selection':
        return (
          <DiagnosisSelectionScreen
            selectedDiagnosis={formData.name}
            onDiagnosisSelect={handleDiagnosisSelect}
            onCancel={onCancel} // Pass cancel handler to screen
            disabled={isSubmitting}
          />
        );

      case 'severity-rating':
        return (
          <DiagnosisSeverityScreen
            diagnosisName={formData.name}
            selectedSeverity={formData.severity}
            onSeveritySelect={handleSeveritySelect}
            onBack={handleBackToSelection}
            disabled={isSubmitting}
          />
        );

      case 'date-selection':
        return (
          <DiagnosisDateScreen
            diagnosisName={formData.name}
            selectedDate={formData.diagnosisDate}
            onDateChange={handleDateChange}
            onContinue={handleDateContinue}
            disabled={isSubmitting}
          />
        );

      case 'causes-selection':
        return (
          <DiagnosisCausesScreen
            diagnosisName={formData.name}
            selectedCauses={formData.possibleCauses}
            onCausesChange={handleCausesChange}
            onContinue={handleCausesContinue}
            disabled={isSubmitting}
          />
        );

      case 'symptoms-selection':
        return (
          <DiagnosisSymptomsScreen
            diagnosisName={formData.name}
            selectedSymptoms={getCurrentSymptoms()}
            onSymptomsChange={handleSymptomsChange}
            onContinue={handleSymptomsContinue}
            disabled={isSubmitting}
          />
        );

      case 'notes':
        return (
          <DiagnosisNotesScreen
            diagnosisName={formData.name}
            notes={formData.notes}
            onNotesChange={handleNotesChange}
            onContinue={handleNotesContinue}
            disabled={isSubmitting}
          />
        );

      case 'veterinarian':
        return (
          <DiagnosisVetScreen
            diagnosisName={formData.name}
            veterinarianName={formData.veterinarianName}
            onVeterinarianChange={handleVeterinarianChange}
            onSave={handleSave}
            onSkip={handleSave}
            disabled={isSubmitting}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Dialog
      open={true} // Always open when component is rendered
      onClose={onCancel}
      fullScreen
      TransitionComponent={Transition}
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #fef7ff 0%, #faf5ff 100%)',
        }
      }}
    >
      {/* Modal Header with Close Button */}
      <AppBar position="relative" elevation={0} sx={{ 
        background: 'linear-gradient(135deg, #9333ea, #a855f7)',
        color: 'white'
      }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onCancel}
            aria-label="close"
            sx={{ mr: 2 }}
          >
            <ArrowBack />
          </IconButton>
          <MedicalServices sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Diagnosis Entry
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            {formData.name || 'Select Diagnosis'}
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Modal Content */}
      <DialogContent sx={{ 
        p: 0, 
        display: 'flex', 
        flexDirection: 'column', 
        height: 'calc(100vh - 64px)', // Subtract AppBar height
        overflow: 'hidden'
      }}>
        <Box sx={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto'
        }}>
          {renderCurrentStep()}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default DiagnosisWizardController;