/**
 * File: DataQualityUri.tsx
 * Path: src/features/analytics/components/metrics
 */

// src/features/analytics/components/metrics/DataQualityUri.tsx
import React from 'react';
import { Card, CardContent, Typography, Box, LinearProgress, List, ListItem, ListItemText, Divider } from '@mui/material';
import { BarChart } from '@mui/icons-material';
import type { UriMetrics } from '@/features/analytics/types/uri';
import type { MeasurementQuality } from '@/types/shared/responses';
import { 
  calculateDataQuality, 
  isAgeInRange 
} from '@/features/analytics/utils/qualityCalculation';
import { URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import type { UriSeverityScore } from '@/domain/progress/uri/types';

interface DataQualityUriProps {
  uriData: UriMetrics;
  measurementQuality: MeasurementQuality;
  ageInDays: number;
}

const DataQualityUri: React.FC<DataQualityUriProps> = ({
  uriData,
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
            <Typography variant="h6">URI Data Quality Score</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            URI data quality monitoring is only displayed for kittens up to 8 weeks of age
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // This is a workaround since the qualityCalculation.ts only supports 'weight' or 'stool'
  const { 
    quality, 
    progressWidth, 
    recommendations: baseRecommendations 
  } = calculateDataQuality(measurementQuality, ageInDays, 'stool');
  
  // Customize recommendations for URI
  const recommendations = baseRecommendations.map(rec => 
    rec.replace('stool observations', 'URI assessments')
  );

  // Get latest entry details if available
  const latestEntry = uriData.lastEntry;
  const latestSeverity = latestEntry 
    ? URI_SEVERITY_LABELS[latestEntry.highestScore as UriSeverityScore] 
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
          <Typography variant="h6">URI Data Quality Score</Typography>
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
            Average: {measurementQuality.averageMeasurementGap.toFixed(1)} days between URI assessments
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            Total records: {measurementQuality.totalRecords}
          </Typography>
          {latestEntry && latestSeverity && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Latest assessment: {latestSeverity}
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

// Export as both default and named export for flexibility
export { DataQualityUri };
export default DataQualityUri;