/**
 * File: NumberPadInput.tsx
 * Path: src/components/common
 */

import React from 'react';
import {
  TextField,
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
  IconButton
} from '@mui/material';
import { Close, Edit } from '@mui/icons-material';
import NumberPad from './NumberPad';
import { useNumberPadInput } from '@/features/progress/hooks/useNumberPadInput';

interface NumberPadInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  label?: string;
  placeholder?: string;
  unit?: string;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  required?: boolean;
  min?: number;
  max?: number;
  decimalPlaces?: number;
  variant?: 'outlined' | 'filled' | 'standard';
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  sx?: object;
  'aria-label'?: string;
}

const NumberPadInput: React.FC<NumberPadInputProps> = ({
  value,
  onChange,
  label,
  placeholder = '0.0',
  unit = '',
  disabled = false,
  error = false,
  helperText,
  required = false,
  min = 0,
  max = 9999,
  decimalPlaces = 1,
  variant = 'outlined',
  size = 'medium',
  fullWidth = true,
  sx = {},
  'aria-label': ariaLabel,
  ...props
}) => {
  const {
    showNumberPad,
    stringValue,
    inputRef,
    handleNumberPadChange,
    handleNumberPadDone,
    openNumberPad,
    closeNumberPad,
    handleInputFocus,
    handleInputClick
  } = useNumberPadInput({
    initialValue: value,
    onChange,
    min,
    max,
    decimalPlaces
  });

  // Format display value
  const displayValue = value !== null ? value.toString() : '';

  return (
    <>
      {/* Input Field */}
      <TextField
        ref={inputRef}
        value={displayValue}
        label={label}
        placeholder={placeholder}
        disabled={disabled}
        error={error}
        helperText={helperText}
        required={required}
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        onFocus={handleInputFocus}
        onClick={handleInputClick}
        inputProps={{
          readOnly: true,
          'aria-label': ariaLabel || `${label} input`,
          'aria-describedby': helperText ? `${label}-helper-text` : undefined,
          style: {
            cursor: disabled ? 'not-allowed' : 'pointer',
            caretColor: 'transparent', // Hide cursor
            textAlign: 'center',
            fontSize: size === 'small' ? '1rem' : '1.25rem',
            fontWeight: 600,
            fontFamily: 'monospace'
          }
        }}
        InputProps={{
          endAdornment: unit ? (
            <Box
              component="span"
              sx={{
                backgroundColor: '#22c55e',
                color: 'white',
                px: 1,
                py: 0.5,
                borderRadius: 1,
                fontSize: '0.875rem',
                fontWeight: 600,
                ml: 1
              }}
            >
              {unit}
            </Box>
          ) : (
            !disabled && (
              <IconButton
                size="small"
                onClick={(e) => {
                  e.preventDefault();
                  openNumberPad(value);
                }}
                aria-label="Open number pad"
                sx={{
                  color: '#22c55e',
                  '&:hover': {
                    backgroundColor: '#f0fdf4'
                  }
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            )
          )
        }}
        sx={{
          ...sx,
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: disabled ? undefined : '#22c55e'
            },
            '&.Mui-focused fieldset': {
              borderColor: '#15803d',
              borderWidth: 2
            },
            '&.Mui-error fieldset': {
              borderColor: '#dc2626'
            }
          }
        }}
        {...props}
      />

      {/* Number Pad Dialog */}
      <Dialog
        open={showNumberPad}
        onClose={closeNumberPad}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            margin: 1,
            maxHeight: 'calc(100vh - 16px)',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pb: 1
        }}>
          <Box>
            {label && (
              <Box component="span" sx={{ fontWeight: 600, color: '#15803d' }}>
                {label}
              </Box>
            )}
          </Box>
          <IconButton
            onClick={closeNumberPad}
            size="small"
            aria-label="Close number pad"
            sx={{
              color: '#6b7280',
              '&:hover': {
                backgroundColor: '#f3f4f6'
              }
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pb: 3 }}>
          <NumberPad
            value={stringValue}
            onChange={handleNumberPadChange}
            onDone={handleNumberPadDone}
            allowDecimal={decimalPlaces > 0}
            decimalPlaces={decimalPlaces}
            unit={unit}
            placeholder={placeholder}
            autoFocus={true}
            aria-label={`${label || 'Number'} input pad`}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NumberPadInput;