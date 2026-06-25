/**
 * File: UriTimelineChart.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriTimelineChart.tsx

import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  Scatter,
  ScatterChart,
  ZAxis
} from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * A chart component that visualizes URI symptoms over time
 */
const UriTimelineChart: React.FC<UriChartProps> = ({ uriData }) => {
  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Format data for timeline chart
  const timelineData = useMemo(() => {
    // Sort entries by date (oldest to newest)
    const sortedEntries = [...uriData.entries].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    // Map to chart data format
    return sortedEntries.map(entry => {
      // Convert date to timestamp for chart
      const date = createUTCDate(entry.date).getTime();
      
      return {
        date,
        formattedDate: createUTCDate(entry.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        highestScore: entry.highestScore,
        severityLabel: URI_SEVERITY_LABELS[entry.highestScore],
        careRecommendation: entry.careRecommendation,
        symptoms: entry.symptoms.map(s => ({
          type: s.symptomType,
          label: URI_SYMPTOMS[s.symptomType].label,
          score: s.score,
          severityLabel: URI_SEVERITY_LABELS[s.score]
        })),
        symptomsCount: entry.symptoms.length
      };
    });
  }, [uriData.entries]);

  // Get severity domain from min to max possible (1-4)
  const severityDomain = [0.5, 4.5]; // Adding padding for visualization

  // Severity colors for visualization
  const getSeverityColor = (score: UriSeverityScore) => {
    switch (score) {
      case 1: return '#10b981'; // Green for mild
      case 2: return '#f59e0b'; // Amber for moderate
      case 3: return '#f97316'; // Orange for severe
      case 4: return '#ef4444'; // Red for emergency
      default: return '#10b981';
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Severity Timeline</h3>
      </div>
      <div className="p-4 space-y-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timelineData}
              margin={{ top: 20, right: 30, left: 20, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={props => (
                  <g transform={`translate(${props.x},${props.y})`}>
                    <text
                      key={`tick-${props.x}-${props.y}`}
                      x={0}
                      y={0}
                      dy={16}
                      textAnchor="middle"
                      fill="#666"
                    >
                      {props.payload.value}
                    </text>
                  </g>
                )}
              />
              <YAxis
                domain={severityDomain}
                tickCount={4}
                ticks={[1, 2, 3, 4]}
                tickFormatter={(value) => URI_SEVERITY_LABELS[value as UriSeverityScore] || ''}
                label={{
                  value: 'Severity',
                  angle: -90,
                  position: 'insideLeft',
                  style: { textAnchor: 'middle', fontSize: 12 }
                }}
              />
              <Tooltip
                formatter={(value, name) => {
                  if (name === 'highestScore') {
                    return [URI_SEVERITY_LABELS[value as UriSeverityScore], 'Severity'];
                  }
                  return [value, name];
                }}
                labelFormatter={(label) => {
                  const entry = timelineData.find(d => d.date === label);
                  return entry?.formattedDate || '';
                }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const entry = payload[0].payload;
                    
                    return (
                      <div className="bg-white p-3 border border-gray-200 rounded shadow-sm">
                        <p className="font-medium text-sm">{entry.formattedDate}</p>
                        <p className="text-sm">
                          <span className="font-medium">Severity: </span>
                          <span style={{ color: getSeverityColor(entry.highestScore) }}>
                            {entry.severityLabel}
                          </span>
                        </p>
                        <p className="text-sm mt-1">
                          <span className="font-medium">Symptoms: </span>
                          {entry.symptomsCount}
                        </p>
                        <div className="mt-2 pt-1 border-t border-gray-100">
                          <p className="text-xs font-medium">Symptoms recorded:</p>
                          <ul className="text-xs mt-1">
                            {entry.symptoms.map((s: any) => (
                              <li key={s.type} className="ml-2">
                                • {s.label}: <span style={{ color: getSeverityColor(s.score) }}>{s.severityLabel}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  }
                  
                  return null;
                }}
              />

              {/* Reference areas for severity zones */}
              <ReferenceLine y={1.5} stroke="#d1fae5" strokeWidth={10} strokeOpacity={0.3} />
              <ReferenceLine y={2.5} stroke="#fef3c7" strokeWidth={10} strokeOpacity={0.3} />
              <ReferenceLine y={3.5} stroke="#ffedd5" strokeWidth={10} strokeOpacity={0.3} />
              <ReferenceLine y={4.5} stroke="#fee2e2" strokeWidth={10} strokeOpacity={0.3} />

              {/* Main severity line */}
              <Line
                type="monotone"
                dataKey="highestScore"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{
                  stroke: '#6366f1',
                  strokeWidth: 2,
                  r: 5,
                  fill: '#fff'
                }}
                activeDot={{
                  stroke: '#6366f1',
                  strokeWidth: 2,
                  r: 7,
                  fill: '#fff'
                }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((severity) => (
            <div key={severity} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: getSeverityColor(severity as UriSeverityScore) }}
              />
              <span className="text-xs">
                {URI_SEVERITY_LABELS[severity as UriSeverityScore]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UriTimelineChart;