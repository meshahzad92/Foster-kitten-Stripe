/**
 * File: WeightTab.tsx
 * Path: src/features/analytics/components/tabs
 */

import React, { Suspense, lazy } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import WeightGuidelines from '../tips/WeightGuidelines';
import WeightRangeGauge from '../metrics/WeightRangeGauge';
import { DataQuality } from '../metrics/DataQuality';
import ChartSkeleton from '../skeletons/ChartSkeleton';

// Lazy load the heavy chart component
const WeightChart = lazy(() => import('../metrics/WeightChart'));
//import PatientOverview from '../metrics/PatientOverview';
import { RuleBasedNotice } from '../notices/RuleBasedNotice';
import { useNotificationRules } from '../../hooks/useNotificationRules';
import type { TabProps } from '@/features/analytics/types/components';
import type { PatientInfo } from '../../types/patientInfo';
import { createPatientInfo } from '../../types/patientInfo';

export const WeightTab: React.FC<TabProps> = ({ metrics }) => {
    const { patientInfo, weightData, measurementQuality } = metrics;

    // Transform the metrics patientInfo to match the required PatientInfo type
    const formattedPatientInfo = createPatientInfo(patientInfo);

    const patientMetrics = {
        patientName: patientInfo.name,
        ageInDays: patientInfo.ageInDays,
        weightData: weightData ? {
            lastWeight: weightData.lastWeight ?? 0,
            lastWeightDate: weightData.previousWeights?.[0]?.date
        } : undefined
    };

    const notifications = useNotificationRules(patientMetrics, 'weight');

    if (!weightData) {
        return (
            <Box 
                sx={{ 
                    textAlign: 'center', 
                    py: 4, 
                    color: 'text.secondary' 
                }}
            >
                <Typography variant="body1">
                    No weight data available for this patient
                </Typography>
            </Box>
        );
    }

    return (
        <Stack spacing={3}>
            {/*
            <PatientOverview
                patientInfo={formattedPatientInfo}
                weightData={weightData}
                measurementQuality={measurementQuality}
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
                <WeightChart
                    weightData={weightData}
                    measurementQuality={measurementQuality}
                    patientName={patientInfo.name}
                    ageInDays={patientInfo.ageInDays}
                />
            </Suspense>

            <WeightRangeGauge
                ageInDays={metrics.patientInfo.ageInDays}
                currentWeight={metrics.weightData.lastWeight}
            />

            <DataQuality
                weightData={weightData}
                measurementQuality={measurementQuality}
                ageInDays={patientInfo.ageInDays}
            />

            <WeightGuidelines />
        </Stack>
    );
};

export default WeightTab;