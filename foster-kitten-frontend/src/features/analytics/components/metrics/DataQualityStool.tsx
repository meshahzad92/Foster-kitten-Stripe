/**
 * File: DataQualityStool.tsx
 * Path: src/features/analytics/components/metrics
 */

import React from 'react';
import { Card, CardContent, Typography, Box, LinearProgress, List, ListItem, ListItemText, Divider } from '@mui/material';
import { BarChart } from '@mui/icons-material';
import type { StoolMetrics } from '@/domain/analytics';
import type { MeasurementQuality } from '@/types/shared/responses';
import { 
  calculateDataQuality, 
  isAgeInRange 
} from '@/features/analytics/utils/qualityCalculation';
import { STOOL_CONSISTENCY } from '@/domain/progress/stool/constants';

interface DataQualityStoolProps {
  stoolData: StoolMetrics;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

export const DataQualityStool: React.FC<DataQualityStoolProps> = ({
  stoolData,
  measurementQuality,
  ageInDays
}) => {
  // Display a message for kittens outside the age range
  if (!isAgeInRange(ageInDays)) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <BarChart sx={{ color: 'text.secondary' }} />
            <Typography variant="h6">Stool Data Quality Score</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Stool data quality monitoring is only displayed for kittens up to 8 weeks of age
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const { 
    quality, 
    progressWidth, 
    recommendations 
  } = calculateDataQuality(measurementQuality, ageInDays, 'stool');

  // Get latest entry details if available
  const latestEntry = stoolData.lastEntry;
  const latestConsistency = latestEntry 
    ? STOOL_CONSISTENCY[latestEntry.consistency].label 
    : null;

  // Determine color based on quality level
  const getProgressColor = () => {
    if (quality.level === 0) return '#9e9e9e';
    if (quality.level >= 5) return '#4caf50';
    if (quality.level >= 4) return '#8bc34a';
    if (quality.level >= 3) return '#ff9800';
    return '#f44336';
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <BarChart sx={{ color: 'text.secondary' }} />
          <Typography variant="h6">Stool Data Quality Score</Typography>
        </Box>

        {/* Quality Bar */}
        <Box sx={{ mb: 3 }}>
          <LinearProgress
            variant="determinate"
            value={quality.level === 0 ? 100 : parseInt(progressWidth)}
            sx={{
              height: 16,
              borderRadius: 2,
              backgroundColor: '#f5f5f5',
              '& .MuiLinearProgress-bar': {
                borderRadius: 2,
                backgroundColor: getProgressColor(),
                transition: 'all 0.5s ease'
              }
            }}
          />
        </Box>

        {/* Metrics */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
            {quality.label}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            Average: {measurementQuality.averageMeasurementGap.toFixed(1)} days between observations
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            Total records: {measurementQuality.totalRecords}
          </Typography>
          {latestEntry && latestConsistency && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Latest observation: {latestConsistency}
            </Typography>
          )}
        </Box>

        {/* Recommendations */}
        <Divider sx={{ mb: 2 }} />
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Recommendations
          </Typography>
          <List dense sx={{ py: 0 }}>
            {recommendations.map((recommendation, index) => (
              <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                <ListItemText
                  primary={`• ${recommendation}`}
                  primaryTypographyProps={{
                    variant: 'caption',
                    sx: {
                      color: (recommendation.includes('Increase') || recommendation.includes('More data')) 
                        ? 'warning.main' 
                        : 'text.secondary'
                    }
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DataQualityStool;