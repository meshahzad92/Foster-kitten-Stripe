/**
 * File: PatientStatusView.tsx
 * Path: src/features/patient-records/components/sections/views
 */

import React from 'react';
import { Box, GridLegacy as Grid, Typography, Chip, Card, CardContent } from '@mui/material';
import { 
  Favorite as ActivityIcon,
  Event as CalendarIcon,
  Description as FileTextIcon,
  LocalOffer as TagIcon
} from '@mui/icons-material';
import { PatientProfile } from '@/domain/patient';
import { formatDate } from '@/utils/dates/dateUtils';

interface PatientStatusViewProps {
  patient: PatientProfile;
}

interface InfoFieldProps {
  label: string;
  value: string | React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value, icon, className }) => (
  <Box sx={{ mb: 2 }} className={className}>
    <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block', fontWeight: 500 }}>
      {label}
    </Typography>
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: 1, 
      bgcolor: 'white', 
      px: 2, 
      py: 1.5, 
      borderRadius: 1, 
      border: 2, 
      borderColor: '#7c3aed',
      '&:hover': {
        borderColor: '#6d28d9',
        boxShadow: 1
      },
      transition: 'all 0.2s ease'
    }}>
      {icon && (
        <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
          {icon}
        </Box>
      )}
      <Box sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.875rem', lineHeight: 1.43 }}>
        {value}
      </Box>
    </Box>
  </Box>
);

export const PatientStatusView: React.FC<PatientStatusViewProps> = ({ patient }) => {
  const reasonDisplay = {
    adopted: 'Adopted',
    transferred: 'Transferred',
    deceased: 'Deceased',
    other: 'Other'
  };

  const statusLabel = patient.status.charAt(0).toUpperCase() + patient.status.slice(1);
  
  // Get status color based on patient status
  const getStatusColor = () => {
    switch (patient.status) {
      case 'active':
        return { backgroundColor: '#dcfce7', color: '#166534' }; // green
      case 'completed':
        return { backgroundColor: '#dbeafe', color: '#1d4ed8' }; // blue
      case 'archived':
        return { backgroundColor: '#f3f4f6', color: '#374151' }; // gray
      default:
        return { backgroundColor: '#f3e8ff', color: '#7c3aed' }; // purple
    }
  };
  
  const statusChip = (
    <Chip 
      label={statusLabel}
      size="small"
      sx={{
        ...getStatusColor(),
        fontWeight: 500,
        borderRadius: 2
      }}
    />
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block', fontWeight: 500 }}>
            Status
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
              <ActivityIcon sx={{ fontSize: 16, color: '#7c3aed' }} />
            </Box>
            {statusChip}
          </Box>
        </Box>
      </Grid>
      
      {patient.discharge && (
        <>
          <Grid item xs={12} md={6}>
            <InfoField 
              label="Discharge Date" 
              value={formatDate(new Date(patient.discharge.date), {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
              icon={<CalendarIcon sx={{ fontSize: 16, color: '#3b82f6' }} />}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <InfoField 
              label="Discharge Reason" 
              value={reasonDisplay[patient.discharge.reason]}
              icon={<TagIcon sx={{ fontSize: 16, color: '#10b981' }} />}
            />
          </Grid>

          {patient.discharge.finalAssessment?.notes && (
            <Grid item xs={12}>
              <InfoField 
                label="Notes" 
                value={patient.discharge.finalAssessment.notes}
                icon={<FileTextIcon sx={{ fontSize: 16, color: '#14b8a6' }} />}
              />
            </Grid>
          )}
        </>
      )}
    </Grid>
  );
};