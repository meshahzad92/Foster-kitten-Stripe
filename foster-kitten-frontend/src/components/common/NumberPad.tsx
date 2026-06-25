/**
 * File: NumberPad.tsx
 * Path: src/components/common
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  IconButton,
  Typography,
  Paper,
  GridLegacy as Grid,
  Chip
} from '@mui/material';
import {
  Backspace,
  Clear,
  CheckCircle
} from '@mui/icons-material';

interface NumberPadProps {
  value: string;
  onChange: (value: string) => void;
  onDone?: () => void;
  maxDigits?: number;
  allowDecimal?: boolean;
  decimalPlaces?: number;
  unit?: string;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  'aria-label'?: string;
}

const NumberPad: React.FC<NumberPadProps> = ({
  value,
  onChange,
  onDone,
  maxDigits = 6,
  allowDecimal = true,
  decimalPlaces = 1,
  unit = '',
  disabled = false,
  placeholder = '0.0',
  autoFocus = false,
  'aria-label': ariaLabel = 'Number input'
}) => {
  const [internalValue, setInternalValue] = useState(value);
  const [cursorPosition, setCursorPosition] = useState(value.length);

  // Sync with external value changes
  useEffect(() => {
    setInternalValue(value);
    setCursorPosition(value.length);
  }, [value]);

  // Validation and formatting functions
  const validateInput = useCallback((input: string): string => {
    if (!input) return '';
    
    // Remove any non-numeric characters except decimal point
    let cleaned = input.replace(/[^0-9.]/g, '');
    
    // Handle multiple decimal points - keep only the first one
    const decimalIndex = cleaned.indexOf('.');
    if (decimalIndex !== -1) {
      const beforeDecimal = cleaned.substring(0, decimalIndex);
      const afterDecimal = cleaned.substring(decimalIndex + 1).replace(/\./g, '');
      cleaned = beforeDecimal + '.' + afterDecimal;
    }
    
    // Limit decimal places
    if (allowDecimal && cleaned.includes('.')) {
      const [whole, decimal] = cleaned.split('.');
      if (decimal && decimal.length > decimalPlaces) {
        cleaned = whole + '.' + decimal.substring(0, decimalPlaces);
      }
    } else if (!allowDecimal) {
      cleaned = cleaned.replace(/\./g, '');
    }
    
    // Limit total digits (excluding decimal point)
    const digitsOnly = cleaned.replace('.', '');
    if (digitsOnly.length > maxDigits) {
      return internalValue; // Don't change if exceeds limit
    }
    
    // Don't allow leading zeros unless it's "0." or just "0"
    if (cleaned.length > 1 && cleaned[0] === '0' && cleaned[1] !== '.') {
      cleaned = cleaned.substring(1);
    }
    
    return cleaned;
  }, [allowDecimal, decimalPlaces, maxDigits, internalValue]);

  const updateValue = useCallback((newValue: string) => {
    const validated = validateInput(newValue);
    setInternalValue(validated);
    setCursorPosition(validated.length);
    onChange(validated);
  }, [validateInput, onChange]);

  // Number pad actions
  const handleNumberPress = useCallback((digit: string) => {
    if (disabled) return;
    
    const newValue = internalValue + digit;
    updateValue(newValue);
  }, [internalValue, updateValue, disabled]);

  const handleDecimalPress = useCallback(() => {
    if (disabled || !allowDecimal || internalValue.includes('.')) return;
    
    const newValue = internalValue || '0';
    updateValue(newValue + '.');
  }, [internalValue, updateValue, disabled, allowDecimal]);

  const handleBackspace = useCallback(() => {
    if (disabled || !internalValue) return;
    
    const newValue = internalValue.slice(0, -1);
    updateValue(newValue);
  }, [internalValue, updateValue, disabled]);

  const handleClear = useCallback(() => {
    if (disabled) return;
    
    updateValue('');
  }, [updateValue, disabled]);

  const handleDone = useCallback(() => {
    if (disabled) return;
    
    onDone?.();
  }, [onDone, disabled]);

  // Keyboard event handling for accessibility
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (disabled) return;

    const { key } = event;
    
    // Prevent default for all handled keys
    if (/[0-9]/.test(key) || key === '.' || key === 'Backspace' || key === 'Delete' || key === 'Enter' || key === 'Escape') {
      event.preventDefault();
    }

    if (/[0-9]/.test(key)) {
      handleNumberPress(key);
    } else if (key === '.' && allowDecimal) {
      handleDecimalPress();
    } else if (key === 'Backspace' || key === 'Delete') {
      handleBackspace();
    } else if (key === 'Enter') {
      handleDone();
    } else if (key === 'Escape') {
      handleClear();
    }
  }, [disabled, handleNumberPress, handleDecimalPress, handleBackspace, handleDone, handleClear, allowDecimal]);

  // Button component for number pad
  const NumberButton = ({ 
    children, 
    onClick, 
    disabled: buttonDisabled = false, 
    variant = 'number',
    'aria-label': buttonAriaLabel,
    ...props 
  }: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    variant?: 'number' | 'action' | 'primary';
    'aria-label'?: string;
  }) => (
    <IconButton
      onClick={onClick}
      disabled={disabled || buttonDisabled}
      aria-label={buttonAriaLabel}
      sx={{
        width: '100%',
        // Only apply rectangular layout to Clear/Done buttons, keep decimal and backspace square
        ...(buttonAriaLabel === 'Clear all' || buttonAriaLabel === 'Confirm entry' ? { height: 56 } : { aspectRatio: '1' }),
        minHeight: 56,
        borderRadius: 2,
        fontSize: '1.25rem',
        fontWeight: 600,
        backgroundColor: 
          variant === 'primary' ? '#22c55e' :
          variant === 'action' ? '#f3f4f6' : 
          'white',
        color: 
          variant === 'primary' ? 'white' :
          variant === 'action' ? '#6b7280' :
          '#1f2937',
        border: '1px solid #e5e7eb',
        '&:hover': {
          backgroundColor: 
            variant === 'primary' ? '#16a34a' :
            variant === 'action' ? '#e5e7eb' :
            '#f9fafb',
        },
        '&:disabled': {
          opacity: 0.5,
          cursor: 'not-allowed'
        },
        '&:focus': {
          outline: '2px solid #22c55e',
          outlineOffset: 2
        }
      }}
      {...props}
    >
      {children}
    </IconButton>
  );

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 3,
        backgroundColor: '#f8fffe',
        border: '1px solid #22c55e'
      }}
      onKeyDown={handleKeyDown}
      tabIndex={autoFocus ? 0 : -1}
      role="application"
      aria-label={ariaLabel}
      aria-describedby="number-pad-instructions"
    >
      {/* Display */}
      <Box sx={{ mb: 2 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            backgroundColor: 'white',
            border: '1px solid #d1d5db',
            borderRadius: 2,
            minHeight: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              color: internalValue ? '#1f2937' : '#9ca3af',
              textAlign: 'center',
              fontFamily: 'monospace'
            }}
            aria-live="polite"
            aria-atomic="true"
          >
            {internalValue || placeholder}
          </Typography>
          {unit && (
            <Chip
              label={unit}
              size="small"
              sx={{
                position: 'absolute',
                right: 8,
                backgroundColor: '#22c55e',
                color: 'white',
                fontWeight: 600
              }}
            />
          )}
        </Paper>
      </Box>

      {/* Number Pad Grid */}
      <Grid container spacing={1}>
        {/* First Row */}
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('1')}
            aria-label="1"
          >
            1
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('2')}
            aria-label="2"
          >
            2
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('3')}
            aria-label="3"
          >
            3
          </NumberButton>
        </Grid>

        {/* Second Row */}
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('4')}
            aria-label="4"
          >
            4
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('5')}
            aria-label="5"
          >
            5
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('6')}
            aria-label="6"
          >
            6
          </NumberButton>
        </Grid>

        {/* Third Row */}
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('7')}
            aria-label="7"
          >
            7
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('8')}
            aria-label="8"
          >
            8
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('9')}
            aria-label="9"
          >
            9
          </NumberButton>
        </Grid>

        {/* Fourth Row */}
        <Grid item xs={4}>
          <NumberButton
            onClick={() => handleNumberPress('0')}
            aria-label="0"
          >
            0
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={handleDecimalPress}
            disabled={!allowDecimal || internalValue.includes('.')}
            variant="action"
            aria-label="Decimal point"
          >
            {allowDecimal ? '.' : ''}
          </NumberButton>
        </Grid>
        <Grid item xs={4}>
          <NumberButton
            onClick={handleBackspace}
            disabled={!internalValue}
            variant="action"
            aria-label="Delete last digit"
          >
            <Backspace />
          </NumberButton>
        </Grid>

        {/* Action Row */}
        <Grid item xs={6}>
          <NumberButton
            onClick={handleClear}
            disabled={!internalValue}
            variant="action"
            aria-label="Clear all"
          >
            <Clear sx={{ mr: 1 }} />
            Clear
          </NumberButton>
        </Grid>
        <Grid item xs={6}>
          <NumberButton
            onClick={handleDone}
            variant="primary"
            aria-label="Confirm entry"
          >
            <CheckCircle sx={{ mr: 1 }} />
            Done
          </NumberButton>
        </Grid>
      </Grid>

      {/* Screen reader instructions */}
      <Box
        id="number-pad-instructions"
        sx={{ 
          position: 'absolute',
          left: -10000,
          width: 1,
          height: 1,
          overflow: 'hidden'
        }}
      >
        Use number keys 0-9 to enter digits. 
        {allowDecimal && 'Press period for decimal point. '}
        Press Backspace to delete last digit. 
        Press Escape to clear all. 
        Press Enter to confirm.
      </Box>
    </Paper>
  );
};

export default NumberPad;