/**
 * File: WeightUnitContext.tsx
 * Path: src/features/progress/context/WeightUnitContext.tsx
 * 
 * Context for managing the global weight unit preference
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { WeightUnit } from '@/domain/progress/weight/unitConversion';

// Key for storing preference in localStorage
const WEIGHT_UNIT_STORAGE_KEY = 'kitten-weight-unit-preference';

// Define the context shape
interface WeightUnitContextType {
  weightUnit: WeightUnit;
  setWeightUnit: (unit: WeightUnit) => void;
  toggleWeightUnit: () => void;
}

// Create context with default values
const WeightUnitContext = createContext<WeightUnitContextType>({
  weightUnit: 'oz',
  setWeightUnit: () => {},
  toggleWeightUnit: () => {},
});

// Custom hook for consuming this context
export const useWeightUnit = () => useContext(WeightUnitContext);

// Provider component to wrap the application
export const WeightUnitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize from localStorage or default to 'oz'
  const [weightUnit, setWeightUnitState] = useState<WeightUnit>(() => {
    try {
      const storedUnit = localStorage.getItem(WEIGHT_UNIT_STORAGE_KEY);
      return (storedUnit === 'oz' || storedUnit === 'g') ? storedUnit : 'oz';
    } catch (e) {
      // In case of any localStorage errors
      return 'oz';
    }
  });

  // Update localStorage when preference changes
  useEffect(() => {
    try {
      localStorage.setItem(WEIGHT_UNIT_STORAGE_KEY, weightUnit);
    } catch (e) {
      console.error('Failed to store weight unit preference:', e);
    }
  }, [weightUnit]);

  // Set weight unit
  const setWeightUnit = useCallback((unit: WeightUnit) => {
    setWeightUnitState(unit);
  }, []);

  // Toggle between 'oz' and 'g'
  const toggleWeightUnit = useCallback(() => {
    setWeightUnitState(prev => prev === 'oz' ? 'g' : 'oz');
  }, []);

  // Context value
  const value = {
    weightUnit,
    setWeightUnit,
    toggleWeightUnit,
  };

  return (
    <WeightUnitContext.Provider value={value}>
      {children}
    </WeightUnitContext.Provider>
  );
};

export default WeightUnitContext;