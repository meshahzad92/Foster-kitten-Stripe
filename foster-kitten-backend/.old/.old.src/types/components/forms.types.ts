/**
 * File: forms.types.ts
 * Path: src/types/components
 */

//src/types/components/forms.types.ts

import { RefObject, ReactNode } from 'react';
import type { Patient } from '../core/patient';
import type { ProgressEntryUI } from '../core/progress';
import type { DropdownOption, ComponentBaseProps, LayoutProps } from './common.types';

// Base Form Types
export interface BaseFormProps extends ComponentBaseProps {
  /** Whether the form is disabled */
  disabled?: boolean;
  /** Whether the form is currently being submitted */
  isSubmitting?: boolean;
  /** Form submission handler */
  onSubmit?: (data: unknown) => void;
  /** Form reset handler */
  onReset?: () => void;
}

export interface FormGroupProps extends ComponentBaseProps {
  /** Group label */
  label: string;
  /** Whether the group is collapsible */
  collapsible?: boolean;
  /** Whether group is expanded (if collapsible) */
  expanded?: boolean;
  /** Group content */
  children: ReactNode;
}

export interface FormLayoutProps extends LayoutProps {
  /** Form layout direction */
  direction?: 'row' | 'column';
  /** Space between form fields */
  fieldSpacing?: number | string;
  /** Whether to show field separators */
  showSeparators?: boolean;
}

// Photo Upload Types
export interface PhotoUploadProps {
  /** URL of the current photo */
  photoUrl?: string;
  /** Whether a photo is currently being uploaded */
  isUploading: boolean;
  /** Handler for when the upload button is clicked */
  onUploadClick: () => void;
  /** Handler for when the delete button is clicked */
  onDeletePhoto: () => void;
  /** Reference to the file input element */
  fileInputRef: RefObject<HTMLInputElement>;
  /** Alt text for the photo */
  altText?: string;
  /** Maximum file size allowed */
  maxSize?: string;
  /** Dimension for width and height */
  dimension?: string;
  /** Handler for when a file is selected */
  onFileSelect?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// Date Picker Types
export interface DatePickerProps {
  /** The current date value in YYYY-MM-DD format */
  date: string | null;
  /** Handler for date selection changes */
  onSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Optional className for additional styling */
  className?: string;
  /** Whether the date is required */
  required?: boolean;
  /** Error message to display */
  error?: string;
}

// Form Field Types
export interface FormFieldProps extends BaseFormProps {
  /** Label for the form field */
  label: string;
  /** Current value of the field */
  value: string;
  /** Handler for value changes */
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Input type (text, number, etc) */
  type?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Error message */
  error?: string;
  /** Helper text to display below the field */
  helperText?: string;
}

// Entry Form Types
export interface EntryFormProps extends BaseFormProps {
  /** The entry being edited */
  entry: ProgressEntryUI;
  /** Handler for entry updates */
  onUpdate: (updates: Partial<ProgressEntryUI>) => void;
  /** Handler for entry deletion */
  onDelete: () => void;
  /** Whether entry is being deleted */
  isDeleting?: boolean;
  /** Form children */
  children: ReactNode | ((isEditing: boolean) => ReactNode);
  /** Whether to collapse form after completion */
  collapseOnDone?: boolean;
  /** Whether form starts expanded */
  initiallyExpanded?: boolean;
}

// Dropdown Types
export interface DropdownProps extends BaseFormProps {
  /** Current selected value */
  value: string;
  /** Handler for value changes */
  onChange: (value: string) => void;
  /** Available options */
  options: DropdownOption[];
  /** Field label */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Whether searching is enabled */
  searchable?: boolean;
  /** Custom render function for options */
  renderOption?: (option: DropdownOption) => ReactNode;
}

// Form Section Types
export interface FormSectionProps extends BaseFormProps {
  /** Section title */
  title: string;
  /** Section description */
  description?: string;
  /** Whether section is expanded */
  isExpanded?: boolean;
  /** Handler for expansion toggle */
  onToggle?: () => void;
  /** Section content */
  children: ReactNode;
}

// Save Status Types
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface SaveStatusProps {
  /** Current save status */
  status: SaveStatus;
  /** Error message if status is error */
  error?: string;
}