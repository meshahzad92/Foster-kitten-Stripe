/**
 * File: DatePicker.tsx
 * Path: src/components/common/forms
 */

// src/components/common/forms/DatePicker.tsx
import React from 'react';
import type { UIDateString } from '@/types/core/progress';
import { isValidDateString } from '@/utils/dates/dateUtils';

interface DatePickerProps {
  /** The label for the date picker */
  label: string;
  /** The current date value in YYYY-MM-DD format */
  date: UIDateString | null;
  /** Handler for date selection changes */
  onSelect: (e: { target: { value: string } }) => void;
  /** Handler for blur events */
  onBlur?: () => void;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Whether the field is required */
  required?: boolean;
  /** Optional className for additional styling */
  className?: string;
  /** Error message to display */
  error?: string;
  /** Custom validation function */
  validate?: (date: string) => string | undefined;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  date,
  onSelect,
  onBlur,
  disabled = false,
  required = false,
  className = '',
  error,
  validate
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    
    // First do basic format validation
    if (newValue === '' || isValidDateString(newValue)) {
      // Pass the event to parent component
      onSelect(event);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type="date"
        value={date || ''}
        onChange={handleChange}
        onBlur={onBlur}
        disabled={disabled}
        required={required}
        className={`
          w-full px-4 py-2.5 
          bg-white 
          border-2 ${error ? 'border-red-300' : 'border-[#a3e0c6]'}
          rounded-lg 
          focus:ring-2 ${error ? 'focus:ring-red-200 focus:border-red-500' : 'focus:ring-[#7fcfaa]/30 focus:border-[#7fcfaa]'}
          disabled:bg-gray-50 disabled:text-gray-500
          ${className}
        `.trim()}
      />
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default DatePicker;