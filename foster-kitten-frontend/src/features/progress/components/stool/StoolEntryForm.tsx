/**
 * File: StoolEntryForm.tsx
 * Path: src/features/progress/components/stool
 */

import React, { useState, useEffect, forwardRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Alert,
  Paper,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  Slide,
  AppBar,
  Toolbar,
  IconButton,
  CircularProgress
} from '@mui/material';
import type { SlideProps } from '@mui/material/Slide';
import {
  NoteAdd,
  EventNote,
  ArrowBack,
  Biotech,
  Edit
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import type { StoolEntryUI, ProgressEntryUI, UIDateString } from '@/types/core/progress';
import type { StoolConsistencyScore, StoolColor, StoolQuantity } from '@/domain/progress/stool/types';
import { STOOL_CONSISTENCY, STOOL_COLORS, STOOL_QUANTITIES } from '@/domain/progress/stool/constants';
import { format } from 'date-fns';
import { createUTCDate, dateToString } from '@/utils/dates/dateUtils';
import { useDirectEntryForm } from '../../hooks/common/useDirectEntryForm';
import { formatDateForDisplay } from '@/utils/dates/dateUtils';
import StoolDisplay from './StoolDisplay';

// Slide transition for full-screen modal
const Transition = forwardRef<HTMLDivElement, SlideProps>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface StoolEntryFormProps {
  entry: StoolEntryUI;
  isEditing: boolean;
  onUpdate: (updates: Partial<StoolEntryUI>) => void;
  onDelete: () => void;
  patientBirthDate: string;
  previousEntries?: ProgressEntryUI[];
  onStartEdit?: () => void;
  onFinishEdit?: () => void;
  isDeleting?: boolean;
}


const StoolEntryForm: React.FC<StoolEntryFormProps> = ({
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
  const [validationError, setValidationError] = useState<string | null>(null);
  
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

    return (
      <>
        <Card 
          elevation={1}
          sx={{
            transition: 'all 0.3s ease',
            border: '1px solid var(--progress-form-border-stool, #d97706)',
            borderRadius: 2,
            overflow: 'visible',
            backgroundColor: 'transparent', // No background to preserve semantic color-coding
            '&:hover': {
              boxShadow: 2,
              backgroundColor: 'rgba(217, 119, 6, 0.02)' // Very subtle orange tint on hover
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
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {/* Consistency Chip with health-based coloring */}
                  {(entry as any).consistency && (() => {
                    const consistency = (entry as any).consistency;
                    const isHealthy = [2, 3, 4].includes(consistency); // Healthy consistency scores
                    return (
                      <Chip
                        label={`Consistency: ${STOOL_CONSISTENCY[consistency]?.label || consistency}`}
                        size="small"
                        variant="outlined"
                        sx={{
                          borderColor: isHealthy ? '#16a34a' : '#dc2626',
                          color: isHealthy ? '#15803d' : '#b91c1c',
                          backgroundColor: isHealthy ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}
                      />
                    );
                  })()}
                  
                  {/* Color Chip with health-based coloring */}
                  {(entry as any).color && (() => {
                    const color = (entry as any).color;
                    const isHealthy = ['brown'].includes(color); // Healthy colors
                    return (
                      <Chip
                        label={`Color: ${STOOL_COLORS[color]?.label || color}`}
                        size="small"
                        variant="outlined"
                        sx={{
                          borderColor: isHealthy ? '#16a34a' : '#dc2626',
                          color: isHealthy ? '#15803d' : '#b91c1c',
                          backgroundColor: isHealthy ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          fontSize: '0.75rem',
                          fontWeight: 500
                        }}
                      />
                    );
                  })()}
                  
                  {/* Quantity Chip - neutral styling */}
                  {(entry as any).quantity && (
                    <Chip
                      label={`${STOOL_QUANTITIES[(entry as any).quantity]?.label || (entry as any).quantity}`}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: '#6b7280',
                        color: '#374151',
                        backgroundColor: 'rgba(107, 114, 128, 0.1)',
                        fontSize: '0.75rem',
                        fontWeight: 500
                      }}
                    />
                  )}
                </Box>
              </Box>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onStartEdit?.();
                }}
                sx={{
                  color: '#d97706',
                  '&:hover': {
                    backgroundColor: 'rgba(217, 119, 6, 0.1)'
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
              startIcon={isDeleting ? <div>⏳</div> : null}
            >
              {isDeleting ? 'Processing...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }
  
  // Edit mode - render the Material UI form
  const [localState, setLocalState] = useState({
    date: entry.date,
    time: entry.time,
    consistency: entry.consistency,
    color: entry.color,
    quantity: entry.quantity,
    observations: entry.observations || ''
  });
  const [showNotes, setShowNotes] = useState(Boolean(entry.observations));
  const [showNotesDialog, setShowNotesDialog] = useState(false);

  // Memoize options to prevent unnecessary recalculations
  const consistencyOptions = React.useMemo(() => 
    Object.entries(STOOL_CONSISTENCY).map(([score, details]) => ({
      value: score,
      label: details.label,
      description: details.description
    })), 
    []
  );
  
  const colorOptions = React.useMemo(() => 
    Object.entries(STOOL_COLORS).map(([color, details]) => ({
      value: color,
      label: details.label,
      description: details.description
    })),
    []
  );
  
  const quantityOptions = React.useMemo(() => 
    Object.entries(STOOL_QUANTITIES).map(([size, details]) => ({
      value: size,
      label: details.label,
      description: details.description
    })),
    []
  );

  // Update local state when entry prop changes
  useEffect(() => {
    const newState = {
      date: entry.date,
      time: entry.time,
      consistency: entry.consistency,
      color: entry.color,
      quantity: entry.quantity,
      observations: entry.observations || ''
    };
    
    setLocalState(prevState => {
      if (
        newState.date !== prevState.date ||
        newState.time !== prevState.time ||
        newState.consistency !== prevState.consistency ||
        newState.color !== prevState.color ||
        newState.quantity !== prevState.quantity ||
        newState.observations !== prevState.observations
      ) {
        return newState;
      }
      return prevState;
    });
  }, [entry.id, entry.date, entry.time, entry.consistency, entry.color, entry.quantity, entry.observations]);

  // Update showNotes whenever observations changes
  useEffect(() => {
    setShowNotes(Boolean(localState.observations));
  }, [localState.observations]);

  const handleDateTimeUpdate = (updates: { date?: UIDateString; time?: string }) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      ...updates
    };
    setLocalState(updatedState);
  };

  const handleConsistencyChange = (value: any) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      consistency: Number(value) as StoolConsistencyScore
    };
    setLocalState(updatedState);
  };

  const handleColorChange = (value: any) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      color: value as StoolColor
    };
    setLocalState(updatedState);
  };

  const handleQuantityChange = (value: any) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      quantity: value as StoolQuantity
    };
    setLocalState(updatedState);
  };

  const handleNotesUpdate = (observations: string) => {
    // Update local state only - don't save to parent yet
    const updatedState = {
      ...localState,
      observations
    };
    setLocalState(updatedState);
    setShowNotes(Boolean(observations));
  };

  // Handle form completion with validation
  const handleFormDone = () => {
    // Validate form
    if (!localState.consistency || !localState.color || !localState.quantity) {
      setValidationError("All fields are required");
      return;
    }

    // Clear any validation errors
    setValidationError(null);

    // Save all local state to parent
    onUpdate({
      type: 'stool',
      date: localState.date,
      time: localState.time,
      consistency: localState.consistency,
      color: localState.color,
      quantity: localState.quantity,
      observations: localState.observations
    });

    // Call the finish edit handler directly instead of handleDone to avoid double onUpdate call
    if (onFinishEdit) {
      onFinishEdit();
    }
  };

  // Get display text for current values
  const getConsistencyLabel = () => {
    if (!localState.consistency) return "Select consistency";
    const option = consistencyOptions.find(opt => opt.value === localState.consistency.toString());
    return option ? option.label : "Select consistency";
  };
  
  const getColorLabel = () => {
    if (!localState.color) return "Select color";
    const option = colorOptions.find(opt => opt.value === localState.color);
    return option ? option.label : "Select color";
  };
  
  const getQuantityLabel = () => {
    if (!localState.quantity) return "Select quantity";
    const option = quantityOptions.find(opt => opt.value === localState.quantity);
    return option ? option.label : "Select quantity";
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
            background: 'linear-gradient(135deg, #fffdf9 0%, #fef3c7 100%)',
          }
        }}
      >
        {/* Modal Header with Close Button */}
        <AppBar position="relative" elevation={0} sx={{ 
          background: 'linear-gradient(135deg, #d97706, #f59e0b)',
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
            <Biotech sx={{ mr: 2 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Stool Entry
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
                          borderColor: '#d97706'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#92400e'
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
                          borderColor: '#d97706'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#92400e'
                        }
                      }
                    }
                  }}
                />
              </Box>
            </Box>
          </LocalizationProvider>
        </Paper>

        {/* Stool input section */}
        <Paper 
          elevation={2} 
          sx={{ 
            p: 3, 
            mb: 3, 
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            borderRadius: 3
          }}
        >
          <Box display="flex" alignItems="center" mb={2}>
            <EventNote sx={{ color: '#92400e', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#92400e' }}>
              Kitten Stool
            </Typography>
          </Box>
          
          <Box display="flex" flexDirection="column" gap={2}>
            {/* Consistency selector */}
            <FormControl fullWidth size="small">
              <InputLabel>Consistency *</InputLabel>
              <Select
                value={localState.consistency || ''}
                label="Consistency *"
                onChange={(e) => handleConsistencyChange(e.target.value)}
                disabled={!isEditing}
                sx={{
                  backgroundColor: 'white',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#d97706'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#92400e'
                  }
                }}
              >
                {consistencyOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {option.label}
                      </Typography>
                      {option.description && (
                        <Typography variant="caption" sx={{ color: '#6b7280' }}>
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {/* Color selector */}
            <FormControl fullWidth size="small">
              <InputLabel>Color *</InputLabel>
              <Select
                value={localState.color || ''}
                label="Color *"
                onChange={(e) => handleColorChange(e.target.value)}
                disabled={!isEditing}
                sx={{
                  backgroundColor: 'white',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#d97706'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#92400e'
                  }
                }}
              >
                {colorOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {option.label}
                      </Typography>
                      {option.description && (
                        <Typography variant="caption" sx={{ color: '#6b7280' }}>
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {/* Quantity selector */}
            <FormControl fullWidth size="small">
              <InputLabel>Quantity *</InputLabel>
              <Select
                value={localState.quantity || ''}
                label="Quantity *"
                onChange={(e) => handleQuantityChange(e.target.value)}
                disabled={!isEditing}
                sx={{
                  backgroundColor: 'white',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#d97706'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#92400e'
                  }
                }}
              >
                {quantityOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {option.label}
                      </Typography>
                      {option.description && (
                        <Typography variant="caption" sx={{ color: '#6b7280' }}>
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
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
                color: '#92400e',
                borderColor: '#d97706',
                '&:hover': {
                  backgroundColor: '#fffbeb',
                  borderColor: '#92400e'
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
                color: '#92400e',
                opacity: 0.7,
                mt: 2
              }}
            >
              Record stool observations for your kitten's health
            </Typography>
          )}
        </Paper>
        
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
                backgroundColor: '#d97706',
                color: 'white',
                '&:hover': { backgroundColor: '#b45309' },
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
            <NoteAdd sx={{ color: '#d97706' }} />
            Stool Notes
          </DialogTitle>
          <DialogContent>
            <TextField
              value={localState.observations}
              onChange={(e) => handleNotesUpdate(e.target.value)}
              placeholder="Add notes about this stool observation..."
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              autoFocus
              sx={{
                mt: 1,
                '& .MuiOutlinedInput-root': {
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#d97706'
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#92400e'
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
                backgroundColor: '#d97706',
                color: 'white',
                '&:hover': { backgroundColor: '#b45309' }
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

export default React.memo(StoolEntryForm);