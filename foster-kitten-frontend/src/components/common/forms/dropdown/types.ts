/**
 * File: types.ts
 * Path: src/components/common/forms/dropdown
 */

//src/components/common/forms/dropdown/types.ts
import { ReactNode } from 'react';

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

export interface DropdownProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void; // Added onBlur handler
  options: DropdownOption[];
  label: string;
  placeholder?: string;
  icon?: ReactNode;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  buttonClassName?: string; // New prop for styling the dropdown button separately
  searchable?: boolean;
  loading?: boolean;
}

export interface FilteredOptionsProps {
  options: DropdownOption[];
  searchTerm: string;
}

export interface OptionButtonProps {
  option: DropdownOption;
  isSelected: boolean;
  onClick: () => void;
}