/**
 * File: StoolChart.tsx
 * Path: src/features/analytics/components/metrics
 */

import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceArea, ReferenceLine, ResponsiveContainer } from 'recharts';
import type { StoolMetrics } from '@/domain/analytics/types';
import type { MeasurementQuality } from '@/types/shared/responses';
import { STOOL_CONSISTENCY, STOOL_COLORS, STOOL_QUANTITIES } from '@/domain/progress/stool/constants';
import type { StoolColor, StoolQuantity } from '@/domain/progress/stool/types';
import _ from 'lodash';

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

// Define visualization constants
const COLOR_MAP: Record<StoolColor, string> = {
  brown: '#8B4513',
  mucous: '#E0E0E0',
  bloody_red: '#CD5C5C',
  black: '#2F4F4F',
  orange: '#DAA520',
  yellow: '#FFD700',
  green: '#556B2F',
  gray: '#808080',
  white: '#FFFFFF'
};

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
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No stool data available</p>
      </div>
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
        consistencyLabel: STOOL_CONSISTENCY[entry.consistency].label,
        consistencyDescription: STOOL_CONSISTENCY[entry.consistency].description,
        color: entry.color,
        colorLabel: STOOL_COLORS[entry.color].label,
        colorSignificance: STOOL_COLORS[entry.color].clinicalSignificance,
        quantity: entry.quantity,
        quantityLabel: STOOL_QUANTITIES[entry.quantity].label,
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
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-4 py-3">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Stool Trends</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setDateFilter('week')}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${dateFilter === 'week'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                Last Week
              </button>
              <button
                onClick={() => setDateFilter('twoWeeks')}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${dateFilter === 'twoWeeks'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                Last 2 Weeks
              </button>
              <button
                onClick={() => setDateFilter('all')}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${dateFilter === 'all'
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
            <div className="stool-chart-container" style={{ minWidth: '500px', height: '100%' }}>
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
                            fill={COLOR_MAP[payload.color]}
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
            </div>
          </div>

          {/* Add scroll notice for narrow screens */}
          {containerWidth < 600 && (
            <div className="text-xs text-gray-500 italic text-center mt-2 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <path d="M17 8l4 4-4 4M3 8l-4 4 4 4" />
                <path d="M21 12H3" />
              </svg>
              <p>Swipe or scroll horizontally to view all data points</p>
            </div>
          )}

          {/* Updated explanation text */}
          <div className="text-xs text-gray-500 italic text-center">
            <p>Golden vertical bands indicate days with multiple stool observations</p>
            <p className="mt-1 text-green-600 font-medium">Green zone indicates healthy stool consistency (Types 3-4)</p>
            <p className="mt-1">More dots in the green zone over time indicate improving digestive health</p>
          </div>
        </div>
      </div>

      {/* Enhanced Legend with more details */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Consistency Guide</h4>
            <div className="space-y-2">
              {Object.entries(STOOL_CONSISTENCY).map(([score, details]) => (
                <div key={score} className="flex items-start gap-2">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-gray-100 border border-gray-300">
                    <span className="text-xs font-medium">{score}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <div className="font-medium">{details.label}</div>
                    <div className="text-xs">{details.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Color Guide</h4>
            <div className="space-y-2">
              {Object.entries(STOOL_COLORS).map(([color, details]) => (
                <div key={color} className="flex items-center gap-2">
                  <div
                    className="w-5 h-5 rounded-full border border-gray-400"
                    style={{ backgroundColor: COLOR_MAP[color as StoolColor] }}
                  />
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">{details.label}</span>
                    {color !== 'brown' && (
                      <span className="text-xs ml-1 text-amber-600">
                        {color === 'bloody_red' || color === 'black' || color === 'green' ? '⚠️' : ''}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Size Guide</h4>
              <div className="space-y-2">
                {Object.entries(STOOL_QUANTITIES).map(([size, details]) => (
                  <div key={size} className="flex items-center gap-2">
                    <div
                      className="rounded-full bg-gray-600"
                      style={{ width: QUANTITY_SIZE[size as StoolQuantity] * 2, height: QUANTITY_SIZE[size as StoolQuantity] * 2 }}
                    />
                    <span className="text-sm text-gray-600">
                      <span className="font-medium">{details.label}</span>
                      <span className="text-xs ml-1">({details.description})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Healthy Range</h4>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-green-400 bg-opacity-20 border border-green-400" />
                <span className="text-sm text-gray-600">Types 3-4 (Well-formed, moist)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoolChart;