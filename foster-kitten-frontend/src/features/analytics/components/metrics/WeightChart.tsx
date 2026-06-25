/**
 * File: WeightChart.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo, useState, useCallback } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { WeightData } from '@/features/analytics/types/analytics';
import type { MeasurementQuality } from '@/types/shared/responses';
import { formatWeightData } from '../../types/growth';
import _ from 'lodash';
import { getWeightChangeColor } from '@/lib/theme';
import { useWeightUnit } from '@/features/progress/context/WeightUnitContext';
import { convertWeight } from '@/domain/progress/weight/unitConversion';

// Define date range filter options
type DateRangeFilter = 'week' | 'twoWeeks' | 'all';

// Helper function to convert time (HH:MM) to millisecond offset for better sorting
const convertTimeToOffset = (timeString: string): number => {
  if (!timeString || !timeString.includes(':')) return 0;
  
  const [hours, minutes] = timeString.split(':').map(Number);
  return (hours * 60 * 60 * 1000) + (minutes * 60 * 1000); // Convert to milliseconds
};

interface WeightChartProps {
  weightData: WeightData;
  measurementQuality: MeasurementQuality;
  patientName: string;
  ageInDays: number;
}

const WeightChart: React.FC<WeightChartProps> = ({
  weightData,
  measurementQuality,
  patientName,
  ageInDays
}) => {
  // Get the current weight unit preference
  const { weightUnit } = useWeightUnit();
  
  // Date range filter state
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  // Track container width for responsive adjustments
  const [containerWidth, setContainerWidth] = useState(900);
  
  // Check if we have data - used later for conditional rendering
  const hasData = weightData?.previousWeights?.length > 0;

  // Update container width on resize
  React.useEffect(() => {
    const handleResize = () => {
      const chartContainer = document.querySelector('.weight-chart-container');
      if (chartContainer) {
        setContainerWidth(chartContainer.clientWidth);
      }
    };

    handleResize(); // Initial call
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Process weight data with weight change calculations
  const processedChartData = useMemo(() => {
    if (!hasData) {
      return [];
    }
    
    const rawData = formatWeightData(weightData.previousWeights);
    
    // Sort by date (oldest to newest)
    const sortedData = [...rawData].sort((a, b) => a.date - b.date);
    
    // Convert weights to selected unit
    const convertedData = sortedData.map(entry => ({
      ...entry,
      // Store original weight and convert to display unit
      originalWeight: entry.weight,
      originalUnit: entry.weightUnit || 'oz',
      weight: convertWeight(
        entry.weight, 
        entry.weightUnit || 'oz', 
        weightUnit
      )
    }));
    
    // Calculate weight change status for each point using the converted weights
    const allProcessedData = convertedData.map((entry, index) => {
      const prevEntry = index > 0 ? convertedData[index - 1] : null;
      
      // Calculate percent change if we have a previous entry
      let percentChange = 0;
      let changeStatus = 'same';
      
      if (prevEntry) {
        percentChange = ((entry.weight - prevEntry.weight) / prevEntry.weight) * 100;
        
        // Add debug logging to see what's happening with the calculations
        console.log(`Entry: ${entry.weight}${weightUnit}, Previous: ${prevEntry.weight}${weightUnit}, Change: ${percentChange.toFixed(2)}%`);
        
        // Use consistent 5% threshold from WEIGHT_CONSTANTS instead of hardcoded 1%
        if (Math.abs(percentChange) < 5) {
          changeStatus = 'same'; // Less than 5% change (matching WeightDisplay)
        } else if (percentChange > 0) {
          changeStatus = 'increase'; // Changed from 'gain' to 'increase' for consistency
        } else {
          changeStatus = 'decrease'; // Changed from 'loss' to 'decrease' for consistency
        }
        
        // Log the final status
        console.log(`Status: ${changeStatus}`);
      } else {
        // First entry should have a special status to match the WeightDisplay component
        changeStatus = 'earliest';
        console.log(`First entry: ${entry.weight}${weightUnit}, Status: ${changeStatus}`);
      }
      
      // Format time for display (using date only since we don't have time information)
      const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      
      return {
        ...entry,
        // Add a small offset to ensure uniqueness if timestamps might be identical
        uniqueDate: entry.date + (index * 0.001),
        percentChange: Math.round(percentChange * 10) / 10,
        changeStatus,
        formattedDate
      };
    });
    
    // Apply date filtering
    if (dateFilter === 'all' || allProcessedData.length === 0) {
      return allProcessedData;
    }
    
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (dateFilter === 'week') {
      const weekAgo = now - (7 * oneDay);
      return allProcessedData.filter(entry => entry.date >= weekAgo);
    } else if (dateFilter === 'twoWeeks') {
      const twoWeeksAgo = now - (14 * oneDay);
      return allProcessedData.filter(entry => entry.date >= twoWeeksAgo);
    }
    
    return allProcessedData;
  }, [weightData?.previousWeights, dateFilter, weightUnit, hasData]);

  // Function to generate custom ticks for the x-axis - memoized for performance
  const getCustomTicks = useMemo(() => {
    return (chartData) => {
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
  
  // Define callbacks for filter buttons
  const handleWeekFilter = useCallback(() => setDateFilter('week'), []);
  const handleTwoWeeksFilter = useCallback(() => setDateFilter('twoWeeks'), []);
  const handleAllFilter = useCallback(() => setDateFilter('all'), []);

  // MOVED: Conditional rendering after all hooks are defined
  if (!hasData) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center' }}>
            No weight data available
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}>
          <Typography variant="h6">Weight Trends</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <Chip
              label="Last Week"
              onClick={handleWeekFilter}
              variant={dateFilter === 'week' ? 'filled' : 'outlined'}
              size="small"
              sx={{
                backgroundColor: dateFilter === 'week' ? '#7c3aed' : 'transparent',
                color: dateFilter === 'week' ? 'white' : '#7c3aed',
                borderColor: '#7c3aed',
                '&:hover': {
                  backgroundColor: dateFilter === 'week' ? '#6d28d9' : '#ede9fe'
                }
              }}
            />
            <Chip
              label="Last 2 Weeks"
              onClick={handleTwoWeeksFilter}
              variant={dateFilter === 'twoWeeks' ? 'filled' : 'outlined'}
              size="small"
              sx={{
                backgroundColor: dateFilter === 'twoWeeks' ? '#7c3aed' : 'transparent',
                color: dateFilter === 'twoWeeks' ? 'white' : '#7c3aed',
                borderColor: '#7c3aed',
                '&:hover': {
                  backgroundColor: dateFilter === 'twoWeeks' ? '#6d28d9' : '#ede9fe'
                }
              }}
            />
            <Chip
              label="All Time"
              onClick={handleAllFilter}
              variant={dateFilter === 'all' ? 'filled' : 'outlined'}
              size="small"
              sx={{
                backgroundColor: dateFilter === 'all' ? '#7c3aed' : 'transparent',
                color: dateFilter === 'all' ? 'white' : '#7c3aed',
                borderColor: '#7c3aed',
                '&:hover': {
                  backgroundColor: dateFilter === 'all' ? '#6d28d9' : '#ede9fe'
                }
              }}
            />
          </Stack>
        </Box>
        
        <Box sx={{ height: 300, width: '100%', overflowX: 'auto' }}>
          <Box className="weight-chart-container" sx={{ minWidth: '500px', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={processedChartData}
                margin={{ top: 10, right: 30, left: 20, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="uniqueDate"
                  type="number"
                  scale="time"
                  domain={['auto', 'auto']}
                  ticks={getCustomTicks(processedChartData)}
                  tickFormatter={(timestamp) => {
                    const utcDate = new Date(timestamp);
                    return utcDate.toLocaleDateString('en-US', { timeZone: 'UTC' });
                  }}
                  dy={16}
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  label={{ 
                    value: `Weight (${weightUnit})`, 
                    angle: -90, 
                    position: 'insideLeft',
                    style: { 
                      textAnchor: 'middle',
                      fontSize: 12,
                      fill: '#666'
                    }
                  }}
                  tick={{ fontSize: 12 }}
                  width={80}
                />
                <Tooltip
                  labelFormatter={(timestamp) => {
                    const entry = processedChartData.find(item => item.uniqueDate === timestamp);
                    return entry ? entry.formattedDate : '';
                  }}
                  formatter={(value, name, props) => {
                    if (name === 'weight') {
                      // Safely handle the value which could be a string
                      const numValue = typeof value === 'number' ? value : parseFloat(String(value));
                      return [`${numValue.toFixed(1)} ${weightUnit}`, 'Weight'];
                    }
                    return [value, name];
                  }}
                  contentStyle={{
                    fontSize: '12px',
                    padding: '8px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#8884d8"
                  strokeWidth={2}
                  dot={(props) => {
                    // Recharts requires a non-null return value for dot renderer
                    if (!props || !props.cx || !props.cy || !props.payload) {
                      return <circle cx={0} cy={0} r={0} fill="none" />;
                    }
                    
                    const { cx, cy, payload, index } = props;
                    
                    // Get color based on weight change status
                    const status = payload.changeStatus;
                    const fillColor = getWeightChangeColor(status);
                    
                    // Use consistent dot size matching one-symptom size from UriSeverityTrendChart
                    // URI chart uses: payload.symptoms * 2 + 4, so one symptom = 6
                    const radius = 6;
                    
                    // Use a unique key combining payload uniqueDate and position
                    const uniqueKey = `dot-${payload.uniqueDate}-${cx}-${cy}`;
                    
                    return (
                      <circle
                        key={uniqueKey}
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill={fillColor}
                        opacity={0.7}
                        stroke="#666"
                        strokeWidth={1}
                      />
                    );
                  }}
                  isAnimationActive={true}
                  animationDuration={500}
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
        
        <Typography 
          variant="caption" 
          sx={{ 
            textAlign: 'center', 
            color: 'text.secondary',
            fontStyle: 'italic',
            display: 'block'
          }}
        >
          Dot colors indicate weight change: green (increase), amber (stable), orange (decrease)
        </Typography>
      </CardContent>
    </Card>
  );
};

export default React.memo(WeightChart);