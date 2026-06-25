/**
 * File: WeightEntryFields.tsx
 * Path: src/features/progress/components/weight
 */

import React from 'react';
import { Scale } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface WeightInputProps {
  id: string;
  value: number | null;
  onChange: (weight: number | null) => void;
  isEditing: boolean;
  disabled?: boolean;
}

const WeightInput: React.FC<WeightInputProps> = ({
  id, value, onChange, isEditing, disabled
}) => {
  // Track the last weight to prevent redundant updates
  const lastUpdateRef = React.useRef<{weight: number | null, time: number}>({
    weight: value,
    time: 0
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.trim();
    
    // Handle empty input
    if (newValue === '') {
      if (lastUpdateRef.current.weight !== null) {
        lastUpdateRef.current = { weight: null, time: Date.now() };
        onChange(null);
      }
      return;
    }
    
    // Ensure we're working with a valid number string
    // Only allow digits and at most one decimal point
    const validNumber = newValue.replace(/[^\d.]/g, '');
    const parts = validNumber.split('.');
    const sanitizedNumber = parts[0] + (parts.length > 1 ? '.' + parts[1] : '');
    
    const weight = parseFloat(sanitizedNumber);
    if (!isNaN(weight)) {
      // Prevent multiple rapid updates with the same value
      const now = Date.now();
      if (lastUpdateRef.current.weight === weight && 
          now - lastUpdateRef.current.time < 100) {
        return;
      }
      
      // Track this update
      lastUpdateRef.current = { weight, time: now };
      
      // Update the input value with the sanitized number
      onChange(weight);
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Label htmlFor={id} className="text-sm text-muted-foreground">Weight (oz)</Label>
        <div className="relative">
          <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id={id}
            type="number"
            placeholder="Weight (oz)"
            value={value ?? ''}
            onChange={handleChange}
            className={cn(
              "pl-10",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            step="0.1"
            disabled={disabled}
            aria-label="Weight in ounces"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm text-muted-foreground">Weight</Label>
      <div className="flex items-center gap-2 px-3 py-2 h-9 rounded-md bg-muted border border-input text-foreground">
        <Scale className="h-4 w-4 text-muted-foreground" />
        <span>{value !== null ? `${value.toFixed(1)} oz` : '---'}</span>
      </div>
    </div>
  );
};

export default WeightInput;