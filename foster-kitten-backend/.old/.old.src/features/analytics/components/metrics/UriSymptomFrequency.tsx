/**
 * File: UriSymptomFrequency.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriSymptomFrequency.tsx

import React, { useMemo } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { URI_SYMPTOMS } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSymptomType } from '@/domain/progress/uri/types';

interface SymptomCountData {
  name: string;
  value: number;
  symptomType: UriSymptomType;
  fill: string;
}

/**
 * A component that visualizes the frequency of different URI symptoms
 */
const UriSymptomFrequency: React.FC<UriChartProps> = ({ uriData }) => {
  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Format data for chart
  const symptomData = useMemo(() => {
    // Color palette for pie chart
    const COLORS = [
      '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', 
      '#f59e0b', '#10b981', '#14b8a6', '#0ea5e9', '#6366f1'
    ];

    // Calculate symptom frequencies from entries if not provided in symptomFrequency
    let symptomCounts: Record<UriSymptomType, number> = Object.fromEntries(
      Object.keys(URI_SYMPTOMS).map(key => [key, 0])
    ) as Record<UriSymptomType, number>;
    
    if (uriData.symptomFrequency) {
      // Use existing symptom frequency data if available
      symptomCounts = uriData.symptomFrequency as Record<UriSymptomType, number>;
    } else {
      // Otherwise, calculate from entries
      uriData.entries.forEach(entry => {
        entry.symptoms.forEach(symptom => {
          const { symptomType } = symptom;
          symptomCounts[symptomType] = (symptomCounts[symptomType] || 0) + 1;
        });
      });
    }
    
    // Convert to array format for pie chart
    const symptomArray = Object.entries(symptomCounts)
      .map(([symptomType, count]) => ({
        symptomType: symptomType as UriSymptomType,
        count
      }))
      .sort((a, b) => b.count - a.count); // Sort by frequency (most frequent first)
    
    // Map to pie chart format with colors
    return symptomArray.map((symptom, index) => ({
      name: URI_SYMPTOMS[symptom.symptomType]?.label || symptom.symptomType,
      value: symptom.count,
      symptomType: symptom.symptomType,
      fill: COLORS[index % COLORS.length]
    }));
  }, [uriData.entries, uriData.symptomFrequency]);

  // Calculate total symptom occurrences for percentage calculation
  const totalSymptoms = useMemo(() => 
    symptomData.reduce((sum, item) => sum + item.value, 0), 
    [symptomData]
  );

  // Only show top 6 symptoms for better visualization
  const displayData = useMemo(() => 
    symptomData.slice(0, Math.min(symptomData.length, 6)), 
    [symptomData]
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Symptom Frequency</h3>
      </div>
      <div className="p-4">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={displayData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({
                  cx,
                  cy,
                  midAngle,
                  innerRadius,
                  outerRadius,
                  percent,
                  name
                }) => {
                  const RADIAN = Math.PI / 180;
                  const radius = innerRadius + (outerRadius - innerRadius) * 1.2;
                  const x = cx + radius * Math.cos(-midAngle * RADIAN);
                  const y = cy + radius * Math.sin(-midAngle * RADIAN);

                  // Only show label for segments with at least 10% proportion
                  return percent >= 0.1 ? (
                    <text
                      x={x}
                      y={y}
                      fill="#333"
                      textAnchor={x > cx ? 'start' : 'end'}
                      dominantBaseline="central"
                      fontSize={12}
                    >
                      {`${name} (${(percent * 100).toFixed(0)}%)`}
                    </text>
                  ) : null;
                }}
              >
                {displayData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name, props) => {
                  const percentage = ((value as number) / totalSymptoms * 100).toFixed(1);
                  return [`${value} (${percentage}%)`, name];
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 text-xs text-gray-600 text-center">
          <p>Distribution of {totalSymptoms} total symptom occurrences across {uriData.entries.length} entries</p>
        </div>
      </div>
      
      <div className="px-4 py-3 border-t border-gray-200">
        <h4 className="text-sm font-medium mb-2">Symptom Insights</h4>
        <div className="text-xs text-gray-600 space-y-1">
          {displayData.length > 0 && (
            <p>
              <span className="font-medium" style={{ color: displayData[0].fill }}>
                {displayData[0].name}
              </span> is the most commonly recorded symptom ({displayData[0].value} occurrences).
            </p>
          )}
          
          {/* Add symptom-specific advice based on most common symptoms */}
          {displayData.some(item => item.symptomType === 'breathing' && item.value > 1) && (
            <p className="text-amber-600">
              Regular monitoring of breathing issues is important as this can indicate more serious complications.
            </p>
          )}
          
          {displayData.some(item => item.symptomType === 'lethargy' && item.value > 1) && (
            <p className="text-amber-600">
              Lethargy often accompanies other symptoms and may indicate dehydration or illness progression.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UriSymptomFrequency;