/**
 * File: UriEntryFlowController.tsx
 * Path: src/features/progress/components/uri
 */

import React, { useState, useEffect, useCallback, forwardRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  List,
  ListItem,
  ListItemText,
  Slide,
  AppBar,
  Toolbar,
  IconButton
} from '@mui/material';
import DeleteConfirmDialog from '@/components/common/dialogs/DeleteConfirmDialog';
import type { SlideProps } from '@mui/material/Slide';
import { Add, Info, ArrowBack, Thermostat } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import { createUTCDate, dateToString } from '@/utils/dates/dateUtils';
import UriSeverityRatingScreen from './UriSeverityRatingScreen';
import UriAddAnotherSymptomScreen from './UriAddAnotherSymptomScreen';
import UriNotesScreen from './UriNotesScreen';
import { TextField, Paper } from '@mui/material';
import type { 
  UriEntryUI, 
  UriSymptomAssessmentUI,
  UIDateString 
} from '@/types/core/progress';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import { 
  calculateHighestScore, 
  determineCareRecommendation 
} from '@/domain/progress/uri/entry';
import { getSymptomLabel } from '@/features/progress/utils/uri/uriUtils';

// Slide transition for full-screen modal
const Transition = forwardRef<HTMLDivElement, SlideProps>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type FlowStep = 
  | 'symptom-selection'
  | 'severity-rating' 
  | 'add-another'
  | 'notes'
  | 'complete';

interface UriEntryFlowControllerProps {
  entry: UriEntryUI;
  isEditing: boolean;
  onUpdate: (updates: Partial<UriEntryUI>) => void;
  onDelete: () => void;
  patientBirthDate: string;
  previousEntries?: UriEntryUI[];
  onStartEdit?: () => void;
  onFinishEdit?: () => void;
  isDeleting?: boolean;
}

