/**
 * File: ConnectButton.tsx
 * Path: src/features/home/components
 */

import React from 'react';
import { Fab } from '@mui/material';
import { Email } from '@mui/icons-material';

interface ConnectButtonProps {
  onClick: () => void;
}

const ConnectButton: React.FC<ConnectButtonProps> = ({ onClick }) => (
  <Fab
    onClick={onClick}
    color="success"
    aria-label="Connect with us"
    sx={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      backgroundColor: '#f0fdf4',
      color: '#16a34a',
      '&:hover': {
        backgroundColor: '#dcfce7',
      },
      boxShadow: 3,
    }}
  >
    <Email />
  </Fab>
);

export default ConnectButton;