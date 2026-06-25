/**
 * File: StoolEntryFields.tsx
 * Path: src/features/progress/components/stool
 */

// src/features/progress/components/StoolEntryFields.tsx

import React, { useMemo } from 'react';
import Dropdown from '@/components/common/forms/dropdown';
import type { DropdownOption } from '@/components/common/forms/dropdown/types';
import type { StoolEntryUI } from '@/types/core/progress';
import type {
  StoolConsistencyScore,
  StoolColor,
  StoolQuantity
} from '@/domain/progress/stool/types';
import {
  STOOL_CONSISTENCY,
  STOOL_COLORS,
  STOOL_QUANTITIES
} from '@/domain/progress/stool/constants';

interface StoolEntryFieldsProps {
  entry: StoolEntryUI;
  onUpdateEntry: (updates: Partial<StoolEntryUI>) => void;
  disabled: boolean;
}

const StoolEntryFields: React.FC<StoolEntryFieldsProps> = ({
  entry,
  onUpdateEntry,
  disabled
}) => {
  const handleConsistencyChange = (value: string) => {
    // Send a complete update that preserves all other fields
    onUpdateEntry({
      type: 'stool',
      consistency: Number(value) as StoolConsistencyScore,
      color: entry.color,           // Preserve existing color
      quantity: entry.quantity      // Preserve existing quantity
    });
  };

  const handleColorChange = (value: string) => {
    // Send a complete update that preserves all other fields
    onUpdateEntry({
      type: 'stool',
      consistency: entry.consistency, // Preserve existing consistency
      color: value as StoolColor,
      quantity: entry.quantity        // Preserve existing quantity
    });
  };

  const handleQuantityChange = (value: string) => {
    // Send a complete update that preserves all other fields
    onUpdateEntry({
      type: 'stool',
      consistency: entry.consistency, // Preserve existing consistency
      color: entry.color,             // Preserve existing color
      quantity: value as StoolQuantity
    });
  };

  // Memoize options to prevent unnecessary recalculations
  const consistencyOptions = useMemo(() => 
    Object.entries(STOOL_CONSISTENCY).map(([score, details]) => ({
      value: score,
      label: details.label,
      description: details.description
    })), 
    []
  );
  
  const colorOptions = useMemo(() => 
    Object.entries(STOOL_COLORS).map(([color, details]) => ({
      value: color,
      label: details.label,
      description: details.description
    })),
    []
  );
  
  const quantityOptions = useMemo(() => 
    Object.entries(STOOL_QUANTITIES).map(([size, details]) => ({
      value: size,
      label: details.label,
      description: details.description
    })),
    []
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <Dropdown
          label="Consistency"
          value={entry.consistency?.toString() || ''}
          onChange={handleConsistencyChange}
          options={consistencyOptions}
          disabled={disabled}
          searchable
          required
        />

        <Dropdown
          label="Color"
          value={entry.color || ''}
          onChange={handleColorChange}
          options={colorOptions}
          disabled={disabled}
          searchable
          required
        />
      </div>

      <Dropdown
        label="Quantity"
        value={entry.quantity || ''}
        onChange={handleQuantityChange}
        options={quantityOptions}
        disabled={disabled}
        required
      />
    </div>
  );
};

export default React.memo(StoolEntryFields);