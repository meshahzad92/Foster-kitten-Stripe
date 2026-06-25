/**
 * File: PatientInfoView.tsx
 * Path: src/features/patient-records/components/sections/views
 */

import React from 'react';
import { Box, GridLegacy as Grid, Typography, Chip } from '@mui/material';
import { 
  CalendarMonth as CalendarIcon,
  Event as CalendarDaysIcon,
  Pets as CatIcon,
  AutoAwesome as SparklesIcon,
  Description as FileTextIcon,
  Favorite as HeartIcon
} from '@mui/icons-material';
import { formatDate } from '@/utils/dates/dateUtils';
import type { PatientProfile } from '@/domain/patient';
import { formatAge } from '@/features/analytics/types/growth';

interface PatientInfoViewProps {
  patient: PatientProfile;
}

interface InfoFieldProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value, icon, className }) => (
  <Box sx={{ mb: 2 }} className={className}>
    <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block', fontWeight: 500 }}>
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {icon && (
        <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
          {icon}
        </Box>
      )}
      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

export const PatientInfoView: React.FC<PatientInfoViewProps> = ({ patient }) => {
  const age = formatAge(
    Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24))
  );
  
  const sexIcon = (
    <Chip 
      label={patient.intake.initialAssessment.sex === 'male' ? '♂' : '♀'}
      size="small"
      sx={{
        height: 20,
        px: 1,
        fontWeight: 'bold',
        bgcolor: patient.intake.initialAssessment.sex === 'male' ? '#e5e7eb' : '#f3f4f6',
        color: patient.intake.initialAssessment.sex === 'male' ? '#374151' : '#111827'
      }}
    />
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <InfoField 
          label="Name" 
          value={patient.name}
          icon={<SparklesIcon sx={{ fontSize: 16, color: '#f59e0b' }} />}
        />
      </Grid>
      
      <Grid item xs={12} md={6}>
        <InfoField 
          label="Age" 
          value={age}
          icon={<HeartIcon sx={{ fontSize: 16, color: '#ef4444' }} />}
        />
      </Grid>
      
      <Grid item xs={12} md={6}>
        <InfoField 
          label="Date of Birth" 
          value={formatDate(new Date(patient.dateOfBirth), {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
          icon={<CalendarIcon sx={{ fontSize: 16, color: '#3b82f6' }} />}
        />
      </Grid>
      
      <Grid item xs={12} md={6}>
        <InfoField 
          label="Intake Date" 
          value={formatDate(new Date(patient.intake.date), {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
          icon={<CalendarDaysIcon sx={{ fontSize: 16, color: '#10b981' }} />}
        />
      </Grid>
      
      <Grid item xs={12} md={6}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block', fontWeight: 500 }}>
            Sex
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {sexIcon}
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
              {patient.intake.initialAssessment.sex.charAt(0).toUpperCase() + 
               patient.intake.initialAssessment.sex.slice(1)}
            </Typography>
          </Box>
        </Box>
      </Grid>
      
      {patient.intake.initialAssessment.breed && (
        <Grid item xs={12} md={6}>
          <InfoField 
            label="Breed" 
            value={patient.intake.initialAssessment.breed}
            icon={<CatIcon sx={{ fontSize: 16, color: '#7c3aed' }} />}
          />
        </Grid>
      )}
      
      {patient.intake.initialAssessment.notes && (
        <Grid item xs={12}>
          <InfoField 
            label="Notes" 
            value={patient.intake.initialAssessment.notes}
            icon={<FileTextIcon sx={{ fontSize: 16, color: '#14b8a6' }} />}
          />
        </Grid>
      )}
    </Grid>
  );
};

export default PatientInfoView;