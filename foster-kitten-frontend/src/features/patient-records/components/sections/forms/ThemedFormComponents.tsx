/**
 * File: ThemedFormComponents.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import { 
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  TextFieldProps
} from '@mui/material';

/**
 * Example components showing how to use the new semantic tokens for section-specific styling
 * while maintaining the visual identity of each section
 */

interface ThemedSelectProps {
  section: 'diagnosis' | 'info' | 'status' | 'vitals';
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  children: React.ReactNode;
}

export const ThemedSelect: React.FC<ThemedSelectProps> = ({
  section,
  value,
  onValueChange,
  placeholder,
  children
}) => {
  return (
    <FormControl fullWidth variant="outlined">
      <InputLabel>{placeholder}</InputLabel>
      <Select
        value={value}
        onChange={(e) => onValueChange(e.target.value as string)}
        label={placeholder}
        sx={{
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#7c3aed',
            borderWidth: 2
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#6d28d9'
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#7c3aed'
          }
        }}
      >
        {children}
      </Select>
    </FormControl>
  );
};

interface ThemedInputProps {
  section: 'diagnosis' | 'info' | 'status' | 'vitals';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  className?: string;
}

export const ThemedInput: React.FC<ThemedInputProps> = ({
  section,
  value,
  onChange,
  placeholder,
  className = ''
}) => {
  return (
    <TextField
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      variant="outlined"
      fullWidth
      className={className}
      sx={{
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: '#7c3aed',
          borderWidth: 2
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: '#6d28d9'
        },
        '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: '#7c3aed'
        }
      }}
    />
  );
};

interface ThemedTextareaProps {
  section: 'diagnosis' | 'info' | 'status' | 'vitals';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  rows?: number;
  className?: string;
}

export const ThemedTextarea: React.FC<ThemedTextareaProps> = ({
  section,
  value,
  onChange,
  placeholder,
  rows = 4,
  className = ''
}) => {
  return (
    <TextField
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      multiline
      rows={rows}
      variant="outlined"
      fullWidth
      className={className}
      sx={{
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: '#7c3aed',
          borderWidth: 2
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: '#6d28d9'
        },
        '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: '#7c3aed'
        }
      }}
    />
  );
};