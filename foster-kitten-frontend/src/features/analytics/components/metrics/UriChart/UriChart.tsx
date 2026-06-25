/**
 * File: UriChart.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

// src/features/analytics/components/metrics/UriChart.tsx

import React from 'react';
import UriSeverityTrendChart from './UriSeverityTrendChart';
import UriChartLegend from './UriChartLegend';
import type { UriChartProps } from '@/features/analytics/types/components';

const UriChart: React.FC<UriChartProps> = ({
  uriData,
  measurementQuality,
  patientName,
  ageInDays
}) => {
  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Severity Trend Chart */}
      <UriSeverityTrendChart 
        uriData={uriData}
        measurementQuality={measurementQuality}
        patientName={patientName}
        ageInDays={ageInDays}
      />

      {/* Legend with explanations */}
      <UriChartLegend />
    </div>
  );
};

export default React.memo(UriChart);