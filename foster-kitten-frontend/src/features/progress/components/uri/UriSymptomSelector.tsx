/**
 * File: UriSymptomSelector.tsx
 * Path: src/features/progress/components/uri
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  Paper,
  Grid
} from '@mui/material';
import {
  Add,
  Close,
  Info,
  Delete
} from '@mui/icons-material';
import DeleteConfirmDialog from '@/components/common/dialogs/DeleteConfirmDialog';
import type { UriSymptomAssessmentUI } from '@/types/core/progress';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import { 
  getSeverityLabel, 
  getSymptomLabel, 
  getSymptomSeverityDescription,
  getSeverityColorClasses 
} from '@/features/progress/utils/uri/uriUtils';

interface UriSymptomSelectorProps {
  symptoms: UriSymptomAssessmentUI[];
  onChange: (symptoms: UriSymptomAssessmentUI[]) => void;
  disabled?: boolean;
}

const UriSymptomSelector: React.FC<UriSymptomSelectorProps> = ({
  symptoms,
  onChange,
  disabled = false
}) => {
  const [showSymptomSelector, setShowSymptomSelector] = useState(false);
  const [editingSymptomIndex, setEditingSymptomIndex] = useState<number | null>(null);
  const [activeSymptom, setActiveSymptom] = useState<UriSymptomType | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{index: number, symptomType: UriSymptomType} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Get the list of all available symptom types
  const availableSymptomTypes = Object.keys(URI_SYMPTOMS) as UriSymptomType[];
  
  // Find symptom types that haven't been selected yet
  const unusedSymptomTypes = availableSymptomTypes.filter(
    type => !symptoms.some(s => s.symptomType === type)
  );

  // Function to add a new symptom
  const handleAddSymptom = (symptomType: UriSymptomType) => {
    // Add the symptom with default score of 1
    const updatedSymptoms = [
      ...symptoms,
      { symptomType, score: 1 as UriSeverityScore, notes: '' }
    ];
    onChange(updatedSymptoms);
    setShowSymptomSelector(false);
    
    // Select the new symptom for editing
    setActiveSymptom(symptomType);
    setEditingSymptomIndex(updatedSymptoms.length - 1);
  };

  // Function to trigger delete confirmation dialog
  const confirmRemoveSymptom = (indexToRemove: number, symptomType: UriSymptomType) => {
    setDeleteConfirmation({ index: indexToRemove, symptomType });
  };

  // Function to remove a symptom after confirmation
  const handleRemoveSymptom = (indexToRemove: number) => {
    setIsDeleting(true);
    try {
      const updatedSymptoms = symptoms.filter((_, index) => index !== indexToRemove);
      onChange(updatedSymptoms);
      
      // Clear editing state if we're removing the currently edited symptom
      if (editingSymptomIndex === indexToRemove) {
        setEditingSymptomIndex(null);
        setActiveSymptom(null);
      } else if (editingSymptomIndex !== null && editingSymptomIndex > indexToRemove) {
        // Adjust index if we're removing a symptom before the one being edited
        setEditingSymptomIndex(editingSymptomIndex - 1);
      }
    } finally {
      // Clear the confirmation dialog and reset deleting state
      setDeleteConfirmation(null);
      setIsDeleting(false);
    }
  };

  // Function to update a symptom's score
  const handleScoreChange = (symptomIndex: number, newScore: UriSeverityScore) => {
    const updatedSymptoms = [...symptoms];
    updatedSymptoms[symptomIndex] = {
      ...updatedSymptoms[symptomIndex],
      score: newScore
    };
    onChange(updatedSymptoms);
  };

  // Function to select a symptom for detailed editing
  const handleSelectSymptom = (index: number) => {
    const symptom = symptoms[index];
    setActiveSymptom(symptom.symptomType);
    setEditingSymptomIndex(index);
  };

  // Modal component using Material UI Dialog
  const SymptomSelectorModal = () => {
    return (
      <Dialog
        open={showSymptomSelector && !disabled}
        onClose={() => setShowSymptomSelector(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Select a Symptom
          <IconButton onClick={() => setShowSymptomSelector(false)} size="small">
            <Close />
          </IconButton>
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
                  onClick={() => handleAddSymptom(symptomType)}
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
  };

  return (
    <Box>
      {/* Add Symptom button */}
      {!disabled && unusedSymptomTypes.length > 0 && (
        <Button
          variant="contained"
          fullWidth
          startIcon={<Add />}
          onClick={() => setShowSymptomSelector(true)}
          sx={{
            backgroundColor: '#2563eb',
            color: 'white',
            py: 1.5,
            mb: 2,
            borderRadius: 2,
            fontWeight: 600,
            '&:hover': { backgroundColor: '#1d4ed8' }
          }}
        >
          Add Symptom
        </Button>
      )}

      {/* List of symptoms */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {symptoms.map((symptom, index) => {
          const isActive = index === editingSymptomIndex;
          const colorClasses = getSeverityColorClasses(symptom.score);
          const symptomDetails = URI_SYMPTOMS[symptom.symptomType];
          
          return (
            <Card 
              key={symptom.symptomType}
              elevation={isActive ? 4 : 1}
              sx={{
                border: isActive ? '2px solid #2563eb' : '1px solid #e5e7eb',
                borderRadius: 2
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Button
                    variant="text"
                    onClick={() => handleSelectSymptom(index)}
                    disabled={disabled}
                    sx={{
                      flex: 1,
                      justifyContent: 'flex-start',
                      textTransform: 'none',
                      p: 1,
                      borderRadius: 1,
                      '&:hover': { backgroundColor: '#f9fafb' }
                    }}
                  >
                    <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" width="100%">
                      <Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'left' }}>
                        {getSymptomLabel(symptom.symptomType)}
                      </Typography>
                      <Chip
                        label={getSeverityLabel(symptom.score)}
                        size="small"
                        sx={{
                          backgroundColor: colorClasses.bg === 'bg-green-100' ? '#dcfce7' :
                                          colorClasses.bg === 'bg-yellow-100' ? '#fef3c7' :
                                          colorClasses.bg === 'bg-orange-100' ? '#fed7aa' :
                                          colorClasses.bg === 'bg-red-100' ? '#fee2e2' : '#f3f4f6',
                          color: colorClasses.text === 'text-green-700' ? '#15803d' :
                                 colorClasses.text === 'text-yellow-700' ? '#d97706' :
                                 colorClasses.text === 'text-orange-700' ? '#ea580c' :
                                 colorClasses.text === 'text-red-700' ? '#dc2626' : '#6b7280',
                          fontWeight: 600,
                          mt: { xs: 1, sm: 0 }
                        }}
                      />
                    </Box>
                  </Button>
                  
                  {!disabled && (
                    <IconButton
                      onClick={() => confirmRemoveSymptom(index, symptom.symptomType)}
                      size="small"
                      sx={{ ml: 1, color: '#9ca3af', '&:hover': { color: '#6b7280' } }}
                      aria-label="Remove symptom"
                    >
                      <Close />
                    </IconButton>
                  )}
                </Box>

                {/* Current selected severity description */}
                {!isActive && (
                  <Box mt={2} px={2}>
                    <Box display="flex" alignItems="center" mb={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: colorClasses.bg === 'bg-green-100' ? '#dcfce7' :
                                          colorClasses.bg === 'bg-yellow-100' ? '#fef3c7' :
                                          colorClasses.bg === 'bg-orange-100' ? '#fed7aa' :
                                          colorClasses.bg === 'bg-red-100' ? '#fee2e2' : '#f3f4f6',
                          mr: 1
                        }}
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          fontWeight: 600,
                          color: colorClasses.text === 'text-green-700' ? '#15803d' :
                                 colorClasses.text === 'text-yellow-700' ? '#d97706' :
                                 colorClasses.text === 'text-orange-700' ? '#ea580c' :
                                 colorClasses.text === 'text-red-700' ? '#dc2626' : '#6b7280'
                        }}
                      >
                        {getSeverityLabel(symptom.score)} Severity
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#6b7280' }}>
                      {getSymptomSeverityDescription(symptom.symptomType, symptom.score)}
                    </Typography>
                  </Box>
                )}

                {/* Expanded view when a symptom is selected */}
                {isActive && (
                  <Box mt={2} pt={2} sx={{ borderTop: '1px solid #f3f4f6' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: '#374151', mb: 2 }}>
                      Select the description that best matches what you observe:
                    </Typography>
                    
                    <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={1}>
                      {[1, 2, 3, 4].map((score) => {
                        // Skip if no description for this severity
                        if (!symptomDetails.severityDescriptions[score as UriSeverityScore]) {
                          return null;
                        }

                        const isSelected = symptom.score === score;
                        
                        // Define severity colors
                        let backgroundColor = '';
                        let textColor = '';
                        let borderColor = '';
                        
                        switch(score) {
                          case 1: // Mild
                            backgroundColor = isSelected ? '#dcfce7' : '#f0fdf4';
                            textColor = '#15803d';
                            borderColor = isSelected ? '#22c55e' : '#bbf7d0';
                            break;
                          case 2: // Moderate
                            backgroundColor = isSelected ? '#fef3c7' : '#fffbeb';
                            textColor = '#d97706';
                            borderColor = isSelected ? '#f59e0b' : '#fde68a';
                            break;
                          case 3: // Severe
                            backgroundColor = isSelected ? '#fed7aa' : '#fff7ed';
                            textColor = '#ea580c';
                            borderColor = isSelected ? '#f97316' : '#fdba74';
                            break;
                          case 4: // Emergency
                            backgroundColor = isSelected ? '#fee2e2' : '#fef2f2';
                            textColor = '#dc2626';
                            borderColor = isSelected ? '#ef4444' : '#fca5a5';
                            break;
                        }
                        
                        return (
                          <Button
                            key={score}
                            variant="outlined"
                            fullWidth
                            onClick={() => handleScoreChange(index, score as UriSeverityScore)}
                            disabled={disabled}
                            sx={{
                              p: 2,
                              textAlign: 'left',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              backgroundColor,
                              color: textColor,
                              borderColor,
                              borderWidth: isSelected ? 2 : 1,
                              boxShadow: isSelected ? `0 0 0 3px ${borderColor}33` : 'none',
                              '&:hover': {
                                borderColor: borderColor,
                                backgroundColor
                              },
                              '&:disabled': { opacity: 0.5 },
                              textTransform: 'none',
                              justifyContent: 'flex-start'
                            }}
                          >
                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {getSeverityLabel(score as UriSeverityScore)}
                            </Typography>
                            <Typography variant="caption" sx={{ textAlign: 'left' }}>
                              {getSymptomSeverityDescription(
                                symptom.symptomType, 
                                score as UriSeverityScore
                              )}
                            </Typography>
                          </Button>
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Render the modal */}
      <SymptomSelectorModal />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={deleteConfirmation !== null}
        onClose={() => setDeleteConfirmation(null)}
        onConfirm={() => deleteConfirmation && handleRemoveSymptom(deleteConfirmation.index)}
        isDeleting={isDeleting}
        title="Remove Symptom"
        message={deleteConfirmation ? 
          `Are you sure you want to remove the "${getSymptomLabel(deleteConfirmation.symptomType)}" symptom? This action cannot be undone.` : 
          'Are you sure you want to remove this symptom?'
        }
        confirmLabel="Remove"
        cancelLabel="Cancel"
      />
    </Box>
  );
};

export default UriSymptomSelector;