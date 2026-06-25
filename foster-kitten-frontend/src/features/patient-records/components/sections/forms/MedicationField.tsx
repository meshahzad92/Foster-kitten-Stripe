/**
 * File: MedicationField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import { 
  Button, 
  TextField, 
  IconButton, 
  Typography, 
  Card, 
  CardContent, 
  CardHeader, 
  CardActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextareaAutosize
} from "@mui/material";
import { Add, Delete } from '@mui/icons-material';
import { Medication } from '@/domain/diagnosis';
import { MEDICATIONS } from '@/domain/diagnosis';

interface MedicationFieldProps {
  value: Medication[];
  onChange: (value: Medication[]) => void;
}

const MedicationField: React.FC<MedicationFieldProps> = ({ value, onChange }) => {
  const handleAddMedication = () => {
    onChange([
      ...value,
      { name: '' }
    ]);
  };

  const handleUpdateMedication = (index: number, field: keyof Medication, newValue: string) => {
    const updated = [...value];
    updated[index] = { ...updated[index], [field]: newValue };
    onChange(updated);
  };

  const handleRemoveMedication = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  // Get medication names from constants for suggestions
  const medicationOptions = Object.values(MEDICATIONS).map(med => med.name);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end mb-2">
        <Button
          type="button"
          onClick={handleAddMedication}
          variant="contained"
          size="small"
          startIcon={<Add />}
          sx={{
            bgcolor: '#7c3aed',
            '&:hover': {
              bgcolor: '#6d28d9'
            }
          }}
        >
          Add Medication
        </Button>
      </div>

      {value.length === 0 ? (
        <div className="text-center p-4 border-2 border-dashed border-purple-200 rounded-md text-purple-500 bg-purple-50/30">
          No medications added
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((medication, index) => (
            <Card key={index} className="border border-purple-100 shadow-sm">
              <CardHeader className="p-3 bg-gradient-to-r from-purple-50 to-indigo-50/50 flex flex-row items-center justify-between">
                <div className="flex-1">
                  <FormControl fullWidth size="small">
                    <Select
                      value={medication.name}
                      onChange={(e) => handleUpdateMedication(index, 'name', e.target.value)}
                      displayEmpty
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
                    >
                      <MenuItem value="" disabled>
                        Select medication
                      </MenuItem>
                      {medicationOptions.map((option, i) => (
                        <MenuItem key={i} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </div>
                <IconButton
                  onClick={() => handleRemoveMedication(index)}
                  size="small"
                  sx={{
                    color: '#ef4444',
                    ml: 1,
                    '&:hover': {
                      bgcolor: 'rgba(239, 68, 68, 0.1)'
                    }
                  }}
                >
                  <Delete />
                </IconButton>
              </CardHeader>
              <CardContent className="p-3 space-y-3">
                <div className="space-y-2">
                  <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>Dosage</Typography>
                  <TextField
                    placeholder="e.g., 5mg/kg PO BID"
                    value={medication.dosage || ''}
                    onChange={e => handleUpdateMedication(index, 'dosage', e.target.value)}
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
                <div className="space-y-2">
                  <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>Frequency</Typography>
                  <TextField
                    placeholder="e.g., twice daily"
                    value={medication.frequency || ''}
                    onChange={e => handleUpdateMedication(index, 'frequency', e.target.value)}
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
                <div className="space-y-2">
                  <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>Duration</Typography>
                  <TextField
                    placeholder="e.g., 7 days"
                    value={medication.duration || ''}
                    onChange={e => handleUpdateMedication(index, 'duration', e.target.value)}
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
                <div className="space-y-2">
                  <Typography variant="caption" sx={{ display: 'block', mb: 1, fontSize: '0.75rem', fontWeight: 500 }}>Notes</Typography>
                  <TextField
                    placeholder="Additional instructions or notes"
                    value={medication.notes || ''}
                    onChange={e => handleUpdateMedication(index, 'notes', e.target.value)}
                    multiline
                    rows={2}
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicationField;