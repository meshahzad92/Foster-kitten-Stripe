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

    const fetchUriData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize service if needed
        await uriService.initialize();

        // Fetch URI data
        const patientIdString = typeof patientId === 'string' ? patientId : (patientId as PatientId).valueOf();
        
        // Get all URI entries
        const uriEntries = await uriService.getEntries(userId, patientIdString as PatientId);
        
        // Get the latest entry
        const latestEntry = uriEntries.length > 0 ? uriEntries[0] : null;
        
        // Get URI statistics (if implemented in your service)
        const statistics = await uriService.getUriStatistics(userId, patientIdString as PatientId);
        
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
        console.error('Error fetching URI data:', err);
        setError(err instanceof Error ? err : new Error('Failed to load URI data'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchUriData();
  }, [userId, patientId]);

  return { uriMetrics, isLoading, error };
};