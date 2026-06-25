/**
 * File: UriSymptomProgressionChart.tsx
 * Path: src/features/analytics/components/metrics/symptom-modules
 */

// src/features/analytics/components/metrics/symptom-modules/UriSymptomProgressionChart.tsx

import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  Legend
} from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';

interface UriSymptomProgressionChartProps {
  progressionData: any[];
  persistentSymptoms: UriSymptomType[];
  latestActiveSymptoms: UriSymptomType[];
  getSymptomColor: (symptomType: string) => string;
}

export const UriSymptomProgressionChart: React.FC<UriSymptomProgressionChartProps> = ({
  progressionData,
  persistentSymptoms,
  latestActiveSymptoms,
  getSymptomColor
}) => {
  return (
    <div className="space-y-4">
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart 
            data={progressionData}
            margin={{ top: 20, right: 30, left: 10, bottom: 65 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              type="number"
              scale="time"
              domain={['auto', 'auto']}
              tickFormatter={(timestamp) => {
                const date = new Date(timestamp);
                return date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                });
              }}
              height={60}
              tick={({ x, y, payload }) => (
                <text
                  x={x}
                  y={y}
                  dy={16}
                  textAnchor="end"
                  transform={`rotate(-45, ${x}, ${y})`}
                  fontSize={12}
                >
                  {new Date(payload.value).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric'
                  })}
                </text>
              )}
            />
            <YAxis 
              domain={[0, 4]}
              ticks={[0, 1, 2, 3, 4]}
              tickFormatter={(value) => 
                value > 0 ? URI_SEVERITY_LABELS[value as UriSeverityScore] || '' : 'None'
              }
              width={85} // Increased width for full labels
            />
            <Tooltip 
              formatter={(value, name, props) => {
                // Custom tooltip label for symptom severity
                if (value === 0) return ['Not Present', URI_SYMPTOMS[name as UriSymptomType]?.label || name];
                return [URI_SEVERITY_LABELS[value as UriSeverityScore] || value, URI_SYMPTOMS[name as UriSymptomType]?.label || name];
              }}
              labelFormatter={(timestamp) => {
                // Format date in tooltip
                const date = new Date(timestamp);
                return date.toLocaleDateString('en-US', {
                  weekday: 'short',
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
            <ReferenceLine y={2} stroke="#facc15" strokeDasharray="3 3" label={{
              position: 'right',
              value: 'Vet Care Threshold',
              fontSize: 10,
              fill: '#d97706'
            }} />
            
            {/* Show a line for active and persistent symptoms */}
            {(persistentSymptoms.length > 0 ? persistentSymptoms : latestActiveSymptoms.slice(0, 3)).map((symptomType) => (
              <Line
                key={symptomType}
                type="monotone"
                dataKey={symptomType}
                name={URI_SYMPTOMS[symptomType]?.label || symptomType}
                stroke={getSymptomColor(symptomType)}
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 1 }}
                activeDot={{ r: 6 }}
                connectNulls={false}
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
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-3 rounded-md">
        <div>
          <h4 className="text-xs font-medium text-gray-600">Severity Guide</h4>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {Object.entries(URI_SEVERITY_LABELS).map(([score, label]) => (
              <div key={score} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded-full ${
                  score === '1' ? 'bg-green-400' :
                  score === '2' ? 'bg-yellow-400' :
                  score === '3' ? 'bg-orange-400' : 'bg-red-400'
                }`} />
                <span className="text-xs text-gray-600">{label}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="text-xs font-medium text-gray-600">Trend Indicators</h4>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <div className="text-xs text-green-600 font-medium">Improving</div>
            <div className="text-xs text-red-600 font-medium">Worsening</div>
            <div className="text-xs text-gray-600 font-medium">Stable</div>
            <div className="text-xs text-blue-600 font-medium">New</div>
          </div>
        </div>
        
        <div>
          <h4 className="text-xs font-medium text-gray-600">Reading This Chart</h4>
          <p className="text-xs text-gray-500 mt-1">
            Lines show symptom severity over time. Gaps indicate when a symptom wasn't present or recorded.
          </p>
        </div>
      </div>
    </div>
  );
};