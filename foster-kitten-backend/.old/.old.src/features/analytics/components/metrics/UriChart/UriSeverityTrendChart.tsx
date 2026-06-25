/**
 * File: UriSeverityTrendChart.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

// src/features/analytics/components/metrics/UriSeverityTrendChart.tsx

import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { URI_SEVERITY_LABELS, URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import { UriSeverityScore } from '@/domain/progress/uri/types';
import _ from 'lodash';
import type { UriChartProps } from '@/features/analytics//types/uri';

// Define date range filter options
type DateRangeFilter = 'week' | 'twoWeeks' | 'all';

const UriSeverityTrendChart: React.FC<UriChartProps> = ({
  uriData,
  measurementQuality,
  patientName,
  ageInDays
}) => {
  // Date range filter state
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  // Track container width for responsive adjustments
  const [containerWidth, setContainerWidth] = useState(900);

  // Update container width on resize
  useEffect(() => {
    const handleResize = () => {
      const chartContainer = document.querySelector('.uri-chart-container');
      if (chartContainer) {
        setContainerWidth(chartContainer.clientWidth);
      }
    };

    handleResize(); // Initial call
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Process data for overall severity chart with bundled same-day entries
  const severityChartData = useMemo(() => {
    if (!uriData?.entries || !Array.isArray(uriData.entries)) {
      return [];
    }
    
    // Group entries by date (just the date part, not time)
    const entriesByDate: Record<string, typeof uriData.entries> = {};
    
    uriData.entries.forEach(entry => {
      // Extract just the date part (without time)
      const dateStr = new Date(entry.date).toISOString().split('T')[0];
      
      if (!entriesByDate[dateStr]) {
        entriesByDate[dateStr] = [];
      }
      
      entriesByDate[dateStr].push(entry);
    });
    
    // For each date, create a single data point with the highest severity
    // and combined symptoms information
    const allChartData = Object.entries(entriesByDate).map(([dateStr, dateEntries], index) => {
      // Sort entries by severity (highest first)
      const sortedEntries = [...dateEntries].sort((a, b) => b.highestScore - a.highestScore);
      const highestSeverityEntry = sortedEntries[0];
      
      // Count total symptoms across all entries for this date
      const totalSymptoms = dateEntries.reduce((sum, entry) => sum + entry.symptoms.length, 0);
      
      // Collect all unique symptoms for the tooltip
      const allSymptoms: Array<{symptomType: string, score: number}> = [];
      dateEntries.forEach(entry => {
        entry.symptoms.forEach(symptom => {
          // Check if we already have a symptom of this type with equal or higher severity
          const existingSymptomIndex = allSymptoms.findIndex(s => s.symptomType === symptom.symptomType);
          
          if (existingSymptomIndex === -1) {
            allSymptoms.push({ ...symptom });
          } else if (symptom.score > allSymptoms[existingSymptomIndex].score) {
            // Replace with higher severity version
            allSymptoms[existingSymptomIndex].score = symptom.score;
          }
        });
      });
      
      // Create the consolidated data point
      return {
        id: `day-${dateStr}`,
        date: new Date(dateStr).getTime(),
        uniqueDate: new Date(dateStr).getTime(),
        severity: highestSeverityEntry.highestScore,
        severityLabel: URI_SEVERITY_LABELS[highestSeverityEntry.highestScore as UriSeverityScore],
        symptoms: totalSymptoms,
        uniqueSymptoms: allSymptoms.length,
        allSymptoms: allSymptoms,
        entryCount: dateEntries.length,
        requiresVet: highestSeverityEntry.highestScore >= 2,
        entries: dateEntries // Store all entries for reference
      };
    }).sort((a, b) => a.date - b.date);
    
    // Apply date filtering
    if (dateFilter === 'all' || allChartData.length === 0) {
      return allChartData;
    }
    
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (dateFilter === 'week') {
      const weekAgo = now - (7 * oneDay);
      return allChartData.filter(entry => entry.date >= weekAgo);
    } else if (dateFilter === 'twoWeeks') {
      const twoWeeksAgo = now - (14 * oneDay);
      return allChartData.filter(entry => entry.date >= twoWeeksAgo);
    }
    
    return allChartData;
  }, [uriData?.entries, dateFilter]);

  // Function to generate custom ticks for the x-axis
  const getCustomTicks = (chartData: Array<{date: number}>) => {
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
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">URI Severity Trend</h3>
          <div className="flex gap-2">
            <button 
              onClick={() => setDateFilter('week')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                dateFilter === 'week' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Last Week
            </button>
            <button 
              onClick={() => setDateFilter('twoWeeks')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                dateFilter === 'twoWeeks' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Last 2 Weeks
            </button>
            <button 
              onClick={() => setDateFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                dateFilter === 'all' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Time
            </button>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-6">
        <div className="h-[300px] w-full overflow-x-auto">
          <div className="uri-chart-container" style={{ minWidth: '500px', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={severityChartData}
                margin={{ top: 25, right: 30, left: 20, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="uniqueDate"
                  type="number"
                  scale="time"
                  domain={['auto', 'auto']}
                  ticks={getCustomTicks(severityChartData)}
                  tickFormatter={(timestamp) => {
                    const utcDate = new Date(timestamp);
                    return utcDate.toLocaleDateString('en-US', { timeZone: 'UTC' });
                  }}
                  dy={16}
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 4]}
                  ticks={[0, 1, 2, 3, 4]}
                  tickFormatter={(value) => value > 0 ? URI_SEVERITY_LABELS[value as any] || value : ''}
                  width={80}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as {
                        date: number;
                        entryCount: number;
                        severityLabel: string;
                        symptoms: number;
                        uniqueSymptoms: number;
                        allSymptoms: Array<{symptomType: string; score: number}>;
                      };
                      
                      return (
                        <div className="bg-white p-3 border border-gray-200 shadow-sm rounded-md">
                          <p className="text-sm font-medium">
                            {new Date(data.date).toLocaleDateString('en-US', { 
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                            {data.entryCount > 1 && (
                              <span className="text-blue-600 ml-1">
                                ({data.entryCount} entries)
                              </span>
                            )}
                          </p>
                          <p className="text-xs font-medium mt-1">
                            Highest Severity: {data.severityLabel}
                          </p>
                          <p className="text-xs text-gray-600">
                            Total symptoms: {data.symptoms}
                            {data.entryCount > 1 && ` (${data.uniqueSymptoms} unique)`}
                          </p>
                          <div className="mt-2 pt-1 border-t border-gray-100">
                            <p className="text-xs font-medium">Symptoms:</p>
                            <ul className="text-xs mt-1 max-h-40 overflow-y-auto">
                              {data.allSymptoms.map((s, idx) => (
                                <li key={`${s.symptomType}-${idx}`} className="ml-2">
                                  • {URI_SYMPTOMS[s.symptomType]?.label || s.symptomType}: 
                                  <span style={{ 
                                    color: s.score === 1 ? '#4ade80' : 
                                           s.score === 2 ? '#facc15' : 
                                           s.score === 3 ? '#f97316' : 
                                           '#ef4444'
                                  }}>
                                    {' '}{URI_SEVERITY_LABELS[s.score as UriSeverityScore]}
                                  </span>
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
                <Line
                  type="monotone"
                  dataKey="severity"
                  stroke="#8884d8"
                  strokeWidth={2}
                  dot={(props: any) => {
                    // Recharts requires a non-null return value for dot renderer
                    // Return an empty if props are missing
                    if (!props || !props.cx || !props.cy || !props.payload) {
                      return <circle cx={0} cy={0} r={0} fill="none" />;
                    }
                    
                    const { cx, cy, payload } = props;
                    
                    // Get color based on severity
                    const severity = payload.severity as UriSeverityScore;
                    const fillColor = severity === 1 ? '#4ade80' : 
                                     severity === 2 ? '#facc15' : 
                                     severity === 3 ? '#f97316' : 
                                     '#ef4444';
                    
                    // Base size on unique symptom count
                    const radius = payload.uniqueSymptoms * 2 + 4;
                    
                    // Use a unique key
                    const uniqueKey = `dot-${payload.id}`;
                    
                    return (
                      <g key={uniqueKey}>
                        {/* Main dot */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={radius}
                          fill={fillColor}
                          opacity={0.7}
                          stroke="#666"
                          strokeWidth={1}
                        />
                        
                        {/* Badge for multiple entries */}
                        {payload.entryCount > 1 && (
                          <g>
                            <circle 
                              cx={cx + radius/2} 
                              cy={cy - radius/2} 
                              r={6} 
                              fill="#5fa8a8" /* Calming teal/sage - better contrast while fitting garden palette */
                              stroke="#ffffff"
                              strokeWidth={1}
                            />
                            <text 
                              x={cx + radius/2} 
                              y={cy - radius/2} 
                              textAnchor="middle" 
                              dominantBaseline="middle"
                              fill="white" 
                              fontSize="8px"
                              fontWeight="bold"
                            >
                              {payload.entryCount}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Add scroll notice for narrow screens */}
        {containerWidth < 600 && (
          <div className="text-xs text-gray-500 italic text-center mt-2 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
              <path d="M17 8l4 4-4 4M3 8l-4 4 4 4"/>
              <path d="M21 12H3"/>
            </svg>
            <p>Swipe or scroll horizontally to view all data points</p>
          </div>
        )}
        
        <div className="text-xs text-gray-500 italic text-center">
          <p>Dot size represents the number of unique symptoms recorded</p>
          <p className="mt-1">Number badges indicate multiple entries on the same day</p>
        </div>
      </div>
    </div>
  );
};

export default UriSeverityTrendChart;