const UriEntryFlowController: React.FC<UriEntryFlowControllerProps> = ({
  entry,
  isEditing,
  onUpdate,
  onDelete,
  patientBirthDate,
  previousEntries = [],
  onStartEdit,
  onFinishEdit,
  isDeleting = false
}) => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('symptom-selection');
  const [localState, setLocalState] = useState({
    date: entry.date,
    time: entry.time,
    symptoms: entry.symptoms || [],
    notes: entry.notes || '',
    highestScore: entry.highestScore,
    careRecommendation: entry.careRecommendation
  });
  
  const [currentSymptomType, setCurrentSymptomType] = useState<UriSymptomType | null>(null);
  const [showSymptomSelector, setShowSymptomSelector] = useState(false);
  
  // Delete confirmation dialog state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // Get available symptom types that haven't been selected yet
  const availableSymptomTypes = Object.keys(URI_SYMPTOMS) as UriSymptomType[];
  const unusedSymptomTypes = availableSymptomTypes.filter(
    type => !localState.symptoms.some(s => s.symptomType === type)
  );

  // Initialize flow based on existing symptoms
  useEffect(() => {
    if (localState.symptoms.length === 0) {
      setCurrentStep('symptom-selection');
    } else {
      setCurrentStep('add-another');
    }
  }, []);

  // Calculate highest score and care recommendation when symptoms change
  useEffect(() => {
    if (localState.symptoms.length > 0) {
      const highestScore = calculateHighestScore(localState.symptoms as any);
      const careRecommendation = determineCareRecommendation(highestScore);
      
      setLocalState(prev => ({
        ...prev,
        highestScore,
        careRecommendation
      }));
      
      // Don't call onUpdate here - only update local state during wizard
    }
  }, [localState.symptoms]);

  // Update local state when entry prop changes
  useEffect(() => {
    const newState = {
      date: entry.date,
      time: entry.time,
      symptoms: entry.symptoms || [],
      notes: entry.notes || '',
      highestScore: entry.highestScore,
      careRecommendation: entry.careRecommendation
    };
    
    setLocalState(newState);
  }, [entry]);

  // Handle date and time changes
  const handleDateTimeUpdate = useCallback((updates: { date?: UIDateString; time?: string }) => {
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
    
    // Don't save during wizard - only update local state
  }, [localState]);

  // Handle symptom selection from modal
  const handleSymptomSelection = (symptomType: UriSymptomType) => {
    setCurrentSymptomType(symptomType);
    setShowSymptomSelector(false);
    setCurrentStep('severity-rating');
  };

  // Handle severity score selection
  const handleScoreSelection = (score: UriSeverityScore) => {
    if (!currentSymptomType) return;
    
    const updatedSymptoms = [
      ...localState.symptoms,
      { symptomType: currentSymptomType, score, notes: '' }
    ];
    
    setLocalState(prev => ({
      ...prev,
      symptoms: updatedSymptoms
    }));
    
    // Don't save during wizard - only update local state
    
    setCurrentSymptomType(null);
    setCurrentStep('add-another');
  };

  // Handle adding another symptom
  const handleAddAnother = () => {
    setCurrentStep('symptom-selection');
  };

  // Handle continuing to notes
  const handleContinueToNotes = () => {
    setCurrentStep('notes');
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    setShowDeleteDialog(false);
    onDelete();
  };

  // Handle delete cancel
  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
  };

  // Handle delete action (show confirmation for existing entries)
  const handleDelete = () => {
    if (entry.isNew) {
      // For new entries, remove immediately
      onUpdate({ ...entry, isRemoved: true });
      if (onFinishEdit) {
        onFinishEdit();
      }
    } else {
      // For existing entries, show confirmation dialog
      setShowDeleteDialog(true);
    }
  };

  // Handle notes update
  const handleNotesChange = (notes: string) => {
    setLocalState(prev => ({
      ...prev,
      notes
    }));
    
    // Don't save during wizard - only update local state
  };

  // Handle completion - save all changes and finish
  const handleComplete = () => {
    // Save the complete entry
    onUpdate({
      type: 'uri',
      date: localState.date,
      time: localState.time,
      symptoms: localState.symptoms,
      notes: localState.notes,
      highestScore: localState.highestScore,
      careRecommendation: localState.careRecommendation,
      isNew: false // Mark as no longer new
    });
    
    if (onFinishEdit) {
      onFinishEdit();
    }
  };

  // Handle back navigation from severity rating
  const handleBackFromSeverity = () => {
    setCurrentSymptomType(null);
    if (localState.symptoms.length === 0) {
      setCurrentStep('symptom-selection');
    } else {
      setCurrentStep('add-another');
    }
  };

  // Handle removing a symptom
  const handleRemoveSymptom = useCallback((symptomTypeToRemove: UriSymptomType) => {
    const updatedSymptoms = localState.symptoms.filter(
      symptom => symptom.symptomType !== symptomTypeToRemove
    );
    
    setLocalState(prev => ({
      ...prev,
      symptoms: updatedSymptoms
    }));
    
    // Don't save during wizard - only update local state
    
    // If no symptoms left, go back to symptom selection
    if (updatedSymptoms.length === 0) {
      setCurrentStep('symptom-selection');
    }
  }, [localState]);

  // Render symptom selector modal
  const renderSymptomSelector = () => (
    <Dialog
      open={showSymptomSelector}
      onClose={() => setShowSymptomSelector(false)}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Select a Symptom
      </DialogTitle>
      
      <DialogContent>
        {unusedSymptomTypes.length === 0 ? (
          <Typography variant="body2" sx={{ textAlign: 'center', color: '#6b7280', py: 2 }}>
            All available symptoms have been added.
          </Typography>
        ) : (
          <Box sx={{ pt: 1 }}>
            {unusedSymptomTypes.map(symptomType => (
              <Button
                key={symptomType}
                variant="text"
                fullWidth
                onClick={() => handleSymptomSelection(symptomType)}
                sx={{
                  justifyContent: 'space-between',
                  textTransform: 'none',
                  py: 1.5,
                  px: 2,
                  mb: 1,
                  borderRadius: 2,
                  '&:hover': {
                    backgroundColor: '#eff6ff'
                  }
                }}
              >
                <Typography variant="body2" sx={{ textAlign: 'left' }}>
                  {getSymptomLabel(symptomType)}
                </Typography>
                <Info sx={{ color: '#9ca3af', fontSize: 18 }} />
              </Button>
            ))}
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button 
          onClick={() => setShowSymptomSelector(false)}
          variant="contained"
          sx={{
            backgroundColor: '#6b7280',
            color: 'white',
            '&:hover': { backgroundColor: '#4b5563' }
          }}
        >
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );

  // Render current step
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'symptom-selection':
        return (
          <Box sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center', flex: 1, overflow: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, color: '#1e40af' }}>
              Add URI Symptom
            </Typography>
            
            <Paper 
              elevation={1} 
              sx={{ 
                p: 2, 
                mb: 3, 
                borderRadius: 2
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <Box 
                  display="flex" 
                  gap={{ xs: 1, sm: 2 }}
                  flexDirection={{ xs: 'column', sm: 'row' }}
                >
                  <Box sx={{ flex: { xs: 1, sm: '1 1 60%' } }}>
                    <DatePicker
                      value={createUTCDate(localState.date)}
                      onChange={(newValue) => {
                        if (newValue) {
                          const dateString = dateToString(newValue);
                          handleDateTimeUpdate({ date: dateString as UIDateString });
                        }
                      }}
                      disabled={!isEditing}
                      slotProps={{
                        textField: {
                          variant: 'outlined',
                          size: 'small',
                          fullWidth: true,
                          sx: {
                            '& .MuiInputBase-input': {
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                              padding: { xs: '8px 12px', sm: '8.5px 14px' }
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#2563eb'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#1e40af'
                            }
                          }
                        }
                      }}
                    />
                  </Box>
                  <Box sx={{ flex: { xs: 1, sm: '1 1 40%' } }}>
                    <TimePicker
                      value={new Date(`2000-01-01T${localState.time}`)}
                      onChange={(newValue) => {
                        if (newValue) {
                          const timeString = format(newValue, 'HH:mm');
                          handleDateTimeUpdate({ time: timeString });
                        }
                      }}
                      disabled={!isEditing}
                      slotProps={{
                        textField: {
                          variant: 'outlined',
                          size: 'small',
                          fullWidth: true,
                          sx: {
                            '& .MuiInputBase-input': {
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                              padding: { xs: '8px 12px', sm: '8.5px 14px' }
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#2563eb'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#1e40af'
                            }
                          }
                        }
                      }}
                    />
                  </Box>
                </Box>
              </LocalizationProvider>
            </Paper>
            
            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<Add />}
                onClick={() => setShowSymptomSelector(true)}
                disabled={!isEditing || unusedSymptomTypes.length === 0}
                sx={{
                  backgroundColor: '#2563eb',
                  color: 'white',
                  py: 2,
                  borderRadius: 3,
                  fontWeight: 600,
                  '&:hover': { backgroundColor: '#1d4ed8' },
                  '&:disabled': { opacity: 0.5 }
                }}
              >
                Add Symptom
              </Button>
            </Box>
            
            {unusedSymptomTypes.length === 0 && (
              <Typography variant="caption" sx={{ display: 'block', mt: 2, color: '#6b7280' }}>
                All available symptoms have been added.
              </Typography>
            )}
            
            {/* Cancel button for new entries */}
            {isEditing && entry.isNew && (
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    if (entry.isNew) {
                      onUpdate({ ...entry, isRemoved: true });
                    }
                    if (onFinishEdit) {
                      onFinishEdit();
                    }
                  }}
                  sx={{
                    color: '#6b7280',
                    borderColor: '#d1d5db',
                    '&:hover': {
                      backgroundColor: '#f9fafb',
                      borderColor: '#9ca3af'
                    }
                  }}
                >
                  Cancel
                </Button>
              </Box>
            )}
          </Box>
        );

      case 'severity-rating':
        return currentSymptomType ? (
          <UriSeverityRatingScreen
            symptomType={currentSymptomType}
            onScoreSelect={handleScoreSelection}
            onBack={handleBackFromSeverity}
            disabled={!isEditing}
          />
        ) : null;

      case 'add-another':
        return (
          <UriAddAnotherSymptomScreen
            symptoms={localState.symptoms}
            onAddAnother={handleAddAnother}
            onContinueToNotes={handleContinueToNotes}
            onDelete={handleDelete}
            onRemoveSymptom={handleRemoveSymptom}
            isNew={entry.isNew}
            isDeleting={isDeleting}
            disabled={!isEditing}
          />
        );

      case 'notes':
        return (
          <UriNotesScreen
            notes={localState.notes}
            onNotesChange={handleNotesChange}
            onComplete={handleComplete}
            onSkip={handleComplete}
            disabled={!isEditing}
          />
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Dialog
        open={isEditing}
        onClose={() => onFinishEdit?.()}
        fullScreen
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
          }
        }}
      >
        {/* Modal Header with Close Button */}
        <AppBar position="relative" elevation={0} sx={{ 
          background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
          color: 'white'
        }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => {
                if (entry.isNew) {
                  // For new entries, mark as removed and finish editing
                  onUpdate({ ...entry, isRemoved: true } as Partial<UriEntryUI>);
                  if (onFinishEdit) {
                    onFinishEdit();
                  }
                } else {
                  // For existing entries, just finish editing
                  if (onFinishEdit) {
                    onFinishEdit();
                  }
                }
              }}
              aria-label="close"
              sx={{ mr: 2 }}
            >
              <ArrowBack />
            </IconButton>
            <Thermostat sx={{ mr: 2 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              URI Entry
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {format(new Date(`${localState.date}T${localState.time}`), 'MMM d, HH:mm')}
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
      
      {/* Symptom Selector Dialog - separate from main modal */}
      {renderSymptomSelector()}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={showDeleteDialog}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        title="Delete Record"
        message="Are you sure you want to delete this record? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
    </>
  );
};

export default UriEntryFlowController;