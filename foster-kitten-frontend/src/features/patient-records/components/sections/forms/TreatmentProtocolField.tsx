/**
 * File: TreatmentProtocolField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import { 
  Button, 
  TextField, 
  IconButton, 
  Checkbox, 
  FormControlLabel,
  Typography,
  Card,
  CardContent,
  CardHeader
} from "@mui/material";
import { TreatmentProtocol } from '@/domain/diagnosis';
import { Add, Delete } from '@mui/icons-material';

interface TreatmentProtocolFieldProps {
  value: TreatmentProtocol | null;
  onChange: (value: TreatmentProtocol | null) => void;
}

const TreatmentProtocolField: React.FC<TreatmentProtocolFieldProps> = ({ value, onChange }) => {
  const handleAddProtocol = () => {
    onChange({
      description: '',
      instructions: '',
      duration: '',
      followUpRequired: false,
      notes: ''
    });
  };

  const handleUpdateProtocol = (field: keyof TreatmentProtocol, newValue: any) => {
    if (!value) return;
    
    onChange({
      ...value,
      [field]: newValue
    });
  };

  const handleClearProtocol = () => {
    onChange(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end mb-2">
        {!value && (
          <Button
            type="button"
            onClick={handleAddProtocol}
            variant="contained"
            size="small"
            startIcon={<Add sx={{ fontSize: 16 }} />}
            sx={{
              bgcolor: '#7c3aed',
              '&:hover': {
                bgcolor: '#6d28d9'
              }
            }}
          >
            Add Protocol
          </Button>
        )}
      </div>

      {!value ? (
        <div className="text-center p-4 border-2 border-dashed border-purple-200 rounded-md text-purple-500 bg-purple-50/30">
          No treatment protocol added
        </div>
      ) : (
        <Card sx={{ border: '1px solid #e9d5ff', boxShadow: 1 }}>
          <CardHeader 
            sx={{ 
              p: 1.5,
              background: 'linear-gradient(to right, #faf5ff, #f0f4ff80)',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #e9d5ff'
            }}
          >
            <div className="flex-1">
              <TextField
                placeholder="Protocol name"
                value={value.description}
                onChange={e => handleUpdateProtocol('description', e.target.value)}
                size="small"
                variant="outlined"
                fullWidth
                sx={{
                  '& .MuiInputBase-root': {
                    bgcolor: 'white'
                  }
                }}
              />
            </div>
            <IconButton
              onClick={handleClearProtocol}
              size="small"
              sx={{
                color: '#ef4444',
                ml: 1,
                '&:hover': {
                  bgcolor: 'rgba(239, 68, 68, 0.1)'
                }
              }}
            >
              <Delete sx={{ fontSize: 16 }} />
            </IconButton>
          </CardHeader>
          <CardContent sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <div>
              <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                Instructions
              </Typography>
              <TextField
                placeholder="Detailed treatment instructions"
                value={value.instructions}
                onChange={e => handleUpdateProtocol('instructions', e.target.value)}
                multiline
                rows={3}
                size="small"
                variant="outlined"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'white',
                    '& fieldset': {
                      borderColor: '#a855f7',
                      borderWidth: 2
                    },
                    '&:hover fieldset': {
                      borderColor: '#7c3aed'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#7c3aed'
                    }
                  }
                }}
              />
            </div>
            <div>
              <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                Duration
              </Typography>
              <TextField
                placeholder="e.g., 2 weeks"
                value={value.duration || ''}
                onChange={e => handleUpdateProtocol('duration', e.target.value)}
                size="small"
                variant="outlined"
                fullWidth
                sx={{
                  '& .MuiInputBase-root': {
                    bgcolor: 'white'
                  }
                }}
              />
            </div>
            <FormControlLabel
              control={
                <Checkbox
                  checked={value.followUpRequired || false}
                  onChange={(e) => handleUpdateProtocol('followUpRequired', e.target.checked)}
                  sx={{ color: '#7c3aed' }}
                />
              }
              label="Follow-up required"
              sx={{ 
                '& .MuiFormControlLabel-label': { 
                  fontSize: '0.875rem' 
                } 
              }}
            />
            <div>
              <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                Notes
              </Typography>
              <TextField
                placeholder="Additional notes about this protocol"
                value={value.notes || ''}
                onChange={e => handleUpdateProtocol('notes', e.target.value)}
                multiline
                rows={2}
                size="small"
                variant="outlined"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'white',
                    '& fieldset': {
                      borderColor: '#a855f7',
                      borderWidth: 2
                    },
                    '&:hover fieldset': {
                      borderColor: '#7c3aed'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#7c3aed'
                    }
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TreatmentProtocolField;