/**
 * File: StoolChart.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceArea, ReferenceLine, ResponsiveContainer } from 'recharts';
import type { StoolMetrics } from '@/domain/analytics/types';
import type { MeasurementQuality } from '@/types/shared/responses';
import { STOOL_CONSISTENCY, STOOL_COLORS, STOOL_QUANTITIES } from '@/domain/progress/stool/constants';
import type { StoolColor, StoolQuantity } from '@/domain/progress/stool/types';
import _ from 'lodash';
import { getStoolColor } from '@/lib/theme';

// Define a type for our chart data items
interface ChartDataItem {
  date: number;
  dateWithTime: number;
  time: string;
  consistency: number;
  consistencyLabel: string;
  consistencyDescription: string;
  color: StoolColor;
  colorLabel: string;
  colorSignificance: string;
  quantity: StoolQuantity;
  quantityLabel: string;
  id: string;
  formattedDate: string;
  observations: string;
  xOffset?: number;
}

// Define date range filter options
type DateRangeFilter = 'week' | 'twoWeeks' | 'all';

interface StoolChartProps {
  stoolData: StoolMetrics;
  measurementQuality: MeasurementQuality;
  patientName: string;
  ageInDays: number;
}

// Define visualization constants - Get from theme
const QUANTITY_SIZE: Record<StoolQuantity, number> = {
  small: 6,
  medium: 8,
  large: 10
};

// Y-axis labels for consistency scores
const CONSISTENCY_LABELS = [
  { value: 1, label: 'Hard' },
  { value: 2, label: 'Firm' },
  { value: 3, label: 'Normal' },
  { value: 4, label: 'Moist' },
  { value: 5, label: 'Very Moist' },
  { value: 6, label: 'Soft' },
  { value: 7, label: 'Liquid' }
];

// Helper function to convert time string (HH:MM) to milliseconds for chart positioning
const convertTimeToMilliseconds = (timeString: string): number => {
  if (!timeString || !timeString.includes(':')) return 0;

  const [hours, minutes] = timeString.split(':').map(Number);
  return (hours * 60 * 60 * 1000) + (minutes * 60 * 1000);
};

// Calculate improved visual offset for multiple entries on the same time
// Increased spacing to 60px (from 20px) for better separation
const calculateVisualOffset = (entriesAtSameTime: any[], currentEntry: any): number => {
  if (entriesAtSameTime.length <= 1) return 0;

  // Sort entries by time to ensure consistent ordering
  const sortedEntries = [...entriesAtSameTime].sort((a, b) => a.time.localeCompare(b.time));
  const index = sortedEntries.findIndex(entry => entry.id === currentEntry.id);

  // Use a percentage-based offset that scales with the chart width
  // This helps with responsive behavior
  return (index - (sortedEntries.length - 1) / 2) * 60; // 60px spacing between dots
};

const StoolChart: React.FC<StoolChartProps> = ({
  stoolData,
  measurementQuality,
  patientName,
  ageInDays
}) => {
  // Track container width for responsive adjustments
  const [containerWidth, setContainerWidth] = useState(900);
  // Date range filter state
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');

  // Update spacing based on container width
  useEffect(() => {
    const handleResize = () => {
      const chartContainer = document.querySelector('.stool-chart-container');
      if (chartContainer) {
        setContainerWidth(chartContainer.clientWidth);
      }
    };

    handleResize(); // Initial call
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!stoolData?.entries?.length) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center' }}>
            No stool data available
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Process chart data with time information
  const chartData = useMemo<ChartDataItem[]>(() => {
    // Sort entries by date and time
    const sortedEntries = [...stoolData.entries].sort((a, b) => {
      const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });

    // Create chart data points with combined date+time for positioning
    return sortedEntries.map(entry => {
      // Convert date and add time offset for positioning
      const baseDate = new Date(entry.date).getTime();
      const timeOffset = convertTimeToMilliseconds(entry.time);
      const dateWithTime = baseDate + timeOffset;

      return {
        date: baseDate, // Keep original date for grouping/filtering
        dateWithTime, // Use combined value for positioning
        time: entry.time,
        consistency: entry.consistency,
        consistencyLabel: STOOL_CONSISTENCY[entry.consistency]?.label || `Score ${entry.consistency}`,
        consistencyDescription: STOOL_CONSISTENCY[entry.consistency]?.description || '',
        color: entry.color,
        colorLabel: STOOL_COLORS[entry.color]?.label || entry.color,
        colorSignificance: STOOL_COLORS[entry.color]?.clinicalSignificance || '',
        quantity: entry.quantity,
        quantityLabel: STOOL_QUANTITIES[entry.quantity]?.label || entry.quantity,
        id: entry.id,
        formattedDate: new Date(entry.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        observations: entry.observations || 'None'
      };
    });
  }, [stoolData.entries]);

  // Filter chart data based on the selected date range
  const filteredChartData = useMemo<ChartDataItem[]>(() => {
    if (dateFilter === 'all' || chartData.length === 0) {
      return chartData;
    }

    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    if (dateFilter === 'week') {
      const weekAgo = now - (7 * oneDay);
      return chartData.filter(entry => entry.date >= weekAgo);
    } else if (dateFilter === 'twoWeeks') {
      const twoWeeksAgo = now - (14 * oneDay);
      return chartData.filter(entry => entry.date >= twoWeeksAgo);
    }

    return chartData;
  }, [chartData, dateFilter]);

  // Group entries by date for identifying multiple entries per day
  const entriesByDate = useMemo<Record<string, ChartDataItem[]>>(() => {
    return _.groupBy(filteredChartData, item => new Date(item.date).toISOString().split('T')[0]);
  }, [filteredChartData]);

  // Group entries by exact date and time for offsetting overlapping points
  const entriesByDateTime = useMemo<Record<string, ChartDataItem[]>>(() => {
    return _.groupBy(filteredChartData, item => `${item.date}-${item.time}`);
  }, [filteredChartData]);

  // Calculate visual positioning offsets for overlapping points
  const chartDataWithOffsets = useMemo<ChartDataItem[]>(() => {
    // Calculate date span to determine appropriate spacing
    const sortedByDate = [...filteredChartData].sort((a, b) => a.date - b.date);
    const firstDate = sortedByDate[0]?.date || 0;
    const lastDate = sortedByDate[sortedByDate.length - 1]?.date || 0;
    const dateSpan = lastDate - firstDate || 1;

    // Calculate responsive offset scale based on container width and date span
    // Smaller screens get smaller offsets to prevent overlap
    const baseOffsetScale = Math.min(containerWidth / 800, 1) * 60;
    const daysInView = dateSpan / (24 * 60 * 60 * 1000);
    const dayWidth = containerWidth / (daysInView + 1);
    const maxOffset = Math.min(dayWidth * 0.3, 60); // Limit offset to 30% of day width

    return filteredChartData.map(entry => {
      const key = `${entry.date}-${entry.time}`;
      const entriesAtSameTime = entriesByDateTime[key] || [];

      // Sort entries for consistent ordering
      const sortedEntries = [...entriesAtSameTime].sort((a, b) => a.time.localeCompare(b.time));
      const index = sortedEntries.findIndex(e => e.id === entry.id);
      const offsetScale = Math.min(baseOffsetScale, maxOffset);
      const xOffset = entriesAtSameTime.length <= 1 ? 0 :
        (index - (entriesAtSameTime.length - 1) / 2) * offsetScale;

      return {
        ...entry,
        xOffset
      };
    });
  }, [filteredChartData, entriesByDateTime, containerWidth]);

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}>
            <Typography variant="h6">Stool Trends</Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Chip
                label="Last Week"
                onClick={() => setDateFilter('week')}
                variant={dateFilter === 'week' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'week' ? '#d97706' : 'transparent',
                  color: dateFilter === 'week' ? 'white' : '#d97706',
                  borderColor: '#d97706',
                  '&:hover': {
                    backgroundColor: dateFilter === 'week' ? '#b45309' : '#fef3c7'
                  }
                }}
              />
              <Chip
                label="Last 2 Weeks"
                onClick={() => setDateFilter('twoWeeks')}
                variant={dateFilter === 'twoWeeks' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'twoWeeks' ? '#d97706' : 'transparent',
                  color: dateFilter === 'twoWeeks' ? 'white' : '#d97706',
                  borderColor: '#d97706',
                  '&:hover': {
                    backgroundColor: dateFilter === 'twoWeeks' ? '#b45309' : '#fef3c7'
                  }
                }}
              />
              <Chip
                label="All Time"
                onClick={() => setDateFilter('all')}
                variant={dateFilter === 'all' ? 'filled' : 'outlined'}
                size="small"
                sx={{
                  backgroundColor: dateFilter === 'all' ? '#d97706' : 'transparent',
                  color: dateFilter === 'all' ? 'white' : '#d97706',
                  borderColor: '#d97706',
                  '&:hover': {
                    backgroundColor: dateFilter === 'all' ? '#b45309' : '#fef3c7'
                  }
                }}
              />
            </Stack>
          </Box>
        
        <Box sx={{ height: 300, width: '100%', overflowX: 'auto', mb: 3 }}>
          <Box className="stool-chart-container" sx={{ minWidth: '500px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartDataWithOffsets}
                  margin={{ top: 20, right: 40, left: 60, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="dateWithTime"
                    type="number"
                    scale="time"
                    domain={['auto', 'auto']}
                    padding={{ left: 20, right: 40 }} // Add padding to prevent cutoff
                    tickFormatter={(timestamp) => {
                      const utcDate = new Date(timestamp);
                      return utcDate.toLocaleDateString('en-US', {
                        month: 'numeric',
                        day: 'numeric'
                      });
                    }}
                    // Calculate distinct dates for ticks
                    ticks={Object.keys(entriesByDate).map(dateStr => new Date(dateStr).getTime())}
                    dy={16}
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={[0.2, 7.5]} // Increased bottom padding
                    ticks={[1, 2, 3, 4, 5, 6, 7]}
                    tickFormatter={(value) => `${value}`}
                    tick={props => {
                      const label = CONSISTENCY_LABELS.find(l => l.value === props.payload.value);
                      return (
                        <g transform={`translate(${props.x},${props.y})`}>
                          <text x={-10} y={0} dy={4} textAnchor="end" fill="#666">
                            {props.payload.value}
                          </text>
                          {label && (
                            <text x={-25} y={0} dy={4} textAnchor="end" fill="#666" fontSize="10">
                              {label.label}
                            </text>
                          )}
                        </g>
                      );
                    }}
                    label={{
                      value: 'Consistency Score',
                      angle: -90,
                      position: 'insideLeft',
                      style: {
                        textAnchor: 'middle',
                        fontSize: 12,
                        fill: '#666'
                      },
                      offset: -45
                    }}
                  />

                  {/* Healthy range indicator with improved visibility */}
                  <ReferenceArea
                    y1={2.5}
                    y2={4.5}
                    fill="#4ade80"
                    fillOpacity={0.15}
                    stroke="#4ade80"
                    strokeWidth={1}
                    strokeOpacity={0.5}
                  />

                  {/* Horizontal reference lines for each consistency level */}
                  {[1, 2, 3, 4, 5, 6, 7].map(level => (
                    <ReferenceLine
                      key={`line-${level}`}
                      y={level}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                  ))}

                  {/* Line connecting dots has been removed to reduce visual noise with dense data */}

                  {/* Add vertical bands for days with multiple entries */}
                  {Object.entries(entriesByDate).map(([dateStr, entries]: [string, ChartDataItem[]]) => {
                    if (entries.length <= 1) return null;

                    // Get min and max timestamp values for this date to create the band
                    const timestamp = new Date(dateStr).getTime();
                    const dayStart = timestamp - 12 * 60 * 60 * 1000; // Extend slightly before day start
                    const dayEnd = timestamp + 36 * 60 * 60 * 1000;   // Extend slightly after day end

                    return (
                      <ReferenceArea
                        key={`band-${dateStr}`}
                        x1={dayStart}
                        x2={dayEnd}
                        fill="#F9D988" // Pale golden color
                        fillOpacity={0.2}
                        strokeOpacity={0}
                      />
                    );
                  })}

                  {/* Custom dot renderer */}
                  <Line
                    dataKey="consistency"
                    stroke="none"
                    isAnimationActive={false}
                    dot={(props) => {
                      if (!props || !props.cx || !props.cy || !props.payload) {
                        return <></>; // Return an empty fragment instead of null
                      }

                      const { cx, cy, payload } = props;

                      // Apply the x-offset to handle overlapping points
                      const adjustedCx = cx + (payload.xOffset || 0);

                      return (
                        <g key={`dot-${payload.id}`}>
                          {/* Main stool dot */}
                          <circle
                            cx={adjustedCx}
                            cy={cy}
                            r={QUANTITY_SIZE[payload.quantity]}
                            fill={getStoolColor(payload.color)}
                            stroke="#666"
                            strokeWidth={1}
                          />
                        </g>
                      );
                    }}
                    // Removed activeDot to disable hover functionality
                    activeDot={false}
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
              mb: 2
            }}
          >
            <Box component="svg" sx={{ mr: 0.5, width: 16, height: 16 }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8l4 4-4 4M3 8l-4 4 4 4"/>
              <path d="M21 12H3"/>
            </Box>
            Swipe or scroll horizontally to view all data points
          </Typography>
        )}

        {/* Updated explanation text */}
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', display: 'block' }}>
            Golden vertical bands indicate days with multiple stool observations
          </Typography>
          <Typography variant="caption" sx={{ color: '#16a34a', fontWeight: 500, display: 'block', mt: 0.5 }}>
            Green zone indicates healthy stool consistency (Types 3-4)
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', display: 'block', mt: 0.5 }}>
            More dots in the green zone over time indicate improving digestive health
          </Typography>
        </Box>
      </CardContent>
    </Card>

      {/* Enhanced Legend with more details */}
      <Card variant="outlined">
        <CardContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Consistency Guide</Typography>
              <Stack spacing={1}>
                {Object.entries(STOOL_CONSISTENCY).map(([score, details]) => (
                  <Box key={score} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Box sx={{ 
                      flexShrink: 0, 
                      width: 20, 
                      height: 20, 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      bgcolor: '#f5f5f5', 
                      border: '1px solid #d1d5db' 
                    }}>
                      <Typography variant="caption" sx={{ fontWeight: 500 }}>{score}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.label}</Typography>
                      <Typography variant="caption" color="text.secondary">{details.description}</Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Color Guide</Typography>
              <Stack spacing={1}>
                {Object.entries(STOOL_COLORS).map(([color, details]) => (
                  <Box key={color} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        border: '1px solid #9ca3af',
                        bgcolor: getStoolColor(color)
                      }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.label}</Typography>
                      {color !== 'brown' && (
                        <Typography variant="caption" sx={{ color: '#d97706' }}>
                          {color === 'bloody_red' || color === 'black' || color === 'green' ? '⚠️' : ''}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Size Guide</Typography>
                <Stack spacing={1}>
                  {Object.entries(STOOL_QUANTITIES).map(([size, details]) => (
                    <Box key={size} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          borderRadius: '50%',
                          bgcolor: '#6b7280',
                          width: QUANTITY_SIZE[size as StoolQuantity] * 2,
                          height: QUANTITY_SIZE[size as StoolQuantity] * 2
                        }}
                      />
                      <Box>
                        <Typography variant="body2" component="span" sx={{ fontWeight: 500 }}>
                          {details.label}
                        </Typography>
                        <Typography variant="caption" component="span" sx={{ ml: 0.5, color: 'text.secondary' }}>
                          ({details.description})
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Healthy Range</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ 
                    width: 20, 
                    height: 20, 
                    bgcolor: '#4ade80', 
                    opacity: 0.2, 
                    border: '1px solid #4ade80' 
                  }} />
                  <Typography variant="body2" color="text.secondary">
                    Types 3-4 (Well-formed, moist)
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default React.memo(StoolChart);