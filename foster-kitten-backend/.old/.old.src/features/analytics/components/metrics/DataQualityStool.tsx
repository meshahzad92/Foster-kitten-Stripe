/**
 * File: DataQualityStool.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/DataQualityStool.tsx
import React from 'react';
import type { StoolMetrics } from '@/domain/analytics';
import type { MeasurementQuality } from '@/types/shared/responses';
import { BarChart2 } from 'lucide-react';
import { 
  calculateDataQuality, 
  isAgeInRange 
} from '@/features/analytics/utils/qualityCalculation';
import { STOOL_CONSISTENCY } from '@/domain/progress/stool/constants';

interface DataQualityStoolProps {
  stoolData: StoolMetrics;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

export const DataQualityStool: React.FC<DataQualityStoolProps> = ({
  stoolData,
  measurementQuality,
  ageInDays
}) => {
  // Only show for kittens within the age range
  if (!isAgeInRange(ageInDays)) return null;

  const { 
    quality, 
    progressWidth, 
    recommendations 
  } = calculateDataQuality(measurementQuality, ageInDays, 'stool');

  // Get latest entry details if available
  const latestEntry = stoolData.lastEntry;
  const latestConsistency = latestEntry 
    ? STOOL_CONSISTENCY[latestEntry.consistency].label 
    : null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold">Data Quality Score</h3>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {/* Quality Bar */}
          <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${quality.color}`}
              style={{ width: progressWidth }}
            />
          </div>

          {/* Metrics */}
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">
              {quality.label}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Average: {measurementQuality.averageMeasurementGap.toFixed(1)} days between observations
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Total records: {measurementQuality.totalRecords}
            </p>
            {latestEntry && latestConsistency && (
              <p className="text-xs text-gray-500 mt-1">
                Latest observation: {latestConsistency}
              </p>
            )}
          </div>

          {/* Recommendations */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              {recommendations.map((recommendation, index) => (
                <li 
                  key={index}
                  className={recommendation.includes('Increase') || recommendation.includes('More data') ? 
                    'text-amber-600' : 'text-gray-600'}
                >
                  {!recommendation.startsWith('•') ? '• ' : ''}{recommendation}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataQualityStool;