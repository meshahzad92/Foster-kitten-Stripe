/**
 * File: DeleteButton_DEPRECATED.tsx
 * Path: src/components/common/buttons
 */

import React from 'react';
import { Trash2, Loader2 } from 'lucide-react';

interface DeleteButtonProps {
  /** Callback function to open the custom confirmation dialog */
  onDelete: () => void | Promise<void>;
  /** Loading state to show spinner and disable button */
  isDeleting: boolean;
  /** Optional className for additional styling */
  className?: string;
}

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onDelete,
  isDeleting,
  className = '',
}) => (
  <button
    onClick={onDelete}
    className={`text-red-500 hover:text-red-700 transition-colors ${className}`.trim()}
    aria-label="Delete row"
    disabled={isDeleting}
    type="button"
  >
    {isDeleting ? (
      <Loader2 className="h-4 w-4 animate-spin" />
    ) : (
      <Trash2 className="h-4 w-4" />
    )}
  </button>
);

export default DeleteButton;
