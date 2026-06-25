/**
 * File: common.types.ts
 * Path: src/types/components
 */

//src/types/components/common.types.ts

import { ReactNode } from 'react';

// Dropdown Types
export interface DropdownOption {
  /** Unique value for the option */
  value: string;
  /** Display label for the option */
  label: string;
  /** Optional longer description */
  description?: string;
  /** Optional icon component */
  icon?: ReactNode;
  /** Whether the option is disabled */
  disabled?: boolean;
  /** Optional group this option belongs to */
  group?: string;
}

// Common style props
export interface StyleProps {
  /** Optional CSS class names */
  className?: string;
  /** Optional inline styles */
  style?: React.CSSProperties;
}

// Common loading states
export interface LoadingState {
  /** Whether the component is loading */
  isLoading: boolean;
  /** Optional loading message */
  loadingMessage?: string;
}

// Common error states
export interface ErrorState {
  /** Whether there is an error */
  hasError: boolean;
  /** Error message to display */
  errorMessage?: string;
}

// Common size variants
export type Size = 'small' | 'medium' | 'large';

// Common color variants
export type ColorVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

// Common positioning
export interface Position {
  x: number;
  y: number;
}

// Common dimension props
export interface DimensionProps {
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
}

// Common animation props
export interface AnimationProps {
  /** Whether the component is animated */
  animate?: boolean;
  /** Animation duration in milliseconds */
  duration?: number;
  /** Animation delay in milliseconds */
  delay?: number;
  /** Animation easing function */
  easing?: string;
}

// Common component base props
export interface ComponentBaseProps extends StyleProps {
  /** Component ID */
  id?: string;
  /** Whether component is disabled */
  disabled?: boolean;
  /** Whether component should be rendered */
  hidden?: boolean;
  /** ARIA label */
  'aria-label'?: string;
  /** Test ID for testing */
  'data-testid'?: string;
}

// Common interaction handlers
export interface InteractionHandlers {
  /** Click handler */
  onClick?: (event: React.MouseEvent) => void;
  /** Mouse enter handler */
  onMouseEnter?: (event: React.MouseEvent) => void;
  /** Mouse leave handler */
  onMouseLeave?: (event: React.MouseEvent) => void;
  /** Focus handler */
  onFocus?: (event: React.FocusEvent) => void;
  /** Blur handler */
  onBlur?: (event: React.FocusEvent) => void;
}

// Common form field validation
export interface ValidationProps {
  /** Whether the field is required */
  required?: boolean;
  /** Validation error message */
  error?: string;
  /** Helper text to display */
  helperText?: string;
  /** Whether to show validation state */
  showValidation?: boolean;
  /** Custom validation function */
  validate?: (value: any) => string | undefined;
}

export interface DialogProps extends ComponentBaseProps {
    /** Whether dialog is open */
    isOpen: boolean;
    /** Close handler */
    onClose: () => void;
    /** Dialog title */
    title?: string;
    /** Dialog content */
    children: ReactNode;
  }
  
  // Delete dialog specific props
  export interface DeleteDialogProps {
    /** Whether dialog is open */
    isOpen: boolean;
    /** Close handler */
    onClose: () => void;
    /** Confirm deletion handler */
    onConfirm: () => void;
    /** Whether delete operation is in progress */
    isDeleting: boolean;
    /** Optional custom title */
    title?: string;
    /** Optional custom message */
    message?: string;
  }
  
  // Modal specific props
  export interface ModalProps extends DialogProps {
    /** Whether to show close button */
    showCloseButton?: boolean;
    /** Custom close button content */
    closeButtonContent?: ReactNode;
    /** Modal size variant */
    size?: Size;
    /** Whether to show backdrop */
    showBackdrop?: boolean;
    /** Whether clicking backdrop closes modal */
    closeOnBackdropClick?: boolean;
  }

// Common layout props
export interface LayoutProps extends ComponentBaseProps {
  /** Gap between items */
  gap?: number | string;
  /** Padding around items */
  padding?: number | string;
  /** Margin around component */
  margin?: number | string;
  /** Flex alignment */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Flex justification */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
}

// Icon props
export interface IconProps extends ComponentBaseProps {
  /** Icon size in pixels */
  size?: number;
  /** Icon color */
  color?: string;
  /** Whether the icon should spin */
  spin?: boolean;
}