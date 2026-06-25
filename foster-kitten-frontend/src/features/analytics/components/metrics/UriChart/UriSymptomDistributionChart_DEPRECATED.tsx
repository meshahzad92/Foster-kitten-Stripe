/**
 * File: UriSymptomDistributionChart_DEPRECATED.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

// src/features/analytics/components/metrics/UriSymptomDistributionChart.tsx

import React, { useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import _ from 'lodash';
import type { UriChartProps } from '@/features/analytics/types/uri';

const UriSymptomDistributionChart: React.FC<UriChartProps> = ({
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

  // Create scatter data for bubble chart visualization
  const scatterData = useMemo(() => {
    if (!uriData?.entries || !Array.isArray(uriData.entries)) {
      return [];
    }

    // Group entries by date
    const entriesByDate = _.groupBy(uriData.entries, entry => 
      new Date(entry.date).toISOString().split('T')[0]
    );

    // Flatten and transform data for scatter plot
    return Object.entries(entriesByDate).flatMap(([dateStr, entries], dateIndex) => {
      const dateTime = new Date(dateStr).getTime();
      
      return (entries as any[]).flatMap((entry, entryIndex) => 
        entry.symptoms.map((symptom: any, symptomIndex: number) => ({
          key: `scatter-${dateStr}-${entryIndex}-${symptomIndex}`, // Unique key for each point
          id: `${dateStr}-${entry.id || entryIndex}-${symptom.symptomType}`,
          date: dateTime,
          // Add small offset to ensure uniqueness if needed
          uniqueDate: dateTime + (symptomIndex * 0.001),
          symptomType: symptom.symptomType,
          score: symptom.score,
          label: URI_SYMPTOMS[symptom.symptomType as string]?.label || symptom.symptomType,
          description: URI_SYMPTOMS[symptom.symptomType as string]?.severityDescriptions[symptom.score] || ''
        }))
      );
    });
  }, [uriData?.entries]);

  // Color scales for the chart
  const SYMPTOM_COLORS: Record<string, string> = {
    'sneezing': '#8884d8',
    'nasalDischarge': '#82ca9d',
    'breathing': '#ffc658',
    'conjunctivitis': '#ff8042',
    'eyeDischarge': '#0088fe',
    'eyeSquinting': '#00c49f',
    'cornealUlcers': '#ffbb28',
    'oralUlcers': '#ff8042',
    'nasalUlcers': '#a4de6c',
    'lethargy': '#d0ed57',
    'bodyTemperature': '#83a6ed',
    'appetite': '#8dd1e1'
  };

  // Default color for any symptom types not in the map
  const getSymptomColor = (symptomType: string) => 
    SYMPTOM_COLORS[symptomType] || '#8884d8';

  // Function to generate custom ticks for the x-axis
  const getCustomTicks = (chartData: any[]) => {
    // Extract unique dates and ensure they're ordered
    const uniqueDates = _.uniqBy(chartData, 'date')
      .map(d => d.date)
      .sort((a, b) => a - b);
    
    // If there are too many dates, limit to a reasonable number
    if (uniqueDates.length > 8) {
      const interval = Math.floor(uniqueDates.length / 8);
      return uniqueDates.filter((_, i) => i % interval === 0);
    }
    
    return uniqueDates;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">Symptom Distribution</h3>
      </div>
      <div className="p-4 space-y-6">
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              margin={{ top: 20, right: 20, bottom: 60, left: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="uniqueDate" // Use uniqueDate for axis
                type="number"
                scale="time"
                name="Date"
                domain={['auto', 'auto']}
                ticks={getCustomTicks(scatterData)} // Use custom ticks
                tickFormatter={(timestamp) => {
                  const utcDate = new Date(timestamp);
                  return utcDate.toLocaleDateString('en-US', { timeZone: 'UTC' });
                }}
                padding={{ left: 30, right: 30 }}
              />
              <YAxis 
                dataKey="score" 
                type="number"
                name="Severity" 
                domain={[0, 4]}
                ticks={[1, 2, 3, 4]}
                tickFormatter={(value) => URI_SEVERITY_LABELS[value as any] || value}
              />
              <ZAxis 
                dataKey="score" 
                range={[50, 400]} 
                name="Size"
              />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }}
                formatter={(value, name, props) => {
                  if (name === 'Date') {
                    return [new Date(value as number).toLocaleDateString(), name];
                  }
                  if (name === 'Severity') {
                    return [URI_SEVERITY_LABELS[value as any] || value, name];
                  }
                  if (name === 'Size') {
                    return [null, ''];
                  }
                  return [value, name];
                }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-2 border border-gray-200 shadow-sm rounded-md">
                        <p className="text-sm font-medium">{data.label}</p>
                        <p className="text-xs text-gray-700">
                          {new Date(data.date).toLocaleDateString('en-US', { 
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                        <p className="text-xs font-medium mt-1">
                          Severity: {URI_SEVERITY_LABELS[data.score]}
                        </p>
                        <p className="text-xs text-gray-600 mt-1 max-w-xs">
                          {data.description}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              {Object.keys(URI_SYMPTOMS).map(symptomType => (
                <Scatter
                  key={`scatter-${symptomType}`}
                  name={URI_SYMPTOMS[symptomType].label}
                  data={scatterData.filter(d => d.symptomType === symptomType)}
                  fill={getSymptomColor(symptomType)}
                  shape="circle"
                />
              ))}
              <Legend 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                wrapperStyle={{ paddingTop: '20px' }}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default UriSymptomDistributionChart;