/**
 * File: EntryForm.tsx
 * Path: src/features/progress/components/common
 */

import React, { ReactElement } from 'react';
import { ChevronDown, ChevronUp, Edit2, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from './BasicCardComponents';
import EntrySummary from '@/features/progress/components/common/EntrySummary';
import type { ProgressEntryUI } from '@/types/core/progress';
import { formatDateForDisplay } from '@/utils/dates/dateUtils';
import { useEntryForm } from '../../hooks/common/useEntryForm';
import { validateEntryWithMessage } from '@/features/progress/utils/common/entryValidation';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Import cn utility for className merging
import { cn } from '@/lib/utils';

interface EnhancedEntryFormProps {
  entry: ProgressEntryUI;
  entries?: ProgressEntryUI[];
  onUpdate: (updates: Partial<ProgressEntryUI>) => void;
  onDelete: () => void;
  isDeleting?: boolean;
  isEditing?: boolean;
  onStartEdit?: () => void;
  onFinishEdit?: () => void;  // Add callback for when editing is finished (incl. cancel)
  children: ReactElement | ((isEditing: boolean) => ReactElement);
  className?: string;
  disabled?: boolean;
  isExpanded?: boolean;  // Add external control for expansion state
  setExpanded?: (expanded: boolean) => void;  // Add callback for expansion state
}

interface DeleteConfirmationDialogProps {
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps & { isNew?: boolean }> = ({
  isDeleting,
  onCancel,
  onConfirm,
  isNew = false
}) => (
  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 border">
      <h3 className="text-lg font-medium">
        {isNew ? 'Cancel Entry' : 'Delete Record'}
      </h3>
      <p className="mt-3 text-sm text-gray-500">
        {isNew 
          ? 'Are you sure you want to cancel this entry? Your changes will be discarded.'
          : 'Are you sure you want to delete this record? This action cannot be undone.'}
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
          disabled={isDeleting}
        >
          Go Back
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
          disabled={isDeleting}
        >
          {isDeleting ? 'Processing...' : (isNew ? 'Discard' : 'Delete')}
        </button>
      </div>
    </div>
  </div>
);

const EnhancedEntryForm: React.FC<EnhancedEntryFormProps> = ({
  entry,
  entries = [],
  onUpdate,
  onDelete,
  isDeleting = false,
  isEditing: externalIsEditing = false,
  onStartEdit,
  onFinishEdit,
  children,
  className = '',
  disabled = false,
  isExpanded: externalIsExpanded,
  setExpanded: externalSetExpanded
}) => {
  // Use the custom hook to manage form state
  const {
    localEntry,
    isEditing,
    isExpanded,
    validationError,
    showDeleteDialog,
    forceUpdate,
    
    setIsExpanded,
    setShowDeleteDialog,
    
    handleEdit,
    handleDone,
    handleCancel,
    handleExpandToggle,
    handleChildUpdates,
    handleConfirmDelete,
    handleCancelDelete
  } = useEntryForm(
    entry, 
    onUpdate,
    onDelete,
    {
      isEditing: externalIsEditing,
      onStartEdit,
      onFinishEdit,
      isExpanded: externalIsExpanded,
      setExpanded: externalSetExpanded,
      validateForm: validateEntryWithMessage
    }
  );

  const formattedDateTime = React.useMemo(() => {
    try {
      if (!localEntry.date || !localEntry.time) return '';
      return `${formatDateForDisplay(localEntry.date)}, ${localEntry.time}`;
    } catch (error) {
      console.error('Error formatting date/time:', error);
      return `${localEntry.date}, ${localEntry.time}`;
    }
  }, [localEntry.date, localEntry.time]);

  const renderChildren = () => {
    if (typeof children === 'function') {
      return children(isEditing);
    }
    return children;
  };

  const childrenWithProps = React.cloneElement(renderChildren() as React.ReactElement, {
    onUpdateEntry: handleChildUpdates
  });

  // This key forces a re-render when the entry changes or editing state changes
  const entryKey = `${entry.id}-${forceUpdate}-${isEditing ? 'editing' : 'not-editing'}`;

  return (
    <div className={`relative ${className} mb-2`} key={entryKey}>
      <Card className={`transition-all duration-200 ${
        isEditing ? 'ring-2 ring-blue-400' : 'hover:shadow-md'
      } ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}>
        <CardHeader className="pb-3">
          <div
            className={`py-2 px-3 ${
              !isEditing && !disabled ? 'cursor-pointer' : ''
            }`}
            onClick={handleExpandToggle}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
                <span className="text-sm font-medium text-muted-foreground mb-1 sm:mb-0">
                  {formattedDateTime}
                </span>
                <div className="sm:flex-1 min-w-0">
                  <EntrySummary entry={localEntry} entries={entries} isEditing={isEditing} />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 mt-1 sm:mt-0">
                {!isEditing && !disabled && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit();
                    }}
                    className="p-1.5 rounded-full text-muted-foreground hover:bg-secondary"
                    aria-label="Edit entry"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                )}
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="border-t pt-4">
            {validationError && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription className="text-sm">
                  {validationError}
                </AlertDescription>
              </Alert>
            )}
            
            {childrenWithProps}

            <div className="flex justify-between items-center mt-4 pt-4 border-t">
              <button
                onClick={() => setShowDeleteDialog(true)}
                disabled={isDeleting || disabled}
                className="text-destructive hover:text-destructive/80 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {isDeleting ? 'Deleting...' : (localEntry.isNew ? 'Cancel' : 'Delete')}
              </button>
              {isEditing && (
                <div className="flex gap-3">
                  <button
                    onClick={handleDone}
                    disabled={disabled}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        )}

        <div className={`
          absolute top-0 left-0 w-1 h-full transition-colors
          ${isEditing ? 'bg-blue-400' : 'bg-green-400'}
        `} />
      </Card>

      {showDeleteDialog && (
        <DeleteConfirmationDialog
          isDeleting={isDeleting}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          isNew={Boolean(localEntry.isNew)}
        />
      )}
    </div>
  );
};

export default React.memo(EnhancedEntryForm);