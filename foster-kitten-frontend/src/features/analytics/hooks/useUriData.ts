/**
 * File: useUriData.ts
 * Path: src/features/analytics/hooks
 */

// src/features/analytics/hooks/useUriData.ts

import { useState, useEffect } from 'react';
import { uriService } from '@/api/services/uri';
import type { UriMetrics } from '@/features/analytics/types/uri';
import type { PatientId } from '@/domain/patient';
import { createISO8601Date } from '@/domain/shared/DateType';
import { isExamplePatient } from '@/features/patient-records/utils/examplePatient';

interface UseUriDataResult {
  uriMetrics: UriMetrics | null;
  isLoading: boolean;
  error: Error | null;
}

export const useUriData = (userId: string | undefined, patientId: PatientId | string | undefined): UseUriDataResult => {
  const [uriMetrics, setUriMetrics] = useState<UriMetrics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId || !patientId) {
      setIsLoading(false);
      setUriMetrics(null);
      return;
    }

    const abortController = new AbortController();

    const fetchUriData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Check if this is the example patient
        const patientIdString = typeof patientId === 'string' ? patientId : (patientId as PatientId).valueOf();
        
        if (isExamplePatient(patientIdString)) {
          // Return mock URI metrics showing improvement over time for example patient
          const today = new Date();
          
          const mockUriEntries = [
            {
              id: 'example-uri-1',
              date: createISO8601Date(new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString()),
              time: '16:00',
              highestScore: 1 as const,
              careRecommendation: 'monitor' as const,
              symptoms: [
                { symptomType: 'sneezing' as const, score: 1 as const },
                { symptomType: 'nasalDischarge' as const, score: 1 as const },
                { symptomType: 'conjunctivitis' as const, score: 1 as const }
              ]
            },
            {
              id: 'example-uri-2',
              date: createISO8601Date(new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000).toISOString()),
              time: '11:15',
              highestScore: 2 as const,
              careRecommendation: 'vet-within-days' as const,
              symptoms: [
                { symptomType: 'sneezing' as const, score: 2 as const },
                { symptomType: 'nasalDischarge' as const, score: 2 as const },
                { symptomType: 'conjunctivitis' as const, score: 2 as const }
              ]
            },
            {
              id: 'example-uri-3',
              date: createISO8601Date(new Date(today.getTime() - 13 * 24 * 60 * 60 * 1000).toISOString()),
              time: '09:30',
              highestScore: 3 as const,
              careRecommendation: 'vet-within-hours' as const,
              symptoms: [
                { symptomType: 'sneezing' as const, score: 3 as const },
                { symptomType: 'nasalDischarge' as const, score: 3 as const },
                { symptomType: 'conjunctivitis' as const, score: 3 as const }
              ]
            }
          ];
          
          const mockMetrics: UriMetrics = {
            entries: mockUriEntries,
            lastEntry: mockUriEntries[0], // Most recent entry
            measurementQuality: {
              totalRecords: 3,
              averageMeasurementGap: 4,
              lastMeasurementAge: 5,
              daysTracked: 13
            },
            symptomFrequency: {
              sneezing: 3,
              nasalDischarge: 3,
              conjunctivitis: 3
            },
            severityDistribution: { 1: 3, 2: 3, 3: 3, 4: 0 },
            requiresVeterinaryCare: false, // Currently improving
            timeframeForCare: null,
            symptomStats: {
              mostCommonSymptoms: [
                { symptomType: 'sneezing' as const, count: 3 },
                { symptomType: 'nasalDischarge' as const, count: 3 },
                { symptomType: 'conjunctivitis' as const, count: 3 }
              ],
              mostSevereSymptoms: [
                { symptomType: 'sneezing' as const, maxScore: 3 as const },
                { symptomType: 'nasalDischarge' as const, maxScore: 3 as const },
                { symptomType: 'conjunctivitis' as const, maxScore: 3 as const }
              ]
            }
          };
          
          setUriMetrics(mockMetrics);
          setIsLoading(false);
          return;
        }

        // Initialize service if needed
        await uriService.initialize();

        // Fetch URI data
        
        // Get all URI entries - access the data property from ServiceResponse
        const entriesResponse = await uriService.getEntries(userId, patientIdString as PatientId);
        const uriEntries = entriesResponse.data || [];
        
        // Get the latest entry
        const latestEntry = uriEntries.length > 0 ? uriEntries[0] : null;
        
        // Get URI statistics (if implemented in your service)
        const statisticsResponse = await uriService.getUriStatistics(userId, patientIdString as PatientId);
        const statistics = statisticsResponse.data || {
          count: 0,
          latestEntry: null,
          symptomFrequency: {},
          severityDistribution: { 1: 0, 2: 0, 3: 0, 4: 0 },
          requiresVeterinaryCare: false,
          timeframeForCare: null
        };
        
        // Calculate measurement quality
        const measurementQuality = {
          totalRecords: uriEntries.length,
          averageMeasurementGap: statistics.count > 1 ? 7 : 0, // Default placeholder value
          lastMeasurementAge: latestEntry ? 0 : 0, // Would need to calculate actual days
          daysTracked: statistics.count > 0 ? 30 : 0 // Default placeholder value
        };

        // Format entries for the chart/analysis components
        const formattedEntries = uriEntries.map(entry => ({
          id: entry.id || '',
          date: entry.date,
          time: entry.time || '00:00',
          highestScore: entry.highestScore,
          careRecommendation: entry.careRecommendation,
          symptoms: entry.symptoms.map(symptom => ({
            symptomType: symptom.symptomType,
            score: symptom.score
          }))
        }));
        
        // Calculate symptom frequency from entries if not provided in statistics
        if (!statistics.symptomFrequency || Object.keys(statistics.symptomFrequency).length === 0) {
          const symptomFrequency: Record<string, number> = {};
          uriEntries.forEach(entry => {
            entry.symptoms.forEach(symptom => {
              const { symptomType } = symptom;
              symptomFrequency[symptomType] = (symptomFrequency[symptomType] || 0) + 1;
            });
          });
          statistics.symptomFrequency = symptomFrequency;
        }

        // Calculate additional symptom statistics for advanced analytics
        const symptomFreq = statistics.symptomFrequency || {};
        
        // Transform to array and sort for most common symptoms
        const mostCommonSymptoms = Object.entries(symptomFreq)
          .map(([symptomType, count]) => ({
            symptomType: symptomType as any,
            count: count as number
          }))
          .sort((a, b) => b.count - a.count);
        
        // Calculate most severe symptoms
        const symptomMaxSeverity: Record<string, number> = {};
        uriEntries.forEach(entry => {
          entry.symptoms.forEach(symptom => {
            const { symptomType, score } = symptom;
            if (!symptomMaxSeverity[symptomType] || score > symptomMaxSeverity[symptomType]) {
              symptomMaxSeverity[symptomType] = score;
            }
          });
        });
        
        const mostSevereSymptoms = Object.entries(symptomMaxSeverity)
          .map(([symptomType, maxScore]) => ({
            symptomType: symptomType as any,
            maxScore: maxScore as any
          }))
          .sort((a, b) => b.maxScore - a.maxScore);
        
        // Create the metrics object
        const metrics: UriMetrics = {
          entries: formattedEntries,
          lastEntry: latestEntry ? {
            id: latestEntry.id || '',
            date: latestEntry.date,
            time: latestEntry.time || '00:00',
            highestScore: latestEntry.highestScore,
            careRecommendation: latestEntry.careRecommendation,
            symptoms: latestEntry.symptoms.map(symptom => ({
              symptomType: symptom.symptomType,
              score: symptom.score
            }))
          } : null,
          measurementQuality,
          symptomFrequency: statistics.symptomFrequency,
          severityDistribution: statistics.severityDistribution,
          requiresVeterinaryCare: statistics.requiresVeterinaryCare,
          timeframeForCare: statistics.timeframeForCare,
          // Add enhanced analytics
          symptomStats: {
            mostCommonSymptoms,
            mostSevereSymptoms
          }
        };

        setUriMetrics(metrics);
      } catch (err) {
        // Don't set error state if the request was aborted
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        console.error('Error fetching URI data:', err);
        setError(err instanceof Error ? err : new Error('Failed to load URI data'));
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchUriData();
    
    // Cleanup function to abort requests when component unmounts or dependencies change
    return () => {
      abortController.abort();
    };
  }, [userId, patientId]);

  return { uriMetrics, isLoading, error };
};