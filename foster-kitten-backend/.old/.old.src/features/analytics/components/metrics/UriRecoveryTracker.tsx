/**
 * File: UriRecoveryTracker.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriRecoveryTracker.tsx

import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  ReferenceArea,
  Legend
} from 'recharts';
import { URI_SEVERITY_LABELS, URI_AGE_RISK } from '@/domain/progress/uri/constants';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore } from '@/domain/progress/uri/types';

/**
 * Component that tracks URI recovery progress against expected timeline
 */
const UriRecoveryTracker: React.FC<UriChartProps> = ({ uriData, ageInDays, patientName }) => {
  // Need at least 2 entries to track recovery
  if (!uriData?.entries?.length || uriData.entries.length < 2) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">
          {!uriData?.entries?.length 
            ? "No URI data available" 
            : "At least 2 entries are needed to track recovery progress"}
        </p>
      </div>
    );
  }

  // Generate recovery timeline and expected curves
  const { 
    timelineData, 
    recoveryStartDate, 
    currentDay, 
    totalDuration,
    recoveryStatus,
    projectedRecoveryDay,
    severity,
    ageRiskFactor,
    isRecovering
  } = useMemo(() => {
    // Sort entries chronologically
    const sortedEntries = [...uriData.entries].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    // Identify when recovery started (first entry with highest severity)
    const peakSeverityEntry = sortedEntries.reduce((highest, current) => {
      return current.highestScore > highest.highestScore ? current : highest;
    }, sortedEntries[0]);
    
    const peakSeverityDate = new Date(peakSeverityEntry.date);
    const peakSeverity = peakSeverityEntry.highestScore;
    
    // Use entries from peak severity onwards to track recovery
    const recoveryStartIndex = sortedEntries.findIndex(e => e.date === peakSeverityEntry.date);
    const recoveryEntries = sortedEntries.slice(recoveryStartIndex);
    
    // Define recovery start date as the date of peak severity
    const recoveryStartDate = peakSeverityDate;
    
    // Calculate days since recovery started for each entry
    const timelineData = recoveryEntries.map(entry => {
      const entryDate = new Date(entry.date);
      const daysSinceStart = Math.round((entryDate.getTime() - recoveryStartDate.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        day: daysSinceStart,
        date: entryDate.getTime(),
        formattedDate: entryDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        severity: entry.highestScore,
        severityLabel: URI_SEVERITY_LABELS[entry.highestScore],
        expectedSeverity: calculateExpectedSeverity(peakSeverity, daysSinceStart, ageInDays),
        symptomCount: entry.symptoms.length
      };
    });
    
    // Get current day in recovery timeline
    const lastEntry = recoveryEntries[recoveryEntries.length - 1];
    const lastEntryDate = new Date(lastEntry.date);
    const currentDay = Math.round((lastEntryDate.getTime() - recoveryStartDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Check if we're actually recovering (severity decreasing over time)
    const isRecovering = recoveryEntries.length >= 2 && 
      recoveryEntries[recoveryEntries.length - 1].highestScore < recoveryEntries[0].highestScore;
    
    // Calculate expected recovery duration based on initial severity and age
    // Younger kittens typically take longer to recover
    let ageRiskFactor = 1.0;
    if (ageInDays < 28) {
      ageRiskFactor = 1.5; // 50% longer recovery for very young kittens
    } else if (ageInDays < 42) {
      ageRiskFactor = 1.3; // 30% longer for 4-5 week kittens
    } else if (ageInDays < 56) {
      ageRiskFactor = 1.15; // 15% longer for 6-8 week kittens
    }
    
    // Base duration on initial severity
    let baseDuration = 0;
    switch (peakSeverity) {
      case 4: baseDuration = 14; break; // Emergency - ~2 weeks
      case 3: baseDuration = 10; break; // Severe - ~10 days
      case 2: baseDuration = 7; break; // Moderate - ~1 week
      case 1: baseDuration = 4; break; // Mild - ~4 days
      default: baseDuration = 7;
    }
    
    // Apply age factor
    const totalDuration = Math.round(baseDuration * ageRiskFactor);
    
    // Project recovery day based on current trend
    let projectedRecoveryDay = totalDuration; // Default to expected duration
    
    if (recoveryEntries.length >= 3) {
      // Calculate recovery rate from available data points
      const firstSeverity = recoveryEntries[0].highestScore;
      const lastSeverity = recoveryEntries[recoveryEntries.length - 1].highestScore;
      const daysPassed = currentDay;
      
      if (daysPassed > 0 && firstSeverity > lastSeverity) {
        // Calculate daily improvement rate
        const improvementRate = (firstSeverity - lastSeverity) / daysPassed;
        
        // Project days needed to reach severity 1 (mild)
        const daysToMild = improvementRate > 0 
          ? Math.ceil((lastSeverity - 1) / improvementRate)
          : totalDuration;
        
        projectedRecoveryDay = currentDay + daysToMild;
      }
    }
    
    // Determine recovery status
    let recoveryStatus = 'on-track';
    
    if (!isRecovering) {
      recoveryStatus = 'not-improving';
    } else if (lastEntry.highestScore <= 1) {
      recoveryStatus = 'recovered';
    } else if (currentDay > totalDuration) {
      recoveryStatus = 'delayed';
    } else if (lastEntry.highestScore < calculateExpectedSeverity(peakSeverity, currentDay, ageInDays)) {
      recoveryStatus = 'ahead';
    } else if (lastEntry.highestScore > calculateExpectedSeverity(peakSeverity, currentDay, ageInDays)) {
      recoveryStatus = 'behind';
    }
    
    return {
      timelineData,
      recoveryStartDate,
      currentDay,
      totalDuration,
      recoveryStatus,
      projectedRecoveryDay,
      severity: peakSeverity,
      ageRiskFactor,
      isRecovering
    };
  }, [uriData.entries, ageInDays]);
  
  // Helper to calculate expected severity at a given day in recovery
  function calculateExpectedSeverity(initialSeverity: number, day: number, ageInDays: number): number {
    // Adjust recovery speed based on age
    let ageMultiplier = 1.0;
    if (ageInDays < 28) {
      ageMultiplier = 0.7; // 30% slower recovery for very young kittens
    } else if (ageInDays < 42) {
      ageMultiplier = 0.8; // 20% slower for 4-5 week kittens
    } else if (ageInDays < 56) {
      ageMultiplier = 0.9; // 10% slower for 6-8 week kittens
    }
    
    // Calculate recovery curve - exponential decay
    const recoveryRate = 0.15 * ageMultiplier; // Base recovery rate adjusted for age
    const expectedSeverity = initialSeverity * Math.exp(-recoveryRate * day);
    
    // Floor at 1 (mild) and ensure we return at most the initial severity
    return Math.max(1, Math.min(initialSeverity, expectedSeverity));
  }
  
  // Generate expected recovery curve data points for visualization
  interface ExpectedCurveDataPoint {
    day: number;
    expectedSeverity: number;
    formattedDate: string;
  }
  
  const expectedCurveData: ExpectedCurveDataPoint[] = [];
  for (let day = 0; day <= totalDuration + 5; day++) {
    expectedCurveData.push({
      day,
      expectedSeverity: calculateExpectedSeverity(severity, day, ageInDays),
      formattedDate: new Date(
        recoveryStartDate.getTime() + day * 24 * 60 * 60 * 1000
      ).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    });
  }
  
  // Define status configuration (colors, messages)
  const statusConfig = {
    'recovered': {
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      message: `${patientName} has recovered from URI symptoms.`,
      icon: '✓'
    },
    'ahead': {
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      message: `${patientName} is recovering faster than expected for their age.`,
      icon: '↑'
    },
    'on-track': {
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      message: `${patientName}'s recovery is progressing as expected.`,
      icon: '→'
    },
    'behind': {
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      message: `${patientName}'s recovery is slightly slower than expected.`,
      icon: '↓'
    },
    'delayed': {
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      message: `${patientName}'s recovery is taking longer than expected.`,
      icon: '⚠'
    },
    'not-improving': {
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      message: `${patientName}'s URI symptoms are not improving yet.`,
      icon: '!'
    }
  };
  
  // Get configuration for current status
  const config = statusConfig[recoveryStatus];
  
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Recovery Tracker</h3>
      </div>
      <div className="p-4 space-y-4">
        {/* Recovery status banner */}
        <div className={`rounded-md p-3 ${config.bgColor} ${config.borderColor} border`}>
          <div className="flex items-center">
            <span className={`text-xl ${config.color} mr-2`}>{config.icon}</span>
            <p className={`font-medium ${config.color}`}>{config.message}</p>
          </div>
        </div>
        
        {/* Recovery timeline chart */}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              margin={{ top: 20, right: 30, left: 20, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number"
                dataKey="day"
                domain={[0, Math.max(totalDuration + 2, currentDay + 2, (timelineData[timelineData.length - 1]?.day || 0) + 2)]}
                label={{ value: 'Days Since Peak Severity', position: 'insideBottom', offset: -10 }}
                ticks={Array.from({ length: Math.ceil(totalDuration / 2) + 1 }, (_, i) => i * 2)}
              />
              <YAxis 
                domain={[0.5, 4.5]}
                ticks={[1, 2, 3, 4]}
                tickFormatter={(value) => URI_SEVERITY_LABELS[value as UriSeverityScore] || ''}
              />
              
              <Tooltip
                formatter={(value, name) => {
                  if (name === 'severity') {
                    return [URI_SEVERITY_LABELS[Math.round(value as number) as UriSeverityScore] || value, 'Actual Severity'];
                  }
                  if (name === 'expectedSeverity') {
                    return [typeof value === 'number' ? value.toFixed(1) : value, 'Expected Severity'];
                  }
                  return [value, name];
                }}
                labelFormatter={(day) => `Day ${day} of Recovery`}
              />
              
              <Legend />
              
              {/* Reference area for expected recovery duration */}
              <ReferenceArea
                x1={0}
                x2={totalDuration}
                fill="#a7f3d0"
                fillOpacity={0.3}
                label={{
                  value: `Expected Recovery: ${totalDuration} days`,
                  position: 'insideTop',
                  fill: '#064e3b',
                  fontSize: 10
                }}
              />
              
              {/* Current day marker */}
              <ReferenceLine
                x={currentDay}
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="5 5"
                label={{
                  value: 'Today',
                  position: 'top',
                  fill: '#6366f1',
                  fontSize: 10
                }}
              />
              
              {/* Projected recovery marker (if not already recovered) */}
              {recoveryStatus !== 'recovered' && (
                <ReferenceLine
                  x={projectedRecoveryDay}
                  stroke="#8b5cf6"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  label={{
                    value: 'Projected Recovery',
                    position: 'top',
                    fill: '#8b5cf6',
                    fontSize: 10
                  }}
                />
              )}
              
              {/* Expected recovery curve */}
              <Line
                data={expectedCurveData}
                type="monotone"
                dataKey="expectedSeverity"
                name="Expected Recovery"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={false}
              />
              
              {/* Actual severity line */}
              <Line
                data={timelineData}
                type="monotone"
                dataKey="severity"
                name="Actual Severity"
                stroke="#6366f1"
                strokeWidth={3}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Recovery statistics and insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <div className="p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-700">Recovery Timeline</h4>
            <p className="text-sm text-gray-600 mt-1">
              Started: <span className="font-medium">{recoveryStartDate.toLocaleDateString()}</span>
            </p>
            <p className="text-sm text-gray-600">
              Expected duration: <span className="font-medium">{totalDuration} days</span>
            </p>
            <p className="text-sm text-gray-600">
              Current progress: <span className="font-medium">Day {currentDay}</span> 
              <span className="text-xs ml-1">({Math.round((currentDay / totalDuration) * 100)}%)</span>
            </p>
          </div>
          
          <div className="p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-700">Age Impact</h4>
            <p className="text-sm text-gray-600 mt-1">
              Age group: <span className="font-medium">{ageInDays < 28 ? 'Under 4 weeks' : ageInDays < 42 ? '4-5 weeks' : ageInDays < 56 ? '6-8 weeks' : 'Over 8 weeks'}</span>
            </p>
            <p className="text-sm text-gray-600">
              Recovery factor: <span className="font-medium">{ageRiskFactor.toFixed(1)}x</span>
              <span className="text-xs ml-1">
                ({ageRiskFactor > 1 ? `${Math.round((ageRiskFactor - 1) * 100)}% longer` : 'typical'})
              </span>
            </p>
          </div>
          
          <div className="p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-700">Recommendations</h4>
            {!isRecovering && (
              <p className="text-xs text-red-600 mt-1">
                Consider veterinary consultation as symptoms are not improving.
              </p>
            )}
            {recoveryStatus === 'delayed' && (
              <p className="text-xs text-orange-600 mt-1">
                Recovery is taking longer than expected. Ensure treatment is consistent.
              </p>
            )}
            {recoveryStatus === 'behind' && (
              <p className="text-xs text-yellow-600 mt-1">
                Monitor closely as recovery is slightly behind expected timeline.
              </p>
            )}
            {(recoveryStatus === 'on-track' || recoveryStatus === 'ahead') && (
              <p className="text-xs text-green-600 mt-1">
                Continue current care approach as recovery is progressing well.
              </p>
            )}
            {recoveryStatus === 'recovered' && (
              <p className="text-xs text-green-600 mt-1">
                Monitor for 7-10 days after recovery to watch for relapses.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UriRecoveryTracker;