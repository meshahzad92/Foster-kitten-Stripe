/**
 * File: GrowthMetricsView.tsx
 * Path: src/features/analytics/components/metrics
 */

//src/features/analytics/components/metrics/GrowthMetricsView.tsx

import React from 'react';
import type { GrowthMetrics } from '@/domain/analytics';
import PatientOverview from '@/features/analytics/components/metrics/PatientOverview';
import WeightChart from '@/features/analytics/components/metrics/WeightChart';
import { DataQuality } from './DataQuality';
import { RuleBasedNotice } from '../notices/RuleBasedNotice';
import { useNotificationRules } from '@/features/analytics/hooks/useNotificationRules';


//src/features/analytics/components/metrics/WeightChart.tsx
interface GrowthMetricsViewProps {
  metrics: GrowthMetrics;
}

//src/features/analytics/types/components.ts

export const GrowthMetricsView: React.FC<GrowthMetricsViewProps> = ({ metrics }) => {
  const { patientInfo, weightData, measurementQuality } = metrics;
  
  const notifications = useNotificationRules({
    patientName: patientInfo.name,
    ageInDays: patientInfo.ageInDays,
    weightData: {
      lastWeight: weightData.lastWeight ?? 0,
      lastWeightDate: weightData.previousWeights?.[0]?.date
    }
  }, 'weight');

  // Create a complete patientInfo object with all required fields
  const patientOverviewInfo = {
    ...patientInfo,
    dateStarted: patientInfo.startDate, // Map startDate to dateStarted
  };

  return (
    <div className="space-y-4">
      <PatientOverview
        patientInfo={patientOverviewInfo}
        weightData={weightData}
        measurementQuality={measurementQuality}
      />
      
      {notifications.map((notification, index) => (
        <RuleBasedNotice 
          key={`${notification.ruleId}-${index}`}
          notification={notification}
        />
      ))}
      
      <WeightChart
        weightData={weightData}
        measurementQuality={measurementQuality}
        patientName={patientInfo.name}
        ageInDays={patientInfo.ageInDays}
      />

      <DataQuality
        weightData={weightData}
        measurementQuality={measurementQuality}
        ageInDays={patientInfo.ageInDays}
      />
    </div>
  );
};

export default GrowthMetricsView;