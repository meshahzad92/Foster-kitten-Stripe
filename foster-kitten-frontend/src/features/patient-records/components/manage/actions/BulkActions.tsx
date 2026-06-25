/**
 * File: BulkActions.tsx
 * Path: src/features/patient-records/components/manage/actions
 */

// src/features/patient-records/components/manage/actions/BulkActions.tsx

import React, { useState } from 'react';
import {
  Alert,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  CircularProgress,
  Stack
} from '@mui/material';
import {
  Archive,
  Delete as Trash2,
  Close as X,
  Check,
  Warning as AlertTriangle
} from '@mui/icons-material';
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
    <>
      <Alert 
        severity="warning"
        icon={<AlertTriangle />}
        sx={{
          bgcolor: '#fef3c7',
          border: '2px solid #fbbf24',
          '& .MuiAlert-icon': {
            color: '#f59e0b'
          },
          '& .MuiAlert-action': {
            pt: { xs: 1, sm: 0 },
            alignItems: { xs: 'stretch', sm: 'center' }
          }
        }}
        action={
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={1}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            <Button
              onClick={() => setShowArchiveConfirm(true)}
              disabled={isArchiving || isDeleting}
              variant="contained"
              size="small"
              fullWidth
              startIcon={isArchiving ? <CircularProgress size={16} /> : <Archive />}
              sx={{
                bgcolor: '#f59e0b',
                color: 'white',
                whiteSpace: 'nowrap',
                minWidth: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  bgcolor: '#d97706'
                },
                '&:disabled': {
                  bgcolor: '#fbbf24',
                  color: 'rgba(255, 255, 255, 0.7)'
                }
              }}
            >
              {isArchiving ? 'Archiving...' : 'Archive'}
            </Button>
            
            <Button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isDeleting || isArchiving}
              variant="contained"
              size="small"
              fullWidth
              startIcon={isDeleting ? <CircularProgress size={16} /> : <Trash2 />}
              sx={{
                bgcolor: '#ef4444',
                color: 'white',
                whiteSpace: 'nowrap',
                minWidth: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  bgcolor: '#dc2626'
                },
                '&:disabled': {
                  bgcolor: '#f87171',
                  color: 'rgba(255, 255, 255, 0.7)'
                }
              }}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
            
            <Button
              onClick={onClearSelection}
              disabled={isDeleting || isArchiving}
              variant="outlined"
              size="small"
              fullWidth
              startIcon={<X />}
              sx={{
                borderColor: '#f59e0b',
                color: '#92400e',
                whiteSpace: 'nowrap',
                minWidth: { xs: '100%', sm: 'auto' },
                '&:hover': {
                  borderColor: '#d97706',
                  bgcolor: '#fef3c7'
                }
              }}
            >
              Clear
            </Button>
          </Stack>
        }
      >
        <Typography variant="body2" fontWeight={500}>
          {selectedCount} patients selected
        </Typography>
      </Alert>

      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={`Delete ${selectedCount} patients?`}
        message="This action cannot be undone. All patient data, including photos and records, will be permanently deleted."
        isDeleting={isDeleting}
      />

      {/* Archive confirmation dialog */}
      <Dialog
        open={showArchiveConfirm}
        onClose={() => !isArchiving && setShowArchiveConfirm(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Archive {selectedCount} patients?</DialogTitle>
        <DialogContent>
          <Typography>
            This will change the status of selected patients to "Archived". Archived patients will still be available in your records but will be filtered out from active views.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setShowArchiveConfirm(false)}
            disabled={isArchiving}
            variant="outlined"
            sx={{
              borderColor: 'grey.300',
              color: 'text.secondary',
              '&:hover': {
                borderColor: 'grey.400',
                bgcolor: 'grey.50'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleArchive}
            disabled={isArchiving}
            variant="contained"
            startIcon={isArchiving ? <CircularProgress size={16} /> : <Check />}
            sx={{
              bgcolor: '#f59e0b',
              '&:hover': {
                bgcolor: '#d97706'
              }
            }}
          >
            {isArchiving ? 'Archiving...' : 'Archive'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BulkActions;