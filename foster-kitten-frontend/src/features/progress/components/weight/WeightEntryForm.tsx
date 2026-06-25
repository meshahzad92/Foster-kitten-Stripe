/**
 * File: WeightEntryForm.tsx
 * Path: src/features/progress/components/weight
 */

import React, { useState, useEffect, useMemo, useCallback, forwardRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Alert,
  Chip,
  Fab,
  Paper,
  Slide,
  AppBar,
  Toolbar,
  CircularProgress
} from '@mui/material';
import type { SlideProps } from '@mui/material/Slide';
import {
  Scale,
  NoteAdd,
  TrendingUp,
  Add,
  Remove,
  Edit,
  ArrowBack
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import NumberPadInput from '@/components/common/NumberPadInput';
import { createUTCDate, dateToString } from '@/utils/dates/dateUtils';
import type { GrowthEntryUI, ProgressEntryUI, UIDateString } from '@/types/core/progress';
import { useWeightUnit } from '../../context/WeightUnitContext';
import { 
  convertWeight, 
  formatWeight, 
  incrementWeight, 
  decrementWeight, 
  getWeightStep 
} from '@/domain/progress/weight/unitConversion';
import { useDirectEntryForm } from '../../hooks/common/useDirectEntryForm';
import { formatDateForDisplay } from '@/utils/dates/dateUtils';
import { weightAnalysisService } from '@/domain/progress/weight/WeightAnalysisService';
import { WEIGHT_CONSTANTS } from '@/features/progress/constants/weight';

// Slide transition for full-screen modal
const Transition = forwardRef<HTMLDivElement, SlideProps>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});


interface GrowthEntryFormProps {
  entry: GrowthEntryUI;
  isEditing: boolean;
  onUpdate: (updates: Partial<GrowthEntryUI>) => void;
  onDelete: () => void;
  patientBirthDate: string;
  previousEntries?: ProgressEntryUI[];
  onStartEdit?: () => void;
  onFinishEdit?: () => void;
  isDeleting?: boolean;
}

