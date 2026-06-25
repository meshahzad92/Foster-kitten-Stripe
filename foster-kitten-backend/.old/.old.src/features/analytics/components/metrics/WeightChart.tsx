/**
 * File: WeightChart.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { WeightData } from '@/features/analytics/types/analytics';
import type { MeasurementQuality } from '@/types/shared/responses';
import { formatWeightData } from '../../types/growth';
import _ from 'lodash';

// Define date range filter options
type DateRangeFilter = 'week' | 'twoWeeks' | 'all';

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
  // Date range filter state
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  // Track container width for responsive adjustments
  const [containerWidth, setContainerWidth] = useState(900);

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

  if (!weightData?.previousWeights?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No weight data available</p>
      </div>
    );
  }

  // Process weight data with weight change calculations
  const processedChartData = useMemo(() => {
    const rawData = formatWeightData(weightData.previousWeights);
    
    // Sort by date (oldest to newest)
    const sortedData = [...rawData].sort((a, b) => a.date - b.date);
    
    // Calculate weight change status for each point
    const allProcessedData = sortedData.map((entry, index) => {
      const prevEntry = index > 0 ? sortedData[index - 1] : null;
      
      // Calculate percent change if we have a previous entry
      let percentChange = 0;
      let changeStatus = 'same';
      
      if (prevEntry) {
        percentChange = ((entry.weight - prevEntry.weight) / prevEntry.weight) * 100;
        
        // Determine change status
        if (Math.abs(percentChange) < 1) {
          changeStatus = 'same'; // Less than 1% change
        } else if (percentChange > 0) {
          changeStatus = 'gain';
        } else {
          changeStatus = 'loss';
        }
      }
      
      return {
        ...entry,
        // Add a small offset to ensure uniqueness if timestamps might be identical
        uniqueDate: entry.date + (index * 0.001),
        percentChange: Math.round(percentChange * 10) / 10,
        changeStatus,
        // Data for tooltip
        formattedDate: new Date(entry.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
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
  }, [weightData.previousWeights, dateFilter]);

  // Function to generate custom ticks for the x-axis
  const getCustomTicks = (chartData) => {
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
          <h3 className="text-lg font-semibold">Weight Trends</h3>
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
          <div className="weight-chart-container" style={{ minWidth: '500px', height: '100%' }}>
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
                    value: 'Weight (oz)', 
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
                      return [`${value} oz`, 'Weight'];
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
                    const fillColor = status === 'gain' ? '#4ade80' : // Green for gain
                                    status === 'same' ? '#facc15' : // Yellow for same
                                    '#ef4444'; // Red for loss
                    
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
          <p>Dot colors indicate weight change: green (gain), yellow (stable), red (loss)</p>
        </div>
      </div>
    </div>
  );
};

export default WeightChart;