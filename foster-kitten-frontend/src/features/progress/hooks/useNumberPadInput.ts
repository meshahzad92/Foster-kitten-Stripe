/**
 * File: useNumberPadInput.ts
 * Path: src/features/progress/hooks
 */

import { useState, useCallback, useRef } from 'react';

interface UseNumberPadInputProps {
  initialValue?: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  decimalPlaces?: number;
}

export const useNumberPadInput = ({
  initialValue = null,
  onChange,
  min = 0,
  max = 9999,
  step = 0.1,
  decimalPlaces = 1
}: UseNumberPadInputProps) => {
  const [showNumberPad, setShowNumberPad] = useState(false);
  const [stringValue, setStringValue] = useState(
    initialValue !== null ? initialValue.toString() : ''
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Convert string to number with validation
  const parseValue = useCallback((str: string): number | null => {
    if (!str || str === '') return null;
    
    const num = parseFloat(str);
    if (isNaN(num)) return null;
    
    // Apply constraints
    if (num < min) return min;
    if (num > max) return max;
    
    // Round to specified decimal places
    return Math.round(num * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);
  }, [min, max, decimalPlaces]);

  // Handle number pad value change
  const handleNumberPadChange = useCallback((value: string) => {
    setStringValue(value);
  }, []);

  // Handle number pad done
  const handleNumberPadDone = useCallback(() => {
    const numericValue = parseValue(stringValue);
    onChange(numericValue);
    setShowNumberPad(false);
    
    // Return focus to input if it exists
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, [stringValue, parseValue, onChange]);

  // Handle opening number pad
  const openNumberPad = useCallback((currentValue?: number | null) => {
    // Update string value to current numeric value
    if (currentValue !== undefined) {
      setStringValue(currentValue !== null ? currentValue.toString() : '');
    }
    setShowNumberPad(true);
  }, []);

  // Handle closing number pad
  const closeNumberPad = useCallback(() => {
    setShowNumberPad(false);
  }, []);

  // Handle input field focus (open number pad)
  const handleInputFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.target.blur(); // Prevent native keyboard
    openNumberPad(initialValue);
  }, [openNumberPad, initialValue]);

  // Handle input field click (open number pad)
  const handleInputClick = useCallback((e: React.MouseEvent<HTMLInputElement>) => {
    e.preventDefault();
    const target = e.target as HTMLInputElement;
    target.blur(); // Prevent native keyboard
    openNumberPad(initialValue);
  }, [openNumberPad, initialValue]);

  return {
    // State
    showNumberPad,
    stringValue,
    inputRef,
    
    // Handlers
    handleNumberPadChange,
    handleNumberPadDone,
    openNumberPad,
    closeNumberPad,
    handleInputFocus,
    handleInputClick,
    
    // Utilities
    parseValue
  };
};