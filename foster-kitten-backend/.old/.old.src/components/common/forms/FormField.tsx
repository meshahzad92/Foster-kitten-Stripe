/**
 * File: FormField.tsx
 * Path: src/components/common/forms
 */

// src/components/common/forms/FormField.tsx

import React from 'react';

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur?: () => void;
  disabled?: boolean;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  autoFocus?: boolean;
  type?: string;
  error?: string;
  helperText?: string;
  // Added validation props
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  onBlur,
  disabled = false,
  required = false,
  multiline = false,
  rows = 3,
  autoFocus = false,
  type = 'text',
  error,
  helperText,
  // Added validation props with defaults
  minLength,
  maxLength,
  min,
  max
}) => {
  const id = React.useId();
  const inputClasses = `
    w-full px-4 py-2.5 
    bg-white 
    border-2 border-[#a3e0c6] 
    rounded-lg 
    focus:ring-2 focus:ring-[#7fcfaa]/30 focus:border-[#7fcfaa]
    disabled:bg-gray-50 disabled:text-gray-500
    ${error ? 'border-red-300 focus:ring-red-200 focus:border-red-500' : ''}
  `;

  const commonProps = {
    id,
    value,
    onChange,
    onBlur,
    disabled,
    required,
    autoFocus,
    className: inputClasses,
    minLength,
    maxLength,
    ...(type === 'number' ? { min, max } : {})
  };

  return (
    <div className="space-y-2">
      <label 
        htmlFor={id}
        className="block text-sm font-medium text-gray-700"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {multiline ? (
        <textarea
          {...commonProps}
          rows={rows}
        />
      ) : (
        <input
          {...commonProps}
          type={type}
        />
      )}

      {(error || helperText) && (
        <p className={`text-sm ${error ? 'text-red-500' : 'text-gray-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
};

export default FormField;