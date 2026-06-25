/**
 * File: StoolTab.tsx
 * Path: src/features/analytics/components/tabs
 */

import React, { Suspense, lazy } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import StoolGuidelines from '../tips/StoolGuidelines';
//import PatientOverviewStool from '../metrics/PatientOverviewStool';
import DataQualityStool from '../metrics/DataQualityStool';
import ChartSkeleton from '../skeletons/ChartSkeleton';

// Lazy load the heavy chart component
const StoolChart = lazy(() => import('../metrics/StoolChart'));
import { RuleBasedNotice } from '../notices/RuleBasedNotice';
import { useNotificationRules } from '../../hooks/useNotificationRules';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { PatientInfo, StoolEntry } from '../../types/patientInfo';
import { createPatientInfo } from '../../types/patientInfo';
import type { StoolColor, StoolQuantity, StoolConsistencyScore } from '@/domain/progress/stool/types';

interface StoolTabProps {
  metrics: GrowthMetrics & {
    stoolData: StoolMetrics;
  };
}

export const StoolTab: React.FC<StoolTabProps> = ({ metrics }) => {
  const { patientInfo, measurementQuality, stoolData } = metrics;

  // Convert to standardized PatientInfo type
  const formattedPatientInfo = createPatientInfo(patientInfo);

  const patientMetrics = {
    patientName: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    stoolData: stoolData ? {
      lastEntry: stoolData.lastEntry ? {
        date: stoolData.lastEntry.date,
        consistency: stoolData.lastEntry.consistency,
        color: stoolData.lastEntry.color,
        quantity: stoolData.lastEntry.quantity
      } : undefined
    } : undefined
  };

  const notifications = useNotificationRules(patientMetrics, 'stool');

  if (!stoolData) {
    return (
      <Stack spacing={3}>
        <StoolGuidelines />
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 4, 
            color: 'text.secondary' 
          }}
        >
          <Typography variant="body1">
            No stool data available for this patient
          </Typography>
        </Box>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      {/*
      <PatientOverviewStool 
        lastEntry={stoolData.lastEntry} 
        patientInfo={formattedPatientInfo}
      />
      */}

      {notifications && notifications.length > 0 && (
        <Box>
          {notifications.map((notification, index) => (
            <RuleBasedNotice
              key={`${notification.priority}-${index}`}
              notification={notification}
            />
          ))}
        </Box>
      )}

      <Suspense fallback={<ChartSkeleton height={300} showFilters={true} />}>
        <StoolChart
          stoolData={stoolData}
          measurementQuality={measurementQuality}
          patientName={formattedPatientInfo.name}
          ageInDays={formattedPatientInfo.ageInDays}
        />
      </Suspense>

      <DataQualityStool
        stoolData={stoolData}
        measurementQuality={measurementQuality}
        ageInDays={formattedPatientInfo.ageInDays}
      />

      <StoolGuidelines />
    </Stack>
  );
};

export default StoolTab;