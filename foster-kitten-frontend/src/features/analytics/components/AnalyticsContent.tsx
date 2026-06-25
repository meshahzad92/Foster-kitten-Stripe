/**
 * File: AnalyticsContent.tsx
 * Path: src/features/analytics/components
 */

// src/features/analytics/components/AnalyticsContent.tsx

import React from 'react';
import { Box, Card, CardContent, Typography, Stack } from '@mui/material';
import { Description } from '@mui/icons-material';
import TabNavigation from '@/features/analytics/components/navigation/TabNavigation';
import { ErrorState } from './ErrorState';
import { WeightTab } from '@/features/analytics/components/tabs/WeightTab';
import { StoolTab } from '@/features/analytics/components/tabs/StoolTab';
import { UriTab } from '@/features/analytics/components/tabs/UriTab';
import type { GrowthMetrics, StoolMetrics } from '@/domain/analytics';
import type { UriMetrics } from '@/features/analytics/types/uri';
import type { PatientId } from '@/domain/patient';
import { createPatientId } from '@/domain/patient/id';
import type { TabType } from '@/features/analytics/types/components';

interface AnalyticsContentProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  growthMetrics: GrowthMetrics | null;
  stoolMetrics: StoolMetrics | null;
  uriMetrics: UriMetrics | null;
  isLoading: boolean;
  error?: { message: string } | null;
}

export const AnalyticsContent: React.FC<AnalyticsContentProps> = ({
  activeTab,
  setActiveTab,
  growthMetrics,
  stoolMetrics,
  uriMetrics,
  isLoading,
  error
}) => {
  const renderTabContent = () => {
    // During loading, return null to prevent showing any content
    // This prevents the "No Data Available" message from flashing
    if (isLoading) {
      return null;
    }

    // Only show no data message if we're not loading and there's no metrics
    if (!growthMetrics) {
      return (
        <Card 
          variant="outlined" 
          sx={{ 
            bgcolor: 'background.paper',
            borderColor: 'divider'
          }}
        >
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Stack spacing={2} alignItems="center">
              <Description sx={{ fontSize: 48, color: 'text.secondary' }} />
              <Typography variant="h6" gutterBottom>
                No Data Available
              </Typography>
              <Typography variant="body2" color="text.secondary">
                No measurement data is available for this kitten.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try recording some measurements in the Progress section to view analytics.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      );
    }

    // Ensure patientInfo.id is properly typed as PatientId
    const metrics = {
      ...growthMetrics,
      patientInfo: {
        ...growthMetrics.patientInfo,
        id: createPatientId(growthMetrics.patientInfo.id)
      }
    };

    // Use conditional rendering without key to prevent expensive remounting
    return (
      <Box>
        {activeTab === 'weight' && <WeightTab metrics={metrics} />}
        {activeTab === 'stool' && stoolMetrics && (
          <StoolTab
            metrics={{
              ...metrics,
              stoolData: stoolMetrics
            }}
          />
        )}
        {activeTab === 'uri' && uriMetrics && (
          <UriTab
            metrics={{
              ...metrics,
              uriData: uriMetrics
            }}
          />
        )}
      </Box>
    );
  };

  return (
    <Stack spacing={4}>
      <TabNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {error ? (
        <ErrorState message={error.message} />
      ) : (
        // Add a min-height container to prevent layout shifts during loading
        <Box sx={{ minHeight: 200 }}>
          {renderTabContent()}
        </Box>
      )}
    </Stack>
  );
};