/**
 * File: SymptomField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React, { useState } from 'react';
import { Button, TextField, Typography, Box, Chip } from "@mui/material";
import { Add, Close } from '@mui/icons-material';
import { Symptom } from '@/domain/diagnosis';

interface SymptomFieldProps {
  value: Symptom[];
  onChange: (value: Symptom[]) => void;
}

const SymptomField: React.FC<SymptomFieldProps> = ({ value, onChange }) => {
  const [newSymptom, setNewSymptom] = useState('');

  const handleAddSymptom = () => {
    if (!newSymptom.trim()) return;
    
    onChange([
      ...value,
      { description: newSymptom }
    ]);
    
    setNewSymptom('');
  };

  const handleRemoveSymptom = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TextField
            placeholder="Enter symptom"
            value={newSymptom}
            onChange={e => setNewSymptom(e.target.value)}
            size="small"
            variant="outlined"
            sx={{
              flex: 1,
              '& .MuiInputBase-root': {
                bgcolor: 'white'
              }
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSymptom();
              }
            }}
          />
          <Button
            type="button"
            onClick={handleAddSymptom}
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
            Add Symptom
          </Button>
        </Box>

        {value.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {value.map((symptom, index) => (
              <Chip
                key={index}
                label={symptom.description}
                onDelete={() => handleRemoveSymptom(index)}
                deleteIcon={<Close />}
                variant="outlined"
                sx={{
                  backgroundColor: '#f3e8ff',
                  color: '#7c3aed',
                  borderColor: '#c4b5fd',
                  '& .MuiChip-deleteIcon': {
                    color: '#7c3aed',
                    '&:hover': {
                      color: '#5b21b6'
                    }
                  }
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default SymptomField;