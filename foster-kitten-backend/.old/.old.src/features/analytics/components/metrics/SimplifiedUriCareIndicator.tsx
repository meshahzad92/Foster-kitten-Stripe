/**
 * File: SimplifiedUriCareIndicator.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo } from 'react';
import { URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore } from '@/domain/progress/uri/types';

/**
 * A simplified component that visualizes the current URI severity as a dial
 */
const SimplifiedUriCareIndicator: React.FC<UriChartProps> = ({ uriData, patientName }) => {
  if (!uriData?.lastEntry) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Get the highest score from last entry
  const highestScore = uriData.lastEntry.highestScore || 1;
  
  // Calculate rotation angle for needle (0 to 180 degrees)
  const needleRotation = useMemo(() => {
    // Map severity 1-4 to angles 0-180
    return ((highestScore - 1) / 3) * 180;
  }, [highestScore]);
  
  // Severity level colors and labels
  const severityConfig = {
    1: { color: "bg-green-500", label: "Mild - Monitor" },
    2: { color: "bg-yellow-500", label: "Moderate - Vet Soon" },
    3: { color: "bg-orange-500", label: "Severe - Urgent" },
    4: { color: "bg-red-500", label: "Emergency" }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Severity Meter</h3>
      </div>
      <div className="p-6">
        {/* Current Severity Display */}
        <div className="flex justify-center mb-4">
          <div className={`text-center px-6 py-3 rounded-full ${severityConfig[highestScore as keyof typeof severityConfig].color} text-white font-bold`}>
            {URI_SEVERITY_LABELS[highestScore as UriSeverityScore]}
          </div>
        </div>
        
        {/* URI Dial */}
        <div className="relative w-full max-w-md mx-auto h-32">
          {/* Semicircle background with gradient */}
          <div className="absolute h-full w-full">
            <div className="relative overflow-hidden h-40 w-full">
              <div className="absolute bottom-0 left-0 right-0 h-40 rounded-t-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"></div>
            </div>
          </div>
          
          {/* Tick marks */}
          <div className="absolute h-full w-full">
            <div className="relative h-full w-full">
              {[0, 60, 120, 180].map((angle, index) => (
                <div 
                  key={`tick-${index}`} 
                  className="absolute bottom-0 left-1/2 h-5 w-1 bg-white"
                  style={{ 
                    transform: `translateX(-50%) rotate(${angle}deg)`,
                    transformOrigin: 'bottom center'
                  }}
                />
              ))}
            </div>
          </div>
          
          {/* Needle */}
          <div className="absolute bottom-0 left-1/2 h-28 w-2 flex items-center justify-center">
            <div 
              className="h-28 w-1 bg-gray-800 rounded-t-full origin-bottom transform transition-transform duration-700"
              style={{ 
                transformOrigin: 'bottom center',
                transform: `rotate(${needleRotation}deg)`
              }}
            >
              <div className="h-3 w-3 rounded-full bg-gray-800 absolute -left-1 -top-1"></div>
            </div>
          </div>
          
          {/* Center pivot point */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-gray-800 rounded-full"></div>
        </div>
        
        {/* Legend */}
        <div className="grid grid-cols-4 gap-2 mt-6 text-center text-xs">
          {Object.entries(severityConfig).map(([score, config]) => (
            <div key={`legend-${score}`} className="flex flex-col items-center">
              <div className={`w-4 h-4 rounded-full ${config.color}`}></div>
              <span className="mt-1">{config.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SimplifiedUriCareIndicator;