/**
 * File: UriSymptomMonitoringHub.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/UriSymptomMonitoringHub.tsx

import React, { useState, useMemo } from 'react';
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
import { Layers, TrendingUp, BrainCircuit, AlertTriangle, History } from 'lucide-react';
import type { UriChartProps } from '../../types/uri';
import type { UriSymptomType, UriSeverityScore } from '@/domain/progress/uri/types';
import { createUTCDate } from '@/utils/dates/dateUtils';
import _ from 'lodash';

// Separate components for modularity
import { UriSymptomProgressionChart } from '@/features/analytics/components/metrics/symptom-modules/UriSymptomProgressionChart';
import { UriSymptomCorrelationView } from '@/features/analytics/components/metrics/symptom-modules/UriSymptomCorrelationView';
import { UriSymptomInsightsView } from '@/features/analytics/components/metrics/symptom-modules/UriSymptomInsightsView';

/**
 * A unified hub for URI symptom monitoring that combines progression and correlation views
 */
const UriSymptomMonitoringHub: React.FC<UriChartProps> = ({ 
  uriData, 
  measurementQuality,
  patientName, 
  ageInDays 
}) => {
  // Active tab state
  const [activeView, setActiveView] = useState<'progression' | 'correlation' | 'insights'>('progression');

  if (!uriData?.entries?.length) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <p className="text-gray-500 text-center">No URI data available</p>
      </div>
    );
  }

  // Check if there are enough entries for correlation analysis
  const hasEnoughData = uriData.entries.length >= 3;

  // Get all symptoms detected across entries
  const allSymptoms = useMemo(() => {
    const symptomSet = new Set<UriSymptomType>();
    
    uriData.entries.forEach(entry => {
      entry.symptoms.forEach(symptom => {
        symptomSet.add(symptom.symptomType as UriSymptomType);
      });
    });
    
    return Array.from(symptomSet);
  }, [uriData.entries]);

  // Process data for symptom progression chart
  const { 
    symptomProgressionData, 
    latestActiveSymptoms, 
    symptomTrends, 
    persistentSymptoms,
    getSymptomColor
  } = useMemo(() => {
    // Sort entries by date (oldest to newest)
    const sortedEntries = [...uriData.entries].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    // Track all unique symptom types across entries
    const uniqueSymptoms = new Set<UriSymptomType>();
    
    // Track symptom presence and severity across dates
    const symptomsByDate: Record<string, Record<UriSymptomType, UriSeverityScore>> = {};
    
    // Track which symptoms occur in multiple entries
    const symptomOccurrences: Record<UriSymptomType, number> = Object.fromEntries(
      Object.values(URI_SYMPTOMS).map(symptom => [symptom.type, 0])
    ) as Record<UriSymptomType, number>;
    
    // Define symptom colors
    const SYMPTOM_COLORS: Record<string, string> = {
      'sneezing': '#8884d8',
      'nasalDischarge': '#82ca9d',
      'breathing': '#ffc658',
      'conjunctivitis': '#ff8042',
      'eyeDischarge': '#0088fe',
      'eyeSquinting': '#00c49f',
      'cornealUlcers': '#ffbb28',
      'oralUlcers': '#ff8042',
      'nasalUlcers': '#a4de6c',
      'lethargy': '#d0ed57',
      'bodyTemperature': '#83a6ed',
      'appetite': '#8dd1e1'
    };
    
    // Helper to get color for each symptom type
    const getSymptomColor = (symptomType: string) => 
      SYMPTOM_COLORS[symptomType] || '#8884d8';
    
    // Process each entry to collect all symptom data
    sortedEntries.forEach(entry => {
      const date = new Date(entry.date).getTime();
      
      // Initialize symptom data for this date
      if (!symptomsByDate[date]) {
        symptomsByDate[date] = {} as Record<UriSymptomType, UriSeverityScore>;
      }
      
      // Record each symptom's severity
      entry.symptoms.forEach(symptom => {
        const { symptomType, score } = symptom;
        
        // Add to unique symptoms set
        uniqueSymptoms.add(symptomType as UriSymptomType);
        
        // Record symptom severity for this date
        symptomsByDate[date][symptomType as UriSymptomType] = score as UriSeverityScore;
        
        // Increment occurrence counter
        symptomOccurrences[symptomType as UriSymptomType] = (symptomOccurrences[symptomType as UriSymptomType] || 0) + 1;
      });
    });
    
    // Identify symptoms that persist across multiple entries (appear in at least 2 entries)
    const persistentSymptomTypes = Object.entries(symptomOccurrences)
      .filter(([_, count]) => count >= 2)
      .map(([symptomType]) => symptomType as UriSymptomType);
    
    // Prepare data for chart - convert to array format that Recharts expects
    const formattedData = Object.entries(symptomsByDate).map(([dateStr, symptoms]) => {
      const dateNum = parseInt(dateStr);
      
      // Create base entry with date
      const entry: any = {
        date: dateNum,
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
    
    // Get latest active symptoms
    const lastEntry = sortedEntries[sortedEntries.length - 1];
    const activeSymptoms = lastEntry.symptoms.map(s => s.symptomType as UriSymptomType);
    
    // Calculate symptom trends
    const trends: Record<UriSymptomType, 'improving' | 'worsening' | 'stable' | 'new'> = Object.fromEntries(
      Object.values(URI_SYMPTOMS).map(symptom => [symptom.type, 'stable'])
    ) as Record<UriSymptomType, 'improving' | 'worsening' | 'stable' | 'new'>;
    
    if (sortedEntries.length >= 2) {
      const lastEntry = sortedEntries[sortedEntries.length - 1];
      const previousEntry = sortedEntries[sortedEntries.length - 2];
      
      // Check each symptom in the latest entry
      lastEntry.symptoms.forEach(symptom => {
        const symptomType = symptom.symptomType as UriSymptomType;
        const currentScore = symptom.score;
        
        // Find the same symptom in previous entry
        const previousSymptom = previousEntry.symptoms.find(s => s.symptomType === symptomType);
        
        if (!previousSymptom) {
          trends[symptomType] = 'new';
        } else if (currentScore > previousSymptom.score) {
          trends[symptomType] = 'worsening';
        } else if (currentScore < previousSymptom.score) {
          trends[symptomType] = 'improving';
        } else {
          trends[symptomType] = 'stable';
        }
      });
    }
    
    return {
      symptomProgressionData: sortedData,
      latestActiveSymptoms: activeSymptoms,
      symptomTrends: trends,
      persistentSymptoms: persistentSymptomTypes,
      getSymptomColor
    };
  }, [uriData.entries]);

  // Process data for symptom correlation
  const correlationData = useMemo(() => {
    if (uriData.entries.length < 3) return [];
    
    const entries = uriData.entries;
    const totalEntries = entries.length;
    
    // Track which symptoms appear in each entry
    const symptomPresence = Object.fromEntries(
      Object.keys(URI_SYMPTOMS).map(symptom => [symptom as UriSymptomType, []])
    ) as unknown as Record<UriSymptomType, boolean[]>;
    
    // Collect all unique symptom types
    const allSymptomTypes = new Set<UriSymptomType>();
    
    // Process each entry to build presence matrix
    entries.forEach(entry => {
      // Get symptoms present in this entry
      const symptomsInEntry = new Set(entry.symptoms.map(s => s.symptomType as UriSymptomType));
      
      // Update presence record for each symptom type
      symptomsInEntry.forEach(symptom => {
        allSymptomTypes.add(symptom);
        
        if (!symptomPresence[symptom]) {
          symptomPresence[symptom] = Array(totalEntries).fill(false);
        }
      });
      
      // Mark present symptoms for this entry
      allSymptomTypes.forEach(symptomType => {
        const entryIndex = entries.indexOf(entry);
        if (!symptomPresence[symptomType]) {
          symptomPresence[symptomType] = Array(totalEntries).fill(false);
        }
        symptomPresence[symptomType][entryIndex] = symptomsInEntry.has(symptomType);
      });
    });
    
    // Calculate correlations between all symptom pairs
    const correlations: {
      symptom1: UriSymptomType;
      symptom2: UriSymptomType;
      correlation: number;
      cooccurrences: number;
      totalEntries: number;
    }[] = [];
    
    const symptomTypes = Array.from(allSymptomTypes);
    
    for (let i = 0; i < symptomTypes.length; i++) {
      for (let j = i + 1; j < symptomTypes.length; j++) {
        const symptom1 = symptomTypes[i];
        const symptom2 = symptomTypes[j];
        
        const presenceA = symptomPresence[symptom1];
        const presenceB = symptomPresence[symptom2];
        
        // Count occurrences
        let countA = 0;
        let countB = 0;
        let countBoth = 0;
        
        for (let k = 0; k < totalEntries; k++) {
          if (presenceA[k]) countA++;
          if (presenceB[k]) countB++;
          if (presenceA[k] && presenceB[k]) countBoth++;
        }
        
        // Calculate correlation (simple co-occurrence measure)
        // Using Jaccard similarity: intersection / union
        const union = countA + countB - countBoth;
        const correlation = union > 0 ? countBoth / union : 0;
        
        correlations.push({
          symptom1,
          symptom2,
          correlation,
          cooccurrences: countBoth,
          totalEntries
        });
      }
    }
    
    // Sort by correlation (highest first)
    return correlations.sort((a, b) => b.correlation - a.correlation);
  }, [uriData.entries]);

  // Get top correlations to display
  const topCorrelations = correlationData.slice(0, 5);

  // Get insights based on correlations and trends
  const insights = useMemo(() => {
    const insightsList: { type: 'warning' | 'info' | 'success'; text: string }[] = [];
    
    // Check for worsening symptoms
    const worseningSymptoms = Object.entries(symptomTrends)
      .filter(([_, trend]) => trend === 'worsening')
      .map(([symptom]) => symptom);
    
    if (worseningSymptoms.length > 0) {
      const symptomNames = worseningSymptoms.map(
        s => URI_SYMPTOMS[s as UriSymptomType]?.label || s
      ).join(', ');
      
      insightsList.push({
        type: 'warning',
        text: `Worsening symptoms detected: ${symptomNames}. Monitor closely.`
      });
    }
    
    // Check for critical symptom patterns
    if (uriData.entries.some(entry => 
      entry.symptoms.some(s => s.symptomType === 'breathing' && s.score >= 3)
    )) {
      insightsList.push({
        type: 'warning',
        text: 'Severe breathing difficulties have been detected. This may require urgent care.'
      });
    }
    
    // Check for improvement signs
    const improvingSymptoms = Object.entries(symptomTrends)
      .filter(([_, trend]) => trend === 'improving')
      .map(([symptom]) => symptom);
    
    if (improvingSymptoms.length > 0) {
      insightsList.push({
        type: 'success',
        text: 'Some symptoms are showing improvement. Continue current care approach.'
      });
    }
    
    // Show correlation insights
    if (topCorrelations.length > 0 && topCorrelations[0].correlation > 0.3) {
      const { symptom1, symptom2, correlation } = topCorrelations[0];
      const name1 = URI_SYMPTOMS[symptom1]?.label || symptom1;
      const name2 = URI_SYMPTOMS[symptom2]?.label || symptom2;
      
      insightsList.push({
        type: 'info',
        text: `${name1} and ${name2} frequently occur together (${Math.round(correlation * 100)}% correlation). Watch for both symptoms.`
      });
    }
    
    // Age-specific insights
    if (ageInDays < 42) {
      insightsList.push({
        type: 'info',
        text: `Young kittens (${ageInDays} days) may need more aggressive monitoring and treatment of URI symptoms.`
      });
    }
    
    return insightsList;
  }, [symptomTrends, topCorrelations, ageInDays, uriData.entries]);

  // Get trend indicator style
  const getTrendStyle = (trend: string) => {
    switch (trend) {
      case 'improving':
        return { text: 'Improving', color: 'text-green-600' };
      case 'worsening':
        return { text: 'Worsening', color: 'text-red-600' };
      case 'new':
        return { text: 'New', color: 'text-blue-600' };
      default:
        return { text: 'Stable', color: 'text-gray-600' };
    }
  };

  // Calculate time cutoffs for recent periods
  const now = new Date().getTime();
  const oneDayAgo = now - (24 * 60 * 60 * 1000);
  const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">URI Symptom Analysis</h3>
      </div>
      
      <div className="p-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Active Symptoms */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-gray-500" />
              Active Symptoms
            </h4>
            <div className="mt-2">
              {latestActiveSymptoms.length > 0 ? (
                <div className="space-y-1.5">
                  {latestActiveSymptoms.map(symptom => {
                    const label = URI_SYMPTOMS[symptom]?.label || symptom;
                    const trend = symptomTrends[symptom];
                    const { text, color } = getTrendStyle(trend);
                    
                    return (
                      <div key={symptom} className="flex items-center justify-between">
                        <span className="text-sm">{label}</span>
                        <span className={`${color} text-sm font-medium`}>{text}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No active symptoms</p>
              )}
            </div>
          </div>
          
          {/* Critical Insights */}
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <h4 className="text-sm font-medium text-blue-700 flex items-center gap-1.5">
              <BrainCircuit className="h-4 w-4 text-blue-500" />
              Key Insights
            </h4>
            <div className="mt-2">
              {insights.length > 0 ? (
                <ul className="space-y-1">
                  {insights.slice(0, 2).map((insight, index) => (
                    <li 
                      key={index}
                      className={`text-xs ${
                        insight.type === 'warning' ? 'text-amber-700' :
                        insight.type === 'success' ? 'text-green-700' :
                        'text-blue-700'
                      }`}
                    >
                      • {insight.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-blue-700">No critical insights available</p>
              )}
            </div>
          </div>
          
          {/* Recent Activity */}
          <div className="bg-violet-50 rounded-lg p-3 border border-violet-200">
            <h4 className="text-sm font-medium text-violet-700 flex items-center gap-1.5">
              <History className="h-4 w-4 text-violet-500" />
              Recent Activity
            </h4>
            <div className="mt-2">
              {uriData.entries.some(entry => new Date(entry.date).getTime() > oneDayAgo) ? (
                <div className="space-y-1">
                  <p className="text-xs text-violet-700">
                    • Symptoms recorded in the last 24 hours
                  </p>
                  <p className="text-xs text-violet-600">
                    • {uriData.entries.filter(entry => new Date(entry.date).getTime() > oneWeekAgo).length} entries in the past week
                  </p>
                </div>
              ) : (
                <p className="text-xs text-violet-700">
                  • Last entry was {Math.round((now - new Date(uriData.entries[uriData.entries.length - 1].date).getTime()) / (1000 * 60 * 60 * 24))} days ago
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 mt-2 mb-4">
          <div className="flex space-x-4">
            <button 
              onClick={() => setActiveView('progression')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 ${
                activeView === 'progression' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              Symptom Progression
            </button>
            <button 
              onClick={() => setActiveView('correlation')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 ${
                activeView === 'correlation' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              disabled={!hasEnoughData}
            >
              <Layers className="h-4 w-4" />
              Symptom Patterns
            </button>
            <button 
              onClick={() => setActiveView('insights')}
              className={`pb-2 text-sm font-medium flex items-center gap-1.5 ${
                activeView === 'insights' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BrainCircuit className="h-4 w-4" />
              Detailed Insights
            </button>
          </div>
        </div>
        
        {/* Tab Content */}
        <div className="mt-4">
          {/* Progression View */}
          {activeView === 'progression' && (
            <UriSymptomProgressionChart 
              progressionData={symptomProgressionData}
              persistentSymptoms={persistentSymptoms}
              latestActiveSymptoms={latestActiveSymptoms}
              getSymptomColor={getSymptomColor}
            />
          )}
          
          {/* Correlation View */}
          {activeView === 'correlation' && (
            <UriSymptomCorrelationView 
              hasEnoughData={hasEnoughData}
              topCorrelations={topCorrelations}
            />
          )}
          
          {/* Insights View */}
          {activeView === 'insights' && (
            <UriSymptomInsightsView 
              insights={insights}
              allSymptoms={allSymptoms}
              latestActiveSymptoms={latestActiveSymptoms}
              symptomTrends={symptomTrends}
              ageInDays={ageInDays}
              uriData={uriData}
              getTrendStyle={getTrendStyle}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default UriSymptomMonitoringHub;