/**
 * File: SexSelector_DEPRECATED.tsx
 * Path: src/components/common/ui
 */

import React from 'react';
import { User } from 'lucide-react';
import { DropdownOption } from '@/components/common/forms/dropdown/types';
import Dropdown from '@/components/common/forms/dropdown';

const SEX_OPTIONS: DropdownOption[] = [
  {
    value: 'male',
    label: 'Male',
    description: 'Male cat/kitten',
    icon: <User className="h-4 w-4 text-blue-500" />
  },
  {
    value: 'female',
    label: 'Female',
    description: 'Female cat/kitten',
    icon: <User className="h-4 w-4 text-pink-500" />
  }
];

interface SexSelectorProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  error?: string;
}

const SexSelector: React.FC<SexSelectorProps> = ({
  value,
  onChange,
  disabled = false,
  label,
  required = false,
  error
}) => {
  const handleDropdownChange = (selectedValue: string) => {
    const syntheticEvent = {
      target: {
        value: selectedValue
      }
    } as React.ChangeEvent<HTMLSelectElement>;
    
    onChange(syntheticEvent);
  };

  return (
    <Dropdown
      value={value}
      onChange={handleDropdownChange}
      options={SEX_OPTIONS}
      label={label || ''}
      placeholder="Select Sex"
      disabled={disabled}
      required={required}
      error={error}
    />
  );
};

export default SexSelector;