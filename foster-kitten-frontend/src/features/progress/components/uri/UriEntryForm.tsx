/**
 * File: UriEntryForm.tsx
 * Path: src/features/progress/components/uri
 */

import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  CircularProgress
} from '@mui/material';
import { Edit, Warning } from '@mui/icons-material';
import UriEntryFlowController from './UriEntryFlowController';
import type { 
  UriEntryUI
} from '@/types/core/progress';
import { formatDateForDisplay } from '@/utils/dates/dateUtils';
import { useDirectEntryForm } from '../../hooks/common/useDirectEntryForm';
import {
  getSeverityLabel,
  getSymptomLabel,
  requiresVeterinaryCare,
  getVeterinaryCareTimeframe
} from '@/features/progress/utils/uri/uriUtils';

interface UriEntryFormProps {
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

const UriEntryForm: React.FC<UriEntryFormProps> = ({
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
  // Only use the direct entry form hook for view mode (non-editing)
  const {
    showDeleteDialog,
    handleConfirmDelete,
    handleCancelDelete
  } = useDirectEntryForm(
    entry,
    onUpdate,
    onDelete,
    false, // Always pass false for isEditing to avoid conflicts
    { onStartEdit, onFinishEdit }
  );

  // If not editing AND the entry has symptoms (is complete), render the view mode
  if (!isEditing && entry.symptoms && entry.symptoms.length > 0) {
    const formattedDateTime = React.useMemo(() => {
      try {
        if (!entry.date || !entry.time) return '';
        return `${formatDateForDisplay(entry.date)}, ${entry.time}`;
      } catch (error) {
        console.error('Error formatting date/time:', error);
        return `${entry.date}, ${entry.time}`;
      }
    }, [entry.date, entry.time]);

    // Helper function to get Material-UI colors based on URI severity
    const getSeverityColors = (score: number) => {
      switch (score) {
        case 1: // Mild - Green
          return {
            borderColor: '#16a34a',
            color: '#15803d',
            backgroundColor: 'rgba(34, 197, 94, 0.1)'
          };
        case 2: // Moderate - Amber
          return {
            borderColor: '#d97706',
            color: '#92400e',
            backgroundColor: 'rgba(217, 119, 6, 0.1)'
          };
        case 3: // Concerning - Orange
          return {
            borderColor: '#ea580c',
            color: '#c2410c',
            backgroundColor: 'rgba(234, 88, 12, 0.1)'
          };
        case 4: // Severe - Red
          return {
            borderColor: '#dc2626',
            color: '#b91c1c',
            backgroundColor: 'rgba(239, 68, 68, 0.1)'
          };
        default: // Unknown - Gray
          return {
            borderColor: '#6b7280',
            color: '#374151',
            backgroundColor: 'rgba(107, 114, 128, 0.1)'
          };
      }
    };

    const needsVetCare = requiresVeterinaryCare(entry);
    const careTimeframe = getVeterinaryCareTimeframe(entry);

    return (
      <>
        <Card 
          elevation={1}
          sx={{
            transition: 'all 0.3s ease',
            border: '1px solid var(--progress-form-border-uri, #8b5cf6)',
            borderRadius: 2,
            overflow: 'visible',
            backgroundColor: 'transparent', // No background to preserve semantic color-coding
            '&:hover': {
              boxShadow: 2,
              backgroundColor: 'rgba(139, 92, 246, 0.02)' // Very subtle purple tint on hover
            },
            cursor: 'pointer'
          }}
          onClick={() => onStartEdit?.()}
        >
          <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', mb: 1 }}>
                  {formattedDateTime}
                </Typography>
                
                {/* URI Content with Semantic Color Coding */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {/* Severity and Symptoms Row */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                    {/* Main Severity Chip */}
                    <Chip
                      label={getSeverityLabel(entry.highestScore)}
                      size="small"
                      variant="outlined"
                      sx={{
                        ...getSeverityColors(entry.highestScore),
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        border: '2px solid'
                      }}
                    />
                    
                    {/* Individual Symptom Chips */}
                    {entry.symptoms?.map((symptom) => {
                      const symptomColors = getSeverityColors(symptom.score);
                      return (
                        <Chip
                          key={symptom.symptomType}
                          label={getSymptomLabel(symptom.symptomType)}
                          size="small"
                          variant="outlined"
                          sx={{
                            ...symptomColors,
                            fontSize: '0.7rem',
                            fontWeight: 500,
                            opacity: 0.8
                          }}
                        />
                      );
                    })}
                  </Box>
                  
                  {/* Veterinary Care Alert */}
                  {needsVetCare && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <Warning sx={{ fontSize: 14, color: '#d97706' }} />
                      <Typography variant="caption" sx={{ color: '#92400e', fontSize: '0.7rem' }}>
                        {careTimeframe ? `Vet care ${careTimeframe}` : 'Veterinary care recommended'}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
              
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onStartEdit?.();
                }}
                sx={{
                  color: '#8b5cf6',
                  '&:hover': {
                    backgroundColor: 'rgba(139, 92, 246, 0.1)'
                  },
                  flexShrink: 0
                }}
                aria-label="Edit entry"
              >
                <Edit />
              </IconButton>
            </Box>
          </CardContent>
        </Card>
        
        {/* Delete Confirmation Dialog */}
        <Dialog
          open={showDeleteDialog}
          onClose={handleCancelDelete}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              p: 1
            }
          }}
        >
          <DialogTitle sx={{ color: '#dc2626', fontWeight: 600 }}>
            Delete Record
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this record? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ gap: 1, p: 2 }}>
            <Button
              onClick={handleCancelDelete}
              disabled={isDeleting}
              variant="outlined"
              sx={{ borderRadius: 3 }}
            >
              Go Back
            </Button>
            <Button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              variant="contained"
              color="error"
              sx={{ borderRadius: 3 }}
              startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {isDeleting ? 'Processing...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }

  // Edit mode or incomplete entry - render the flow controller
  return (
    <>
      <UriEntryFlowController
        entry={entry}
        isEditing={isEditing}
        onUpdate={onUpdate}
        onDelete={onDelete}
        patientBirthDate={patientBirthDate}
        previousEntries={previousEntries}
        onStartEdit={onStartEdit}
        onFinishEdit={onFinishEdit}
        isDeleting={isDeleting}
      />
    </>
  );
};

export default React.memo(UriEntryForm);