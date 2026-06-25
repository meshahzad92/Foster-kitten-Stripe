/**
 * File: UriChartLegend.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

// src/features/analytics/components/metrics/UriChart/UriChartLegend.tsx

import React from 'react';
import { URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';

const UriChartLegend: React.FC = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Severity Guide</h4>
          <div className="space-y-1">
            {Object.entries(URI_SEVERITY_LABELS).map(([score, label]) => (
              <div key={`severity-${score}`} className="flex items-center gap-2">
                <div
                  className={`w-4 h-4 rounded-full ${
                    score === '1' ? 'bg-green-400' :
                    score === '2' ? 'bg-yellow-400' :
                    score === '3' ? 'bg-orange-400' :
                    'bg-red-400'
                  }`}
                />
                <span className="text-sm text-gray-600">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Indicator Guide</h4>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-yellow-400 opacity-70"></div>
              </div>
              <span className="text-sm text-gray-600">Size shows number of symptoms</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-blue-400 opacity-70 relative">
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs">2</div>
                </div>
              </div>
              <span className="text-sm text-gray-600">Badge shows multiple entries on same day</span>
            </div>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Reading the Chart</h4>
          <p className="text-xs text-gray-600">
            Each dot represents a day with URI observations. The color indicates the highest severity level recorded that day. The size of the dot reflects how many different symptoms were observed.
          </p>
          <p className="text-xs text-gray-600 mt-2">
            If multiple entries were recorded on the same day, they are bundled into a single dot showing the highest severity, with a numbered badge indicating how many entries were made.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UriChartLegend;