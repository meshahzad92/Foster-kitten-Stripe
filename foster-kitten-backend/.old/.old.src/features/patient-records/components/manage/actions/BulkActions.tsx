/**
 * File: BulkActions.tsx
 * Path: src/features/patient-records/components/manage/actions
 */

// src/features/patient-records/components/manage/actions/BulkActions.tsx

import React, { useState } from 'react';
import { Archive, Trash2, X, Check, AlertTriangle, Loader2 } from 'lucide-react';
import DeleteConfirmDialog from '@/features/patient-records/components/manage/actions/DeleteConfirmDialog';

interface BulkActionsProps {
  selectedCount: number;
  onClearSelection: () => void;
  onDeleteSelected: () => Promise<void>;
  onArchiveSelected: () => Promise<void>;
  isDeleting: boolean;
  isArchiving: boolean;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onClearSelection,
  onDeleteSelected,
  onArchiveSelected,
  isDeleting,
  isArchiving
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  const handleDelete = async () => {
    await onDeleteSelected();
    setShowDeleteConfirm(false);
  };

  const handleArchive = async () => {
    await onArchiveSelected();
    setShowArchiveConfirm(false);
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-3 flex flex-wrap items-center gap-2">
      <div className="flex items-center text-amber-700 mr-auto">
        <AlertTriangle className="w-5 h-5 mr-2" />
        <span className="font-medium">{selectedCount} patients selected</span>
      </div>
      
      <button
        onClick={() => setShowArchiveConfirm(true)}
        disabled={isArchiving || isDeleting}
        className="inline-flex items-center px-3 py-1.5 text-sm border border-amber-300 bg-amber-100 text-amber-700 rounded-md hover:bg-amber-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isArchiving ? (
          <>
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            Archiving...
          </>
        ) : (
          <>
            <Archive className="w-4 h-4 mr-1" />
            Archive
          </>
        )}
      </button>
      
      <button
        onClick={() => setShowDeleteConfirm(true)}
        disabled={isDeleting || isArchiving}
        className="inline-flex items-center px-3 py-1.5 text-sm border border-red-300 bg-red-100 text-red-700 rounded-md hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isDeleting ? (
          <>
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            Deleting...
          </>
        ) : (
          <>
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </>
        )}
      </button>
      
      <button
        onClick={onClearSelection}
        disabled={isDeleting || isArchiving}
        className="inline-flex items-center px-3 py-1.5 text-sm bg-white border border-amber-300 text-amber-700 rounded-md hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <X className="w-4 h-4 mr-1" />
        Clear
      </button>

      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={`Delete ${selectedCount} patients?`}
        message="This action cannot be undone. All patient data, including photos and records, will be permanently deleted."
        isDeleting={isDeleting}
      />

      {/* Archive confirmation modal - inline for simplicity */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-900">Archive {selectedCount} patients?</h3>
            <p className="mt-2 text-gray-600">
              This will change the status of selected patients to "Archived". Archived patients will still be available in your records but will be filtered out from active views.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowArchiveConfirm(false)}
                disabled={isArchiving}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleArchive}
                disabled={isArchiving}
                className="px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded hover:bg-amber-700 disabled:opacity-50 flex items-center"
              >
                {isArchiving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Archiving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Archive
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkActions;