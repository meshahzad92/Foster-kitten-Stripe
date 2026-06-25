/**
 * File: UriSymptomProgression.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriSymptomProgression.tsx

import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  ReferenceLine 
} from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import _ from 'lodash';

/**
 * A component that visualizes the progression of individual URI symptoms over time
 */
const UriSymptomProgression: React.FC<UriChartProps> = ({ uriData, patientName }) => {
  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Process data for symptom progression chart
  const { chartData, symptomTypes, persistentSymptoms } = useMemo(() => {
    // Sort entries by date (oldest to newest)
    const sortedEntries = [...uriData.entries].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    });
    
    // Track all unique symptom types across entries
    const uniqueSymptoms = new Set<UriSymptomType>();
    
    // Track symptom presence and severity across dates
    const symptomsByDate: Record<string, Record<UriSymptomType, UriSeverityScore>> = {};
    
    // Track which symptoms occur in multiple entries
    const symptomOccurrences: Record<UriSymptomType, number> = Object.fromEntries(
      Object.values(URI_SYMPTOMS).map(symptom => [symptom.type, 0])
    ) as Record<UriSymptomType, number>;
    
    // Process each entry to collect all symptom data
    sortedEntries.forEach((entry, entryIndex) => {
      const date = new Date(entry.date).getTime();
      
      // Initialize symptom data for this date
      if (!symptomsByDate[date]) {
        symptomsByDate[date] = {} as Record<UriSymptomType, UriSeverityScore>;
      }
      
      // Record each symptom's severity
      entry.symptoms.forEach(symptom => {
        const { symptomType, score } = symptom;
        
        // Add to unique symptoms set
        uniqueSymptoms.add(symptomType);
        
        // Record symptom severity for this date
        symptomsByDate[date][symptomType] = score;
        
        // Increment occurrence counter
        symptomOccurrences[symptomType] = (symptomOccurrences[symptomType] || 0) + 1;
      });
    });
    
    // Identify symptoms that persist across multiple entries (appear in at least 2 entries)
    const persistentSymptomTypes = Object.entries(symptomOccurrences)
      .filter(([_, count]) => count >= 2)
      .map(([symptomType]) => symptomType as UriSymptomType);
    
    // Prepare data for chart - convert to array format that Recharts expects
    const formattedData = Object.entries(symptomsByDate).map(([dateStr, symptoms], index) => {
      const dateNum = parseInt(dateStr);
      
      // Create base entry with date
      const entry: any = {
        date: dateNum,
        // Add a small offset to ensure uniqueness if timestamps might be identical
        uniqueDate: dateNum + (index * 0.001),
        formattedDate: new Date(dateNum).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
      };
      
      // Add all symptoms to this date entry
      uniqueSymptoms.forEach(symptomType => {
        // Use 0 for symptoms not present on this date (will render as gaps in line)
        entry[symptomType] = symptoms[symptomType] || 0;
      });
      
      return entry;
    });
    
    // Sort by date for proper progression display
    const sortedData = formattedData.sort((a, b) => a.date - b.date);
    
    return {
      chartData: sortedData,
      symptomTypes: Array.from(uniqueSymptoms),
      persistentSymptoms: persistentSymptomTypes
    };
  }, [uriData.entries]);

  // Only show persistent symptoms in chart to reduce clutter
  const displaySymptoms = persistentSymptoms.length > 0 ? persistentSymptoms : symptomTypes.slice(0, 3);
  
  // Ensure we're not showing too many symptoms which could make the chart hard to read
  const maxSymptomsToDisplay = 5;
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
        <h3 className="text-lg font-semibold">URI Severity Trend</h3>
      </div>
      <div className="p-4 space-y-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart 
              data={chartData}
              margin={{ top: 10, right: 30, left: 20, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="uniqueDate" 
                type="number"
                scale="time"
                domain={['auto', 'auto']}
                ticks={getCustomTicks(chartData)}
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
                tickFormatter={(value) => 
                  value > 0 ? URI_SEVERITY_LABELS[value as UriSeverityScore] || value : ''
                }
                width={80}
              />
              <Tooltip 
                formatter={(value, name, props) => {
                  // Custom tooltip label for symptom severity
                  if (value === 0) return ['Not Present', URI_SYMPTOMS[name as UriSymptomType]?.label || name];
                  return [URI_SEVERITY_LABELS[value as UriSeverityScore] || value, URI_SYMPTOMS[name as UriSymptomType]?.label || name];
                }}
                labelFormatter={(timestamp) => {
                  const date = new Date(timestamp);
                  return date.toLocaleDateString('en-US', { 
                    timeZone: 'UTC',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });
                }}
              />
              
              {/* Reference zone for severity levels */}
              <ReferenceLine y={2.5} stroke="#fef3c7" strokeWidth={10} strokeOpacity={0.3} />
              <ReferenceLine y={3.5} stroke="#ffedd5" strokeWidth={10} strokeOpacity={0.3} />
              <ReferenceLine y={4.5} stroke="#fee2e2" strokeWidth={10} strokeOpacity={0.3} />
              
              {/* Reference line for veterinary care threshold */}
              <ReferenceLine y={2} stroke="#facc15" strokeWidth={2} label={{
                position: 'right',
                value: 'Vet Care Threshold',
                fontSize: 12,
                fill: '#d97706',
                fontWeight: 'bold'
              }} />
              
              {/* Show a line for each persistent symptom */}
              {limitedDisplaySymptoms.map((symptomType) => (
                <Line
                  key={symptomType}
                  type="monotone"
                  dataKey={symptomType}
                  name={URI_SYMPTOMS[symptomType]?.label || symptomType}
                  stroke={getSymptomColor(symptomType)}
                  strokeWidth={2}
                  dot={(props) => {
                    // Recharts requires a non-null return value for dot renderer
                    if (!props || !props.cx || !props.cy || !props.payload) {
                      return <circle cx={0} cy={0} r={0} fill="none" />;
                    }
                    
                    const { cx, cy, payload, index, dataKey } = props;
                    
                    // Get severity value for this symptom
                    const severityValue = payload[dataKey as string];
                    
                    // Only show dots for values > 0 (when symptom is present)
                    if (!severityValue) {
                      return <circle cx={0} cy={0} r={0} fill="none" />;
                    }
                    
                    // Color based on severity
                    const severityScore = severityValue as UriSeverityScore;
                    const fillColor = severityScore === 1 ? '#4ade80' : 
                                   severityScore === 2 ? '#facc15' : 
                                   severityScore === 3 ? '#f97316' : 
                                   '#ef4444';
                    
                    // Fixed radius for all dots
                    const radius = 5;
                    
                    // Use a unique key combining symptom type and position
                    const uniqueKey = `dot-${dataKey}-${index}-${cx}-${cy}`;
                    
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
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
              
              <Legend 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                wrapperStyle={{ paddingTop: 20 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="text-xs text-gray-500 italic text-center">
          <p>Tracking {limitedDisplaySymptoms.length} symptom types across time</p>
        </div>
        
        {/* Simplified legend section */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Severity Guide</h4>
            <div className="flex flex-wrap gap-3">
              {Object.entries(URI_SEVERITY_LABELS).map(([score, label]) => (
                <div key={score} className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${
                    score === '1' ? 'bg-green-400' :
                    score === '2' ? 'bg-yellow-400' :
                    score === '3' ? 'bg-orange-400' : 'bg-red-400'
                  }`} />
                  <span className="text-sm text-gray-600">{label}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Reading This Chart</h4>
            <p className="text-sm text-gray-600">
              Lines show symptom types. Dots are color-coded by severity (green=mild, yellow=moderate, orange=severe, red=emergency). The yellow line marks when veterinary care is recommended.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UriSymptomProgression;