/**
 * File: popup.types.ts
 * Path: src/types/components
 */

import type { ComponentBaseProps } from './common.types';

export interface SimpleNotesPopupProps extends ComponentBaseProps {
  /** Current value of the notes */
  value: string;
  /** Handler for value changes */
  onChange: (value: string) => void;
  /** Label for the popup */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Whether the popup is disabled */
  disabled?: boolean;
  /** ID for the textarea */
  id?: string;
  /** Maximum length of the text */
  maxLength?: number;
  /** Whether the text is required */
  required?: boolean;
  /** Custom close handler */
  onClose?: () => void;
  /** Whether to show a character count */
  showCharacterCount?: boolean;
  /** CSS class for the textarea */
  textareaClassName?: string;
}