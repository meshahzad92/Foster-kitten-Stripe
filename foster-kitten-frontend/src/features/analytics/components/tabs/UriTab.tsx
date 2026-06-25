/**
 * File: UriTab.tsx
 * Path: src/features/analytics/components/tabs
 */

// src/features/analytics/components/tabs/UriTab.tsx

import React, { Suspense, lazy } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import DataQualityUri from '@/features/analytics/components/metrics/DataQualityUri';
import { RuleBasedNotice } from '@/features/analytics/components/notices/RuleBasedNotice';
import { useNotificationRules } from '@/features/analytics/hooks/useNotificationRules';
import UriGuidelines from '@/features/analytics/components/tips/UriGuidelines';
import ChartSkeleton from '../skeletons/ChartSkeleton';
import type { GrowthMetrics } from '@/domain/analytics';
import type { UriMetrics } from '@/features/analytics/types/uri';
import { PatientId } from '@/domain';

// Lazy load the heavy chart component
const UriChart = lazy(() => import('@/features/analytics/components/metrics/UriChart'));

interface UriTabProps {
  metrics: GrowthMetrics & {
    uriData: UriMetrics;
  };
}

export const UriTab: React.FC<UriTabProps> = ({ metrics }) => {
  const { patientInfo, measurementQuality, uriData } = metrics;

  // Create a patient info object directly from the metrics data
  const formattedPatientInfo = {
    id: patientInfo.id as PatientId,
    name: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    dateStarted: patientInfo.startDate
  };

  // Prepare metrics for notification rules
  const patientMetrics = {
    patientName: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    uriData: uriData ? {
      lastEntry: uriData.lastEntry ? {
        date: uriData.lastEntry.date,
        highestScore: uriData.lastEntry.highestScore,
        careRecommendation: uriData.lastEntry.careRecommendation,
        symptoms: uriData.lastEntry.symptoms
      } : undefined,
      entries: uriData.entries // Include all entries for rules that need historical data
    } : undefined
  };

  // Get applicable notification rules for URI
  const notifications = useNotificationRules(patientMetrics, 'uri');

  if (!uriData) {
    return (
      <Stack spacing={3}>
        <UriGuidelines />
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 4, 
            color: 'text.secondary' 
          }}
        >
          <Typography variant="body1">
            No URI data available for this patient
          </Typography>
        </Box>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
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

      <Suspense fallback={<ChartSkeleton height={300} showLegend={true} showFilters={true} />}>
        <UriChart
          uriData={uriData}
          measurementQuality={measurementQuality}
          patientName={formattedPatientInfo.name}
          ageInDays={formattedPatientInfo.ageInDays}
        />
      </Suspense>

      <DataQualityUri
        uriData={uriData}
        measurementQuality={measurementQuality}
        ageInDays={formattedPatientInfo.ageInDays}
      />

      <UriGuidelines />
    </Stack>
  );
};

export default UriTab;