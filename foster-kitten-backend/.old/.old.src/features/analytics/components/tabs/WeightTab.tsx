/**
 * File: WeightTab.tsx
 * Path: src/features/analytics/components/tabs
 */

import React from 'react';
import WeightGuidelines from '../tips/WeightGuidelines';
import WeightChart from '../metrics/WeightChart';
import WeightRangeGauge from '../metrics/WeightRangeGauge';
import { DataQuality } from '../metrics/DataQuality';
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
            <div className="text-center py-8 text-gray-500">
                No weight data available for this patient
            </div>
        );
    }

    
    
    

    return (
        <div className="space-y-4">

            {/*
            <PatientOverview
                patientInfo={formattedPatientInfo}
                weightData={weightData}
                measurementQuality={measurementQuality}
            />
            */}

            {notifications && notifications.length > 0 && (
                <div className="space-y-4">
                    {notifications.map((notification, index) => (
                        <RuleBasedNotice
                            key={`${notification.priority}-${index}`}
                            notification={notification}
                        />
                    ))}
                </div>
            )}

            <WeightChart
                weightData={weightData}
                measurementQuality={measurementQuality}
                patientName={patientInfo.name}
                ageInDays={patientInfo.ageInDays}
            />

            <WeightRangeGauge
                ageInDays={metrics.patientInfo.ageInDays}
                currentWeight={metrics.weightData.lastWeight ?? 0}
            />

            <DataQuality
                weightData={weightData}
                measurementQuality={measurementQuality}
                ageInDays={patientInfo.ageInDays}
            />

            <WeightGuidelines />
        </div>
    );
};

export default WeightTab;