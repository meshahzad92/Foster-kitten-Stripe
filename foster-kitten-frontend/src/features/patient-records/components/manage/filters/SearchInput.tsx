/**
 * File: SearchInput.tsx
 * Path: src/features/patient-records/components/manage/filters
 */

// src/features/patient-records/components/manage/filters/SearchInput.tsx

import React, { useState, useEffect, useRef } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import { Search, Close as X } from '@mui/icons-material';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  debounceMs = 300
}) => {
  // Internal state to handle the input value
  const [inputValue, setInputValue] = useState(value);
  
  // Debounce timer reference
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Update internal state when external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Handle input changes with debounce
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Set a new timer to update the parent after the debounce delay
    debounceTimerRef.current = setTimeout(() => {
      onChange(newValue);
    }, debounceMs);
  };

  // Clear the search
  const handleClear = () => {
    setInputValue('');
    onChange('');
  };

  // Clear the timer on component unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <TextField
      fullWidth
      size="small"
      value={inputValue}
      onChange={handleChange}
      placeholder={placeholder}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search sx={{ color: '#7c3aed' }} />
          </InputAdornment>
        ),
        endAdornment: inputValue && (
          <InputAdornment position="end">
            <IconButton
              onClick={handleClear}
              size="small"
              aria-label="Clear search"
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: '#7c3aed'
                }
              }}
            >
              <X fontSize="small" />
            </IconButton>
          </InputAdornment>
        )
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          bgcolor: 'white',
          '& fieldset': {
            borderColor: '#7c3aed',
            borderWidth: 2
          },
          '&:hover fieldset': {
            borderColor: '#6d28d9'
          },
          '&.Mui-focused fieldset': {
            borderColor: '#7c3aed'
          }
        }
      }}
    />
  );
};

export default SearchInput;