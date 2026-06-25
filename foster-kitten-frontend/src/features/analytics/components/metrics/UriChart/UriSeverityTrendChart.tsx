/**
 * File: UriSeverityTrendChart.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

// src/features/analytics/components/metrics/UriSeverityTrendChart.tsx

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { URI_SEVERITY_LABELS, URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import { UriSeverityScore } from '@/domain/progress/uri/types';
import _ from 'lodash';
import type { UriChartProps } from '@/features/analytics//types/uri';
import { getUriSeverityColor } from '@/lib/theme';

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
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center' }}>
            No URI data available
          </Typography>
        </CardContent>
      </Card>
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

  // Function to generate custom ticks for the x-axis - memoized for performance
  const getCustomTicks = useMemo(() => {
    return (chartData: Array<{date: number}>) => {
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
  }, []);

  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}>
          <Typography variant="h6">URI Severity Trend</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <Chip
              label="Last Week"
              onClick={useCallback(() => setDateFilter('week'), [])}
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
              onClick={useCallback(() => setDateFilter('twoWeeks'), [])}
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
              onClick={useCallback(() => setDateFilter('all'), [])}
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
        
        <Box sx={{ height: 300, width: '100%', overflowX: 'auto' }}>
          <Box className="uri-chart-container" sx={{ minWidth: '500px', height: '100%' }}>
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
                        <Box sx={{ bgcolor: 'white', p: 1.5, border: 1, borderColor: 'grey.200', boxShadow: 1, borderRadius: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {new Date(data.date).toLocaleDateString('en-US', { 
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                            {data.entryCount > 1 && (
                              <Typography component="span" sx={{ color: '#2563eb', ml: 0.5 }}>
                                ({data.entryCount} entries)
                              </Typography>
                            )}
                          </Typography>
                          <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mt: 0.5 }}>
                            Highest Severity: {data.severityLabel}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Total symptoms: {data.symptoms}
                            {data.entryCount > 1 && ` (${data.uniqueSymptoms} unique)`}
                          </Typography>
                          <Box sx={{ mt: 1, pt: 0.5, borderTop: 1, borderColor: 'grey.100' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500 }}>Symptoms:</Typography>
                            <Box component="ul" sx={{ fontSize: '0.75rem', mt: 0.5, maxHeight: '10rem', overflowY: 'auto', listStyle: 'none', p: 0, m: 0 }}>
                              {data.allSymptoms.map((s, idx) => (
                                <Box component="li" key={`${s.symptomType}-${idx}`} sx={{ ml: 1 }}>
                                  • {URI_SYMPTOMS[s.symptomType]?.label || s.symptomType}: 
                                  <Typography component="span" sx={{ color: getUriSeverityColor(s.score) }}>
                                    {' '}{URI_SEVERITY_LABELS[s.score as UriSeverityScore]}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          </Box>
                        </Box>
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
                    const fillColor = getUriSeverityColor(severity);
                    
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
                              fill="#5fa8a8" // Using direct color value instead of theme reference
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
          </Box>
        </Box>
        
        {/* Add scroll notice for narrow screens */}
        {containerWidth < 600 && (
          <Typography 
            variant="caption" 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              textAlign: 'center',
              color: 'text.secondary',
              fontStyle: 'italic',
              mt: 1
            }}
          >
            <Box component="svg" sx={{ mr: 0.5, width: 16, height: 16 }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8l4 4-4 4M3 8l-4 4 4 4"/>
              <path d="M21 12H3"/>
            </Box>
            Swipe or scroll horizontally to view all data points
          </Typography>
        )}
        
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', display: 'block' }}>
            Dot size represents the number of unique symptoms recorded
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', display: 'block', mt: 0.5 }}>
            Number badges indicate multiple entries on the same day
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UriSeverityTrendChart;