const GrowthEntryForm: React.FC<GrowthEntryFormProps> = ({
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
  // Get the current weight unit preference
  const { weightUnit } = useWeightUnit();
  
  // Use the direct entry form hook
  const {
    showDeleteDialog,
    setShowDeleteDialog,
    handleDone,
    handleCancel,
    handleConfirmDelete,
    handleCancelDelete
  } = useDirectEntryForm(
    entry,
    onUpdate,
    onDelete,
    isEditing,
    { onStartEdit, onFinishEdit }
  );

  // If not editing, render the view mode
  if (!isEditing) {
    const formattedDateTime = React.useMemo(() => {
      try {
        if (!entry.date || !entry.time) return '';
        return `${formatDateForDisplay(entry.date)}, ${entry.time}`;
      } catch (error) {
        console.error('Error formatting date/time:', error);
        return `${entry.date}, ${entry.time}`;
      }
    }, [entry.date, entry.time]);

    // Analyze weight for semantic color coding
    const analysis = entry.weight ? weightAnalysisService.analyzeWeightEntry(entry, previousEntries) : null;
    const { status, percentChange } = analysis || { status: 'editing', percentChange: null };

    // Convert weight to display unit for showing
    const displayWeight = entry.weight ? 
      convertWeight(entry.weight, entry.weightUnit || 'oz', weightUnit) : null;

    return (
      <>
        <Card 
          elevation={1}
          sx={{
            transition: 'all 0.3s ease',
            border: '1px solid var(--progress-form-border-weight, #22c55e)',
            borderRadius: 2,
            overflow: 'visible',
            backgroundColor: 'transparent', // No background to preserve semantic color-coding
            '&:hover': {
              boxShadow: 2,
              backgroundColor: 'rgba(34, 197, 94, 0.02)' // Very subtle green tint on hover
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  {/* Weight Chip with semantic color coding */}
                  {displayWeight !== null && (() => {
                    // Determine color based on weight trend status
                    let chipColor: { borderColor: string; color: string; backgroundColor: string };
                    switch (status) {
                      case 'increase':
                        chipColor = {
                          borderColor: '#16a34a', // Green
                          color: '#15803d',
                          backgroundColor: 'rgba(34, 197, 94, 0.1)'
                        };
                        break;
                      case 'decrease':
                        chipColor = {
                          borderColor: '#dc2626', // Red
                          color: '#b91c1c',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)'
                        };
                        break;
                      case 'same':
                        chipColor = {
                          borderColor: '#2563eb', // Blue
                          color: '#1d4ed8',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)'
                        };
                        break;
                      default: // earliest, editing
                        chipColor = {
                          borderColor: '#6b7280', // Gray
                          color: '#374151',
                          backgroundColor: 'rgba(107, 114, 128, 0.1)'
                        };
                    }

                    return (
                      <Chip
                        label={formatWeight(displayWeight, weightUnit)}
                        size="small"
                        variant="outlined"
                        sx={{
                          ...chipColor,
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                      />
                    );
                  })()}
                  
                  {/* Percentage Change */}
                  {percentChange !== null && Math.abs(percentChange) >= WEIGHT_CONSTANTS.WEIGHT_CHANGE_THRESHOLDS.SIGNIFICANT_CHANGE_PERCENT && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                      ({percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}%)
                    </Typography>
                  )}
                </Box>
              </Box>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onStartEdit?.();
                }}
                sx={{
                  color: '#22c55e',
                  '&:hover': {
                    backgroundColor: 'rgba(34, 197, 94, 0.1)'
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
        
        {/* Delete Confirmation Dialog for view mode */}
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
  
  // Edit mode - render the Material UI form
  // Local state for form values
  const [localState, setLocalState] = useState({
    weight: entry.weight ?? null,
    date: entry.date,
    time: entry.time,
    growthNotes: entry.growthNotes || '',
    weightUnit: entry.weightUnit || 'oz' // Default to oz if not specified
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(Boolean(entry.growthNotes));
  const [showNotesDialog, setShowNotesDialog] = useState(false);

  // Get previous weight entries for display
  const recentWeightEntries = useMemo(() => {
    // Filter for growth entries only and exclude the current entry
    const filteredEntries = previousEntries
      .filter((e): e is GrowthEntryUI =>
        e.type === 'growth' &&
        e.id !== entry.id &&
        e.weight !== null &&
        typeof e.weight === 'number'
      )
      // Sort by date (newest first)
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime();
      })
      // Only take the 2 most recent entries
      .slice(0, 2);
    
    // Calculate percentages for each entry - use converted weights for display
    // but calculate percentages using the original values for consistency
    return filteredEntries.map((weightEntry, index, entries) => {
      const nextEntry = entries[index + 1];
      let percentChange: number | null = null;

      if (nextEntry && nextEntry.weight) {
        // We calculate the percentage change using the original units
        // to ensure consistent results regardless of display unit
        percentChange = ((weightEntry.weight! - nextEntry.weight) / nextEntry.weight) * 100;
      }

      // For display, convert the weight to the currently selected unit
      const convertedWeight = {
        ...weightEntry,
        // Store original weight in case we need it later
        originalWeight: weightEntry.weight,
        // Convert weight to the current display unit
        weight: convertWeight(
          weightEntry.weight!, 
          weightEntry.weightUnit || 'oz', 
          weightUnit
        )
      };

      return {
        entry: convertedWeight,
        percentChange
      };
    });
  }, [previousEntries, entry.id, weightUnit]);

  // Format date/time for display
  const formatDateTime = (date: string, time: string) => {
    try {
      const dateObj = new Date(`${date}T${time}`);
      return format(dateObj, 'MMM d, HH:mm');
    } catch (e) {
      return `${date} ${time}`;
    }
  };

  // Update local state when entry prop changes
  useEffect(() => {
    const newState = {
      weight: entry.weight ?? null,
      date: entry.date,
      time: entry.time,
      growthNotes: entry.growthNotes || '',
      weightUnit: entry.weightUnit || 'oz'
    };

    setLocalState(prevState => {
      if (
        newState.weight !== prevState.weight ||
        newState.date !== prevState.date ||
        newState.time !== prevState.time ||
        newState.growthNotes !== prevState.growthNotes ||
        newState.weightUnit !== prevState.weightUnit
      ) {
        return newState;
      }
      return prevState;
    });

    // Update showNotes when entry props change
    setShowNotes(Boolean(entry.growthNotes));
  }, [entry.id, entry.weight, entry.date, entry.time, entry.growthNotes, entry.weightUnit]);

  const handleWeightChange = useCallback((weight: number | null) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      weight,
      weightUnit // Use the current weight unit from context
    };
    setLocalState(updatedState);
  }, [localState, weightUnit]);

  const handleDateTimeUpdate = useCallback((updates: { date?: UIDateString; time?: string }) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
  }, [localState]);

  const handleNotesUpdate = useCallback((growthNotes: string) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      growthNotes
    };
    setLocalState(updatedState);
    setShowNotes(Boolean(growthNotes));
  }, [localState]);

  // Handle form completion with validation
  const handleFormDone = useCallback(() => {
    // Validate form if needed
    if (localState.weight === null || localState.weight === undefined) {
      setValidationError("Weight is required");
      return;
    }

    // Clear any validation errors
    setValidationError(null);

    const dataToSave = {
      ...entry,
      weight: localState.weight,
      date: localState.date,
      time: localState.time,
      growthNotes: localState.growthNotes,
      weightUnit, // Save the current weight unit
      type: 'growth' as const,
      patientId: entry.patientId,
      isNew: false // Mark as no longer new since we're saving
    };

    // Save all local state to parent (this will trigger the save)
    onUpdate(dataToSave);

    // Call the finish edit handler directly instead of handleDone to avoid double onUpdate call
    if (onFinishEdit) {
      onFinishEdit();
    }
  }, [localState, entry, onUpdate, weightUnit, onFinishEdit]);

  return (
    <>
      <Dialog
        open={isEditing}
        onClose={() => onFinishEdit?.()}
        fullScreen
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #f8fffe 0%, #f0f9f6 100%)',
          }
        }}
      >
      {/* Modal Header with Close Button */}
      <AppBar position="relative" elevation={0} sx={{ 
        background: 'linear-gradient(135deg, #15803d, #22c55e)',
        color: 'white'
      }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => {
              if (entry.isNew) {
                // For new entries, mark as removed and finish editing
                onUpdate({ ...entry, isRemoved: true });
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
          <Scale sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Weight Entry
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
        <Card 
          elevation={0}
          sx={{
            borderRadius: 0,
            background: 'transparent',
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <CardContent sx={{ 
            p: { xs: 2, sm: 3 }, 
            pb: { xs: 4, sm: 3 }, 
            flex: 1, 
            overflow: 'auto',
            height: '100%'
          }}>
        {validationError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {validationError}
          </Alert>
        )}

        {/* Date and time inputs */}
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
                          borderColor: '#22c55e'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#15803d'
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
                          borderColor: '#22c55e'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#15803d'
                        }
                      }
                    }
                  }}
                />
              </Box>
            </Box>
          </LocalizationProvider>
        </Paper>

        {/* Weight input section */}
        <Paper 
          elevation={2} 
          sx={{ 
            p: 3, 
            mb: 3, 
            background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
            borderRadius: 3
          }}
        >
          <Box display="flex" alignItems="center" mb={2}>
            <Scale sx={{ color: '#15803d', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#15803d' }}>
              Kitten Weight
            </Typography>
          </Box>
        
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              onClick={() => {
                const currentWeight = localState.weight ?? 0;
                handleWeightChange(decrementWeight(currentWeight, weightUnit));
              }}
              disabled={!isEditing || localState.weight === null || localState.weight <= 0}
              sx={{
                backgroundColor: 'white',
                color: '#15803d',
                '&:hover': { backgroundColor: '#f0fdf4' },
                '&:disabled': { opacity: 0.4 },
                border: '2px solid #22c55e'
              }}
              aria-label={`Decrease weight by ${getWeightStep(weightUnit)} ${weightUnit}`}
            >
              <Remove />
            </IconButton>
            
            <NumberPadInput
              value={localState.weight}
              onChange={handleWeightChange}
              unit={weightUnit}
              disabled={!isEditing}
              decimalPlaces={weightUnit === 'oz' ? 1 : 0}
              min={0}
              max={9999}
              placeholder="0.0"
              aria-label={`Weight in ${weightUnit}`}
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'white',
                  fontSize: '1.25rem',
                  fontWeight: 600
                }
              }}
            />
            
            <IconButton
              onClick={() => {
                const currentWeight = localState.weight ?? 0;
                handleWeightChange(incrementWeight(currentWeight, weightUnit));
              }}
              disabled={!isEditing}
              sx={{
                backgroundColor: 'white',
                color: '#15803d',
                '&:hover': { backgroundColor: '#f0fdf4' },
                '&:disabled': { opacity: 0.4 },
                border: '2px solid #22c55e'
              }}
              aria-label={`Increase weight by ${getWeightStep(weightUnit)} ${weightUnit}`}
            >
              <Add />
            </IconButton>
          </Box>
          
          {/* Notes section */}
          <Box mt={2}>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<NoteAdd />}
              onClick={() => setShowNotesDialog(true)}
              disabled={!isEditing}
              sx={{
                backgroundColor: 'white',
                color: '#15803d',
                borderColor: '#22c55e',
                '&:hover': {
                  backgroundColor: '#f0fdf4',
                  borderColor: '#15803d'
                },
                '&:disabled': { opacity: 0.5 },
                py: 1.5,
                borderRadius: 2
              }}
            >
              {showNotes ? "Edit notes" : "Add notes"}
            </Button>
          </Box>
          
          {isEditing && (
            <Typography 
              variant="caption" 
              sx={{ 
                display: 'block',
                textAlign: 'center',
                color: '#15803d',
                opacity: 0.7,
                mt: 2
              }}
            >
              Enter weight in {weightUnit === 'oz' ? 'ounces' : 'grams'} 
              {weightUnit === 'oz' ? ' with up to one decimal place' : ''}
            </Typography>
          )}
        </Paper>

        {/* Weight history */}
        {recentWeightEntries.length > 0 && (
          <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <TrendingUp sx={{ color: '#15803d', fontSize: 18, mr: 1 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#15803d' }}>
                Weight History
              </Typography>
            </Box>
            
            <Box>
              {recentWeightEntries.map(({ entry: weightEntry, percentChange }, index) => (
                <Box 
                  key={weightEntry.id || index} 
                  display="flex" 
                  justifyContent="space-between" 
                  alignItems="center" 
                  py={0.5}
                  sx={{
                    borderBottom: index === 0 ? '1px solid #e5e7eb' : 'none'
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#6b7280' }}>
                    {formatDateTime(weightEntry.date, weightEntry.time)}
                  </Typography>
                  <Box display="flex" alignItems="center">
                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#15803d' }}>
                      {formatWeight(weightEntry.weight || 0, weightUnit)}
                    </Typography>
                    {percentChange !== null && (
                      <Chip
                        label={`${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%`}
                        size="small"
                        sx={{
                          ml: 1,
                          height: 20,
                          fontSize: '0.625rem',
                          backgroundColor: percentChange >= 0 ? '#dcfce7' : '#fee2e2',
                          color: percentChange >= 0 ? '#15803d' : '#dc2626'
                        }}
                      />
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        )}

        {/* Action buttons */}
        {isEditing && (
          <Box display="flex" justifyContent="flex-end" gap={1}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              disabled={isDeleting}
              sx={{
                color: entry.isNew ? '#6b7280' : '#dc2626',
                borderColor: entry.isNew ? '#d1d5db' : '#dc2626',
                '&:hover': {
                  backgroundColor: entry.isNew ? '#f9fafb' : '#fee2e2',
                  borderColor: entry.isNew ? '#9ca3af' : '#b91c1c'
                }
              }}
            >
              {isDeleting ? 'Processing...' : (entry.isNew ? 'Cancel' : 'Delete')}
            </Button>
            <Button
              variant="contained"
              onClick={handleFormDone}
              disabled={isDeleting}
              sx={{
                backgroundColor: '#22c55e',
                color: 'white',
                '&:hover': { backgroundColor: '#16a34a' },
                '&:disabled': { opacity: 0.5 }
              }}
            >
              Done
            </Button>
          </Box>
        )}

        {/* Notes Dialog */}
        <Dialog
          open={showNotesDialog}
          onClose={() => setShowNotesDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <NoteAdd sx={{ color: '#22c55e' }} />
            Weight Notes
          </DialogTitle>
          <DialogContent>
            <TextField
              value={localState.growthNotes}
              onChange={(e) => handleNotesUpdate(e.target.value)}
              placeholder="Add notes about this weight entry..."
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              autoFocus
              sx={{
                mt: 1,
                '& .MuiOutlinedInput-root': {
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#22c55e'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#15803d'
                  }
                }
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setShowNotesDialog(false)}
              variant="contained"
              sx={{
                backgroundColor: '#22c55e',
                color: 'white',
                '&:hover': { backgroundColor: '#16a34a' }
              }}
            >
              Done
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
      
        </Card>
      </DialogContent>
    </Dialog>

    {/* Delete Confirmation Dialog - Using Material-UI to avoid focus conflicts */}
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
        {entry.isNew ? 'Cancel Entry' : 'Delete Record'}
      </DialogTitle>
      <DialogContent>
        <Typography>
          {entry.isNew
            ? 'Are you sure you want to cancel this entry? Your changes will be discarded.'
            : 'Are you sure you want to delete this record? This action cannot be undone.'}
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
          {isDeleting ? 'Processing...' : (entry.isNew ? 'Discard' : 'Delete')}
        </Button>
      </DialogActions>
    </Dialog>
    </>
  );
};

export default React.memo(GrowthEntryForm);