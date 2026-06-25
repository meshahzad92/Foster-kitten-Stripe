/**
 * File: PatientStatusBadge.tsx
 * Path: src/features/patient-records/components/common
 */

// src/features/patient-records/components/common/PatientStatusBadge.tsx

import React from 'react';
import { Chip } from '@mui/material';
import { Pets as Cat, CheckCircle, Archive } from '@mui/icons-material';
import type { PatientStatus } from '@/domain/patient';

interface PatientStatusBadgeProps {
  status: PatientStatus;
}

const PatientStatusBadge: React.FC<PatientStatusBadgeProps> = ({ status }) => {
  // Map status to icons, labels, and styles
  const statusConfig: Record<PatientStatus, {
    icon: React.ReactElement;
    label: string;
    sx: any;
  }> = {
    active: {
      icon: <Cat sx={{ fontSize: 16 }} />,
      label: 'Active',
      sx: {
        bgcolor: '#dcfce7',
        color: '#166534',
        border: '1px solid #86efac',
        '& .MuiChip-icon': {
          color: '#166534'
        }
      }
    },
    completed: {
      icon: <CheckCircle sx={{ fontSize: 16 }} />,
      label: 'Completed',
      sx: {
        bgcolor: '#dbeafe',
        color: '#1d4ed8',
        border: '1px solid #93c5fd',
        '& .MuiChip-icon': {
          color: '#1d4ed8'
        }
      }
    },
    archived: {
      icon: <Archive sx={{ fontSize: 16 }} />,
      label: 'Archived',
      sx: {
        bgcolor: '#f3f4f6',
        color: '#374151',
        border: '1px solid #d1d5db',
        '& .MuiChip-icon': {
          color: '#374151'
        }
      }
    }
  };

  const config = statusConfig[status];

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      size="small"
      sx={{
        ...config.sx,
        fontSize: '0.75rem',
        fontWeight: 500,
        height: 24
      }}
    />
  );
};

export default PatientStatusBadge;