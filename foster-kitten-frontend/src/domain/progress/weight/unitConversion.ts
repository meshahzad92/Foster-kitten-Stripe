/**
 * File: unitConversion.ts
 * Path: src/domain/progress/weight/unitConversion.ts
 * 
 * Utility functions for converting between weight units
 */

export type WeightUnit = 'oz' | 'g';

// Conversion constants
const OZ_TO_GRAMS = 28.35;
const GRAMS_TO_OZ = 0.03527396;

/**
 * Convert weight from one unit to another
 * 
 * @param weight The weight value to convert
 * @param fromUnit The unit of the input weight
 * @param toUnit The unit to convert to
 * @returns The converted weight value
 */
export const convertWeight = (
  weight: number,
  fromUnit: WeightUnit,
  toUnit: WeightUnit
): number => {
  // If units are the same, no conversion needed
  if (fromUnit === toUnit) {
    return weight;
  }

  if (fromUnit === 'oz' && toUnit === 'g') {
    return parseFloat((weight * OZ_TO_GRAMS).toFixed(1));
  }

  if (fromUnit === 'g' && toUnit === 'oz') {
    return parseFloat((weight * GRAMS_TO_OZ).toFixed(1));
  }

  // Should never reach here
  return weight;
};

/**
 * Format weight for display with the correct unit
 * 
 * @param weight The weight value
 * @param unit The unit of the weight
 * @returns Formatted weight string (e.g., "5.5 oz" or "156.0 g")
 */
export const formatWeight = (weight: number, unit: WeightUnit): string => {
  return `${weight.toFixed(1)} ${unit}`;
};

/**
 * Get the appropriate increment/decrement step value based on the unit
 * 
 * @param unit The weight unit
 * @returns Step value appropriate for the unit (0.1 for oz, 1 for g)
 */
export const getWeightStep = (unit: WeightUnit): number => {
  return unit === 'oz' ? 0.1 : 1;
};

/**
 * Calculate the incremented weight value based on the unit
 * 
 * @param weight Current weight value
 * @param unit Weight unit
 * @returns Incremented weight value
 */
export const incrementWeight = (weight: number, unit: WeightUnit): number => {
  const step = getWeightStep(unit);
  return parseFloat((weight + step).toFixed(1));
};

/**
 * Calculate the decremented weight value based on the unit
 * 
 * @param weight Current weight value
 * @param unit Weight unit
 * @returns Decremented weight value, never below 0
 */
export const decrementWeight = (weight: number, unit: WeightUnit): number => {
  const step = getWeightStep(unit);
  return parseFloat((Math.max(0, weight - step)).toFixed(1));
};