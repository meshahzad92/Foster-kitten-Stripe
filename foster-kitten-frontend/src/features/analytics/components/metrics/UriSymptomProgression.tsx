/**
 * File: UriSymptomProgression.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo, useState } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Dot } from 'recharts';
import type { UriMetrics } from '@/features/analytics/types/uri';
import type { MeasurementQuality } from '@/types/shared/responses';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import _ from 'lodash';
import { getUriSeverityColor } from '@/lib/theme';

// Define date range filter options
type DateRangeFilter = 'week' | 'twoWeeks' | 'all';

// Number of symptoms to display at once
const maxSymptomsToDisplay = 5;

interface UriSymptomProgressionProps {
  uriData: UriMetrics;
  measurementQuality: MeasurementQuality;
  patientName: string;
  ageInDays: number;
}

// Define chart data item type
interface ChartDataItem {
  date: number;
  formattedDate: string;
  [symptomType: string]: number | string; // Dynamic symptom properties
}

const UriSymptomProgression: React.FC<UriSymptomProgressionProps> = ({
  uriData,
  measurementQuality,
  patientName,
  ageInDays
}) => {
  // Date range filter state
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [symptomFilter, setSymptomFilter] = useState<string[]>([]);

  if (!uriData?.entries?.length) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center' }}>
            No URI data available
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Get all unique symptoms across all entries
  const allSymptomTypes = useMemo(() => {
    const symptomSet = new Set<string>();
    uriData.entries.forEach(entry => {
      entry.symptoms.forEach(symptom => {
        symptomSet.add(symptom.symptomType);
      });
    });
    return Array.from(symptomSet);
  }, [uriData.entries]);

  // Sort symptoms by frequency for better filtering options
  const sortedSymptomTypes = useMemo(() => {
    const counts: Record<string, number> = {};
    allSymptomTypes.forEach(type => {
      counts[type] = 0;
      uriData.entries.forEach(entry => {
        entry.symptoms.forEach(symptom => {
          if (symptom.symptomType === type) {
            counts[type]++;
          }
        });
      });
    });

    return [...allSymptomTypes].sort((a, b) => counts[b] - counts[a]);
  }, [allSymptomTypes, uriData.entries]);

  // Process data for the line chart
  const chartData = useMemo(() => {
    const entriesByDate = _.groupBy(uriData.entries, entry => 
      new Date(entry.date).toISOString().split('T')[0]
    );
    
    // Filter by date range
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    let limitDate = new Date(0).getTime(); // Start of epoch by default (includes all dates)
    
    if (dateFilter === 'week') {
      limitDate = now - (7 * oneDay);
    } else if (dateFilter === 'twoWeeks') {
      limitDate = now - (14 * oneDay);
    }

    // Determine which symptoms to display
    const displaySymptoms = symptomFilter.length > 0 
      ? symptomFilter 
      : sortedSymptomTypes.slice(0, maxSymptomsToDisplay);
    
    // Convert entries to chart data
    const allChartData: ChartDataItem[] = [];
    
    Object.entries(entriesByDate).forEach(([dateStr, entries]) => {
      const date = new Date(dateStr).getTime();
      if (date < limitDate) return; // Skip dates outside filter range
      
      // For each date, create a data point with symptom severities
      const dataPoint: ChartDataItem = {
        date,
        formattedDate: new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      };
      
      // Create a map of highest severity for each symptom on this date
      const highestSeverities: Record<string, number> = {};
      
      // Ensure entries is treated as an array of UriEntry objects
      if (Array.isArray(entries)) {
        entries.forEach(entry => {
          if (entry && entry.symptoms && Array.isArray(entry.symptoms)) {
            entry.symptoms.forEach(symptom => {
              const { symptomType, score } = symptom;
              if (displaySymptoms.includes(symptomType)) {
                // If we haven't seen this symptom yet, or this instance has higher severity
                if (!highestSeverities[symptomType] || score > highestSeverities[symptomType]) {
                  highestSeverities[symptomType] = score;
                }
              }
            });
          }
        });
      }
      
      // Add symptom severities to data point
      displaySymptoms.forEach(symptomType => {
        dataPoint[symptomType] = highestSeverities[symptomType] || 0;
      });
      
      allChartData.push(dataPoint);
    });
    
    // Sort by date
    allChartData.sort((a, b) => a.date - b.date);
    
    return allChartData;
  }, [uriData.entries, dateFilter, symptomFilter, sortedSymptomTypes]);

  // Choose which symptoms to display (based on filter or most frequent)
  const displaySymptoms = useMemo(() => {
    return symptomFilter.length > 0 
      ? symptomFilter 
      : sortedSymptomTypes.slice(0, maxSymptomsToDisplay);
  }, [symptomFilter, sortedSymptomTypes]);
  
  const limitedDisplaySymptoms = displaySymptoms.slice(0, maxSymptomsToDisplay);
  
  // Define symptom color map with higher contrast colors for better visibility
  const SYMPTOM_COLORS: Record<string, string> = {
    'sneezing': '#6366f1', // Indigo
    'nasalDischarge': '#10b981', // Emerald
    'breathing': '#f59e0b', // Amber
    'conjunctivitis': '#ef4444', // Red
    'eyeDischarge': '#3b82f6', // Blue
    'eyeSquinting': '#06b6d4', // Cyan
    'cornealUlcers': '#f97316', // Orange
    'oralUlcers': '#ec4899', // Pink
    'nasalUlcers': '#84cc16', // Lime
    'lethargy': '#8b5cf6', // Violet
    'bodyTemperature': '#0ea5e9', // Sky
    'appetite': '#14b8a6' // Teal
  };

  // Get a color for a symptom, fall back to a default if not in map
  const getSymptomColor = (symptomType: string) => SYMPTOM_COLORS[symptomType] || '#8884d8';

  // Function to generate custom ticks for the x-axis
  const getCustomTicks = (chartData: ChartDataItem[]) => {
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

  // Custom dot renderer that returns valid React elements for Recharts
  const CustomDot = (props: any) => {
    // Don't render dots for zero values
    if (!props || !props.cx || !props.cy || !props.payload || props.payload[props.dataKey] === 0) {
      return null;
    }
    
    const { cx, cy, payload, dataKey } = props;
    const severity = payload[dataKey];
    
    // Get color based on severity
    const fillColor = getUriSeverityColor(severity);
    
    return (
      <svg
        x={cx - 6} 
        y={cy - 6} 
        width={12} 
        height={12}
        viewBox="0 0 12 12"
      >
        <circle
          cx={6}
          cy={6}
          r={5}
          fill={fillColor}
          stroke={getSymptomColor(dataKey)}
          strokeWidth={1.5}
        />
      </svg>
    );
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}>
            <Typography variant="h6">URI Symptom Progression</Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Chip
                label="Last Week"
                onClick={() => setDateFilter('week')}
                variant={dateFilter === 'week' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'week' ? '#2563eb' : 'transparent',
                  color: dateFilter === 'week' ? 'white' : '#2563eb',
                  borderColor: '#2563eb',
                  '&:hover': {
                    backgroundColor: dateFilter === 'week' ? '#1d4ed8' : '#eff6ff'
                  }
                }}
              />
              <Chip
                label="Last 2 Weeks"
                onClick={() => setDateFilter('twoWeeks')}
                variant={dateFilter === 'twoWeeks' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'twoWeeks' ? '#2563eb' : 'transparent',
                  color: dateFilter === 'twoWeeks' ? 'white' : '#2563eb',
                  borderColor: '#2563eb',
                  '&:hover': {
                    backgroundColor: dateFilter === 'twoWeeks' ? '#1d4ed8' : '#eff6ff'
                  }
                }}
              />
              <Chip
                label="All Time"
                onClick={() => setDateFilter('all')}
                variant={dateFilter === 'all' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'all' ? '#2563eb' : 'transparent',
                  color: dateFilter === 'all' ? 'white' : '#2563eb',
                  borderColor: '#2563eb',
                  '&:hover': {
                    backgroundColor: dateFilter === 'all' ? '#1d4ed8' : '#eff6ff'
                  }
                }}
              />
            </Stack>
          </Box>
        
          {/* Symptom filter chips */}
          {allSymptomTypes.length > maxSymptomsToDisplay && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
              {sortedSymptomTypes.map(symptomType => {
                const isSelected = symptomFilter.includes(symptomType) || 
                  (symptomFilter.length === 0 && limitedDisplaySymptoms.includes(symptomType));
                
                const symptomLabel = URI_SYMPTOMS[symptomType]?.label || symptomType;
                
                return (
                  <button
                    key={symptomType}
                    onClick={() => {
                      if (symptomFilter.includes(symptomType)) {
                        // Remove from filter
                        setSymptomFilter(symptomFilter.filter(s => s !== symptomType));
                      } else if (symptomFilter.length < maxSymptomsToDisplay) {
                        // Add to filter if not at limit
                        setSymptomFilter([...symptomFilter, symptomType]);
                      } else if (symptomFilter.length === maxSymptomsToDisplay) {
                        // Replace first item if at limit
                        setSymptomFilter([...symptomFilter.slice(1), symptomType]);
                      } else {
                        // Start new filter
                        setSymptomFilter([symptomType]);
                      }
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-full transition-colors border ${
                      isSelected 
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                        : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'
                    }`}
                    style={{
                      borderLeft: isSelected ? `4px solid ${getSymptomColor(symptomType)}` : undefined
                    }}
                  >
                    {symptomLabel}
                  </button>
                );
              })}
              {symptomFilter.length > 0 && (
                <button
                  onClick={() => setSymptomFilter([])}
                  className="px-3 py-1 text-xs font-medium rounded-full transition-colors bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200"
                >
                  Reset
                </button>
              )}
            </Box>
          )}
          
          <Box className="h-[300px] w-full overflow-x-auto">
            <Box className="uri-chart-container" style={{ minWidth: '500px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 30, left: 20, bottom: 45 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    type="number"
                    scale="time"
                    domain={['auto', 'auto']}
                    ticks={getCustomTicks(chartData)}
                    tickFormatter={(timestamp) => {
                      const date = new Date(timestamp);
                      return date.toLocaleDateString('en-US', { 
                        month: 'numeric', 
                        day: 'numeric' 
                      });
                    }}
                    dy={16}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 4]}
                    ticks={[0, 1, 2, 3, 4]}
                    tickFormatter={(value) => value.toString()}
                    width={30}
                    label={{ 
                      value: 'Severity', 
                      angle: -90, 
                      position: 'insideLeft', 
                      style: { 
                        textAnchor: 'middle',
                        fontSize: 12,
                        fill: '#666'
                      },
                      offset: -5
                    }}
                  />
                  <Tooltip
                    formatter={(value, name, props) => {
                      const symptomLabel = URI_SYMPTOMS[name as string]?.label || name;
                      let severityLabel = '';
                      
                      // Map severity numbers to descriptive labels
                      switch(Number(value)) {
                        case 1: severityLabel = 'Mild'; break;
                        case 2: severityLabel = 'Moderate'; break;
                        case 3: severityLabel = 'Severe'; break;
                        case 4: severityLabel = 'Emergency'; break;
                        default: severityLabel = 'None';
                      }
                      
                      if (value === 0 || name === 'date' || name === 'formattedDate') {
                        return [''];
                      }
                      
                      return [`${severityLabel} (${value})`, symptomLabel];
                    }}
                    labelFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });
                    }}
                    contentStyle={{
                      fontSize: '12px',
                      padding: '8px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px'
                    }}
                  />
                  
                  {/* Create a line for each symptom */}
                  {limitedDisplaySymptoms.map((symptomType) => (
                    <Line
                      key={symptomType}
                      type="monotone"
                      dataKey={symptomType}
                      name={symptomType}
                      stroke={getSymptomColor(symptomType)}
                      strokeWidth={2}
                      activeDot={{ r: 8 }}
                      connectNulls={true}
                      dot={<CustomDot />}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </CardContent>
      </Card>
      
      {/* Symptom color legend */}
      <Card variant="outlined">
        <CardContent>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Symptom Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
          {limitedDisplaySymptoms.map(symptomType => {
            const symptomLabel = URI_SYMPTOMS[symptomType]?.label || symptomType;
            return (
              <div key={symptomType} className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: getSymptomColor(symptomType) }}
                />
                <span className="text-sm text-gray-700">{symptomLabel}</span>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Severity Scale</h4>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {[1, 2, 3, 4].map(severity => (
              <div key={severity} className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: getUriSeverityColor(severity) }}
                />
                <span className="text-sm text-gray-700">
                  {severity === 1 ? 'Mild (1)' : 
                   severity === 2 ? 'Moderate (2)' : 
                   severity === 3 ? 'Severe (3)' : 
                   'Emergency (4)'}
                </span>
              </div>
            ))}
          </div>
        </div>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default UriSymptomProgression;