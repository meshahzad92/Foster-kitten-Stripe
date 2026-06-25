/**
 * File: CaregiverInfoView.tsx
 * Path: src/features/caregiver/components/sections/views
 */

import React from 'react';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import { Typography, Box } from '@mui/material';
import { Person, LocationOn, CalendarToday } from '@mui/icons-material';

interface CaregiverInfoViewProps {
  profile: CaregiverProfileUI;
}

interface InfoFieldProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value, icon, className }) => (
  <Box sx={{ mb: 2 }} className={className}>
    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5, display: 'block', fontSize: '0.875rem' }}>
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {icon && <Box sx={{ color: 'text.secondary' }}>{icon}</Box>}
      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

export const CaregiverInfoView: React.FC<CaregiverInfoViewProps> = ({ profile }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
      <InfoField 
        label="Name" 
        value={profile.name}
        icon={<Person sx={{ fontSize: 16, color: '#a855f7' }} />}
      />
      
      {profile.age !== undefined && (
        <InfoField 
          label="Age" 
          value={profile.age.toString()}
          icon={<CalendarToday sx={{ fontSize: 16, color: '#3b82f6' }} />}
        />
      )}

      {profile.location?.city && (
        <InfoField 
          label="City" 
          value={profile.location.city}
          icon={<LocationOn sx={{ fontSize: 16, color: '#10b981' }} />}
        />
      )}

      {profile.location?.state && (
        <InfoField 
          label="State" 
          value={profile.location.state}
          icon={<LocationOn sx={{ fontSize: 16, color: '#10b981' }} />}
        />
      )}
    </div>
  );
};