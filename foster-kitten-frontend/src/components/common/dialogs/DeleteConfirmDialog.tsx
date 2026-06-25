/**
 * File: DeleteConfirmDialog.tsx
 * Path: src/components/common/dialogs
 */

import React from 'react';
import { 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box
} from '@mui/material';
import { 
  HourglassEmpty as Loader2Icon 
} from '@mui/icons-material';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  title = 'Delete Record',
  message = 'Are you sure you want to delete this record? This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
}) => {
  return (
    <Dialog 
      open={isOpen} 
      onClose={() => !isDeleting && onClose()}
      maxWidth="sm"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 2,
          border: '1px solid #e5e7eb'
        }
      }}
    >
      <DialogTitle sx={{ color: '#dc2626', fontWeight: 600 }}>
        {title}
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" color="text.primary">
          {message}
        </Typography>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={isDeleting}
          variant="outlined"
          sx={{
            borderRadius: 3,
            borderColor: '#e5e7eb',
            color: 'text.secondary',
            '&:hover': {
              borderColor: '#d1d5db',
              bgcolor: '#f9fafb'
            }
          }}
        >
          {cancelLabel}
        </Button>
        
        <Button 
          onClick={onConfirm}
          disabled={isDeleting}
          variant="contained"
          color="error"
          startIcon={isDeleting ? <Loader2Icon className="animate-spin" /> : undefined}
          sx={{
            borderRadius: 3,
            bgcolor: '#ef4444',
            '&:hover': {
              bgcolor: '#dc2626'
            }
          }}
        >
          {isDeleting ? 'Deleting...' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmDialog;
