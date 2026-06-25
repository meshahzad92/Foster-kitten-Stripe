/**
 * File: UriRecoveryManagement.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriRecoveryManagement.tsx

import React, { useMemo, useState } from 'react';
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
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { URI_SYMPTOMS, URI_SEVERITY_LABELS, URI_AGE_RISK } from '@/domain/progress/uri/constants';
import { Info, AlertTriangle, TrendingUp, BarChart2 } from 'lucide-react';
import type { UriChartProps } from '../../types/uri';
import type { UriSeverityScore, UriSymptomType } from '@/domain/progress/uri/types';
import { createUTCDate } from '@/utils/dates/dateUtils';

/**
 * Consolidated component that combines Recovery Tracker and Age-Adjusted Severity
 * to provide a unified recovery projection that includes age factors
 */
const UriRecoveryManagement: React.FC<UriChartProps> = ({
  uriData,
  ageInDays,
  patientName
}) => {
  // Tab state for different views
  const [activeView, setActiveView] = useState<'timeline' | 'ageAdjusted' | 'unified'>('unified');

  // Handle cases with no data
  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Need at least 2 entries for recovery tracking
  const hasEnoughEntries = uriData.entries.length >= 2;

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
    isRecovering,
    adjustedScores,
    interventionThreshold,
    veterinaryCheckpoints,
    ageAdjustedTimelineData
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

    // Determine age risk factor based on age groups in URI_AGE_RISK
    let ageRiskFactor = 1.0;
    if (ageInDays < 28) { // younger than 4 weeks
      ageRiskFactor = 1.5; // 50% longer recovery for very young kittens
    } else if (ageInDays < 42) { // 4-5 weeks
      ageRiskFactor = 1.3; // 30% longer for 4-5 week kittens
    } else if (ageInDays < 56) { // 6-8 weeks
      ageRiskFactor = 1.15; // 15% longer for 6-8 week kittens
    }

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
        ageAdjustedSeverity: Math.min(4, entry.highestScore * ageRiskFactor),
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

    // Calculate veterinary checkpoints based on severity and age
    const veterinaryCheckpoints: Array<{
      day: number;
      label: string;
      severity: UriSeverityScore;
      type: string;
    }> = [];
    
    // Add initial checkpoint
    veterinaryCheckpoints.push({
      day: 0,
      label: 'Initial Assessment',
      severity: peakSeverity,
      type: 'start'
    });

    // Add follow-up checkpoint based on severity
    if (peakSeverity >= 3) {
      // For severe/emergency cases, follow-up in 1-2 days
      veterinaryCheckpoints.push({
        day: 2,
        label: 'Follow-up Check',
        severity: peakSeverity,
        type: 'followup'
      });
    } else if (peakSeverity === 2) {
      // For moderate cases, follow-up in 3-4 days
      veterinaryCheckpoints.push({
        day: 3,
        label: 'Follow-up Check',
        severity: peakSeverity,
        type: 'followup'
      });
    }

    // Add mid-recovery checkpoint for extended cases
    if (totalDuration > 7) {
      veterinaryCheckpoints.push({
        day: Math.floor(totalDuration / 2),
        label: 'Mid-Recovery Check',
        severity: 2,
        type: 'midpoint'
      });
    }

    // Add recovery end checkpoint
    veterinaryCheckpoints.push({
      day: totalDuration,
      label: 'Expected Recovery',
      severity: 1,
      type: 'end'
    });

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

    // Generate age-adjusted timeline data for unified view
    const ageAdjustedTimelineData: Array<{
      day: number;
      expectedSeverity: number;
      severity: number | null;
      ageAdjustedSeverity: number | null;
      formattedDate: string;
    }> = [];
    
    for (let day = 0; day <= totalDuration + 5; day++) {
      const expectedSeverity = calculateExpectedSeverity(peakSeverity, day, ageInDays);
      
      // Find any actual data point for this day
      const actualDataPoint = timelineData.find(d => Math.round(d.day) === day);
      
      ageAdjustedTimelineData.push({
        day,
        expectedSeverity,
        severity: actualDataPoint?.severity || null,
        ageAdjustedSeverity: actualDataPoint?.ageAdjustedSeverity || null,
        formattedDate: new Date(
          recoveryStartDate.getTime() + day * 24 * 60 * 60 * 1000
        ).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      });
    }

    // Calculate age-adjusted severity scores for the bar chart
    const latestEntry = uriData.lastEntry;
    
    // Calculate adjusted scores for each symptom
    const adjustedScores = latestEntry?.symptoms.map(symptom => {
      const baseScore = symptom.score;
      const adjustedScore = Math.min(4, baseScore * ageRiskFactor); // Cap at 4 (emergency)
      
      return {
        symptomType: symptom.symptomType as UriSymptomType,
        name: URI_SYMPTOMS[symptom.symptomType as UriSymptomType]?.label || symptom.symptomType,
        baseScore,
        adjustedScore,
        difference: adjustedScore - baseScore
      };
    });
    
    // Sort by adjusted score (highest first)
    adjustedScores?.sort((a, b) => b.adjustedScore - a.adjustedScore);
    
    // The intervention threshold is when adjusted score reaches 2 (need for vet care)
    const interventionThreshold = 2;

    return {
      timelineData,
      recoveryStartDate,
      currentDay,
      totalDuration,
      recoveryStatus,
      projectedRecoveryDay,
      severity: peakSeverity,
      ageRiskFactor,
      isRecovering,
      adjustedScores,
      interventionThreshold,
      veterinaryCheckpoints,
      ageAdjustedTimelineData
    };
  }, [uriData.entries, uriData.lastEntry, ageInDays]);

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

  // Generate expected recovery curve data points for visualization
  const expectedCurveData = Array.from({ length: totalDuration + 5 }, (_, i) => ({
    day: i,
    expectedSeverity: calculateExpectedSeverity(severity, i, ageInDays),
    formattedDate: new Date(
      recoveryStartDate.getTime() + i * 24 * 60 * 60 * 1000
    ).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }));

  // Render empty state for insufficient data
  if (!hasEnoughEntries) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-4 py-3">
          <h3 className="text-lg font-semibold">URI Recovery Management</h3>
        </div>
        <div className="p-6">
          <div className="bg-blue-50 p-6 rounded-lg text-center">
            <div className="flex flex-col items-center">
              <AlertTriangle className="h-10 w-10 text-blue-500 mb-2" />
              <p className="text-blue-700 font-medium">At least 2 URI observations are needed to track recovery progress</p>
              <p className="text-sm text-blue-600 mt-2">
                After you record multiple observations over time, we'll be able to:
              </p>
              <ul className="text-xs text-blue-600 mt-1 list-disc text-left space-y-1 pl-5 max-w-md mx-auto">
                <li>Project an estimated recovery timeline</li>
                <li>Compare actual vs. expected progress</li>
                <li>Provide milestone-based care recommendations</li>
                <li>Adjust projections based on your kitten's age</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Recovery Management</h3>
      </div>
      <div className="p-4 space-y-4">
        {/* Recovery status banner */}
        <div className={`rounded-md p-3 ${config.bgColor} ${config.borderColor} border`}>
          <div className="flex items-center">
            <span className={`text-xl ${config.color} mr-2`}>{config.icon}</span>
            <p className={`font-medium ${config.color}`}>{config.message}</p>
          </div>
        </div>

        {/* Age Risk Information */}
        <div className="bg-blue-50 p-3 rounded-md">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Age Risk Factor: {ageRiskFactor.toFixed(1)}x</span> - Recovery for {patientName} at {ageInDays} days old is adjusted by this factor.
          </p>
          <p className="text-xs text-blue-600 mt-1">
            {ageInDays < 28 ?
              "Kittens under 4 weeks recover more slowly and need more careful observation." :
              ageInDays < 42 ?
                "Kittens 4-5 weeks old typically need more recovery time than older kittens." :
                ageInDays < 56 ?
                  "Kittens 6-8 weeks old may have slightly extended recovery periods." :
                  "Kittens over 8 weeks typically follow standard recovery timelines."}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mt-2 mb-4">
          <div className="flex space-x-4 overflow-x-auto">
            <button
              onClick={() => setActiveView('unified')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 whitespace-nowrap ${
                activeView === 'unified'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Info className="h-4 w-4" />
              Unified Recovery View
            </button>
            <button
              onClick={() => setActiveView('timeline')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 whitespace-nowrap ${
                activeView === 'timeline'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              Recovery Timeline
            </button>
            <button
              onClick={() => setActiveView('ageAdjusted')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 whitespace-nowrap ${
                activeView === 'ageAdjusted'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              Symptom Severity
            </button>
          </div>
        </div>

        {/* Unified Recovery View */}
        {activeView === 'unified' && (
          <div className="space-y-4">
            {/* Unified recovery chart */}
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  margin={{ top: 20, right: 30, left: 20, bottom: 45 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="day"
                    domain={[0, Math.max(totalDuration + 2, currentDay + 2)]}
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
                        return [value ? URI_SEVERITY_LABELS[Math.round(value as number) as UriSeverityScore] || value : 'None', 'Actual Severity'];
                      }
                      if (name === 'expectedSeverity') {
                        return [typeof value === 'number' ? value.toFixed(1) : value, 'Expected Severity'];
                      }
                      if (name === 'ageAdjustedSeverity') {
                        return [value ? (value as number).toFixed(1) : 'None', 'Age-Adjusted Severity'];
                      }
                      return [value, name];
                    }}
                    labelFormatter={(day) => `Day ${day} of Recovery`}
                  />

                  <Legend 
                    verticalAlign="bottom"
                    layout="horizontal"
                    wrapperStyle={{ paddingTop: "20px" }}
                  />

                  {/* Safe Zone reference area */}
                  <ReferenceArea
                    y1={0.5}
                    y2={1.5}
                    fill="#a7f3d0"
                    fillOpacity={0.3}
                    label={{
                      value: 'Safe Zone',
                      position: 'insideLeft',
                      fill: '#064e3b',
                      fontSize: 10
                    }}
                  />

                  {/* Caution Zone reference area */}
                  <ReferenceArea
                    y1={1.5}
                    y2={2.5}
                    fill="#fef3c7"
                    fillOpacity={0.3}
                    label={{
                      value: 'Caution',
                      position: 'insideLeft',
                      fill: '#92400e',
                      fontSize: 10
                    }}
                  />

                  {/* Danger Zone reference area */}
                  <ReferenceArea
                    y1={2.5}
                    y2={4.5}
                    fill="#fee2e2"
                    fillOpacity={0.3}
                    label={{
                      value: 'Danger',
                      position: 'insideLeft',
                      fill: '#991b1b',
                      fontSize: 10
                    }}
                  />

                  {/* Recovery path area */}
                  <ReferenceArea
                    x1={0}
                    x2={totalDuration}
                    fill="#e0f2fe"
                    fillOpacity={0.2}
                    label={{
                      value: `Expected Recovery Path (${totalDuration} days)`,
                      position: 'insideTop',
                      fill: '#075985',
                      fontSize: 10
                    }}
                  />

                  {/* Add veterinary checkpoints as reference lines */}
                  {veterinaryCheckpoints.map((checkpoint, index) => (
                    <ReferenceLine
                      key={`checkpoint-${index}`}
                      x={checkpoint.day}
                      stroke={
                        checkpoint.type === 'start' ? '#6366f1' :
                        checkpoint.type === 'followup' ? '#f59e0b' :
                        checkpoint.type === 'midpoint' ? '#8b5cf6' :
                        '#10b981'
                      }
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      label={{
                        value: checkpoint.label,
                        position: 'top',
                        fill: 
                          checkpoint.type === 'start' ? '#6366f1' :
                          checkpoint.type === 'followup' ? '#f59e0b' :
                          checkpoint.type === 'midpoint' ? '#8b5cf6' :
                          '#10b981',
                        fontSize: 10
                      }}
                    />
                  ))}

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
                    data={ageAdjustedTimelineData}
                    type="monotone"
                    dataKey="expectedSeverity"
                    name="Expected Severity"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    isAnimationActive={false}
                  />

                  {/* Actual severity line with dots */}
                  <Line
                    data={ageAdjustedTimelineData.filter(d => d.severity !== null)}
                    type="monotone"
                    dataKey="severity"
                    name="Actual Severity"
                    stroke="#6366f1"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />

                  {/* Age-adjusted severity line (additional context) */}
                  <Line
                    data={ageAdjustedTimelineData.filter(d => d.ageAdjustedSeverity !== null)}
                    type="monotone"
                    dataKey="ageAdjustedSeverity"
                    name="Age-Adjusted Severity"
                    stroke="#f87171"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Recovery milestones and stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Recovery Milestones</h4>
                <div className="space-y-2">
                  {veterinaryCheckpoints.map((checkpoint, index) => (
                    <div key={`milestone-${index}`} className="flex items-center">
                      <div className={`w-4 h-4 rounded-full mr-2 ${
                        checkpoint.type === 'start' ? 'bg-blue-500' :
                        checkpoint.type === 'followup' ? 'bg-amber-500' :
                        checkpoint.type === 'midpoint' ? 'bg-purple-500' :
                        'bg-green-500'
                      }`} />
                      <div>
                        <p className="text-xs font-medium">{checkpoint.label}</p>
                        <p className="text-xs text-gray-500">
                          Day {checkpoint.day}
                          {checkpoint.day <= currentDay ? ' (passed)' : ` (in ${checkpoint.day - currentDay} days)`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Recovery Status</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Started</p>
                    <p className="text-xs font-medium">{recoveryStartDate.toLocaleDateString()}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Initial Severity</p>
                    <p className="text-xs font-medium">{URI_SEVERITY_LABELS[severity as UriSeverityScore]}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Current Day</p>
                    <p className="text-xs font-medium">Day {currentDay} of {totalDuration}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Progress</p>
                    <p className="text-xs font-medium">{Math.round((currentDay / totalDuration) * 100)}%</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Expected Recovery</p>
                    <p className="text-xs font-medium">{new Date(recoveryStartDate.getTime() + totalDuration * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-600">Recovery Rate</p>
                    <p className={`text-xs font-medium ${
                      recoveryStatus === 'ahead' ? 'text-blue-600' :
                      recoveryStatus === 'behind' || recoveryStatus === 'delayed' ? 'text-amber-600' :
                      recoveryStatus === 'not-improving' ? 'text-red-600' :
                      'text-green-600'
                    }`}>
                      {recoveryStatus === 'not-improving' ? 'Not improving yet' :
                       recoveryStatus === 'ahead' ? 'Faster than expected' :
                       recoveryStatus === 'behind' ? 'Slower than expected' :
                       recoveryStatus === 'delayed' ? 'Significantly delayed' :
                       recoveryStatus === 'recovered' ? 'Fully recovered' :
                       'On track'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Recommendations section */}
            <div className={`p-4 rounded-md ${config.bgColor} ${config.borderColor} border`}>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h4>
              <div className="space-y-2">
                {recoveryStatus === 'not-improving' && (
                  <p className="text-xs text-red-600">
                    Consider veterinary consultation as symptoms are not improving after {currentDay} days.
                  </p>
                )}
                {recoveryStatus === 'delayed' && (
                  <p className="text-xs text-orange-600">
                    Recovery is taking longer than expected. Ensure treatment is consistent and consider follow-up veterinary care.
                  </p>
                )}
                {recoveryStatus === 'behind' && (
                  <p className="text-xs text-yellow-600">
                    Monitor closely as recovery is slightly behind expected timeline. Note any new or worsening symptoms.
                  </p>
                )}
                {(recoveryStatus === 'on-track' || recoveryStatus === 'ahead') && !isRecovering && (
                  <p className="text-xs text-amber-600">
                    While timing is on track, symptoms have not shown improvement. Continue treatments and monitor closely.
                  </p>
                )}
                {(recoveryStatus === 'on-track' || recoveryStatus === 'ahead') && isRecovering && (
                  <p className="text-xs text-green-600">
                    Continue current care approach as recovery is progressing well. Maintain consistent treatment until fully recovered.
                  </p>
                )}
                {recoveryStatus === 'recovered' && (
                  <p className="text-xs text-green-600">
                    Monitor for 7-10 days after recovery to watch for any return of symptoms or relapses.
                  </p>
                )}
                
                <p className="text-xs text-gray-600 mt-2">
                  <span className="font-medium">Next checkpoint:</span>{' '}
                  {veterinaryCheckpoints.find(c => c.day > currentDay) 
                    ? (() => {
                        const nextCheckpoint = veterinaryCheckpoints.find(c => c.day > currentDay);
                        return nextCheckpoint ? `${nextCheckpoint.label} in ${nextCheckpoint.day - currentDay} days` : "All recovery checkpoints passed";
                      })()
                    : "All recovery checkpoints passed"}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Recovery Timeline View */}
        {activeView === 'timeline' && (
          <div className="space-y-4">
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
        )}

        {/* Age-Adjusted Severity View */}
        {activeView === 'ageAdjusted' && (
          <div className="space-y-4">
            <div className="bg-blue-50 p-3 rounded-md">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Age Risk Factor: {ageRiskFactor.toFixed(1)}x</span> - Severity scores are adjusted by this factor due to {patientName}'s age ({ageInDays} days).
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Younger kittens are at higher risk for URI complications and may need veterinary care at lower symptom severity.
              </p>
            </div>
            
            {/* Bar chart comparing base and adjusted scores */}
            <div className="h-[300px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={adjustedScores}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  barSize={20}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    interval={0}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    domain={[0, 4]}
                    ticks={[0, 1, 2, 3, 4]}
                    tickFormatter={(value) => value === 0 ? '0' : URI_SEVERITY_LABELS[value as UriSeverityScore] || value}
                  />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === 'baseScore') return [URI_SEVERITY_LABELS[value as UriSeverityScore] || value, 'Base Severity'];
                      if (name === 'adjustedScore' && typeof value === 'number') return [value.toFixed(1), 'Age-Adjusted Severity'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  
                  {/* Reference line for veterinary care threshold */}
                  <ReferenceLine 
                    y={interventionThreshold} 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    label={{
                      value: 'Vet Care Threshold',
                      position: 'right',
                      fill: '#d97706',
                      fontSize: 12
                    }}
                  />
                  
                  <Bar 
                    dataKey="baseScore" 
                    name="Base Severity" 
                    fill="#8884d8" 
                  />
                  <Bar 
                    dataKey="adjustedScore" 
                    name="Age-Adjusted Severity" 
                    fill="#f87171"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {/* Care implications */}
            {adjustedScores && adjustedScores.some(s => s.baseScore < interventionThreshold && s.adjustedScore >= interventionThreshold) && (
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mt-2">
                <p className="text-amber-800 font-medium">
                  Age-Adjusted Care Alert
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  While base severity scores suggest monitoring only, {patientName}'s young age increases the risk. Consider veterinary consultation if symptoms persist or worsen.
                </p>
              </div>
            )}
            
            {/* Explanation */}
            <div className="mt-2 text-sm text-gray-600">
              <p>
                This chart displays both the standard severity scores (blue) and the age-adjusted scores (red) for each symptom. The yellow line indicates the threshold for veterinary intervention.
              </p>
              <p className="mt-1">
                <span className="font-medium">How to use:</span> When age-adjusted scores exceed the threshold line, consider veterinary care even if the standard scores suggest monitoring only.
              </p>
            </div>
            
            {/* Symptom details table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm text-left text-gray-500 border-collapse">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 py-2">Symptom</th>
                    <th className="px-4 py-2">Base Severity</th>
                    <th className="px-4 py-2">Age-Adjusted</th>
                    <th className="px-4 py-2">Care Level</th>
                  </tr>
                </thead>
                <tbody>
                  {adjustedScores?.map((symptom, index) => (
                    <tr key={`symptom-${index}`} className="bg-white border-b">
                      <td className="px-4 py-2 font-medium text-gray-900">{symptom.name}</td>
                      <td className="px-4 py-2">{URI_SEVERITY_LABELS[symptom.baseScore as UriSeverityScore]}</td>
                      <td className="px-4 py-2">{symptom.adjustedScore.toFixed(1)}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          symptom.adjustedScore >= 3.5 ? 'bg-red-100 text-red-800' :
                          symptom.adjustedScore >= 2.5 ? 'bg-orange-100 text-orange-800' :
                          symptom.adjustedScore >= 1.5 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {symptom.adjustedScore >= 3.5 ? 'Emergency' :
                           symptom.adjustedScore >= 2.5 ? 'Urgent Care' :
                           symptom.adjustedScore >= 1.5 ? 'Monitor Closely' :
                           'Routine Care'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UriRecoveryManagement;