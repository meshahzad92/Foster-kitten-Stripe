/**
 * File: UriChartLegend.tsx
 * Path: src/features/analytics/components/metrics/UriChart
 */

import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import { URI_SEVERITY_LABELS } from '@/domain/progress/uri/constants';
import { getUriSeverityColor } from '@/lib/theme';

const UriChartLegend: React.FC = () => {
  // Severity colors now match UriDisplay through getUriSeverityColor which has been updated
  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Severity Guide</Typography>
            <Stack spacing={1}>
              {Object.entries(URI_SEVERITY_LABELS).map(([score, label]) => (
                <Box key={`severity-${score}`} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      bgcolor: getUriSeverityColor(Number(score))
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Indicator Guide</Typography>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box 
                    sx={{
                      width: 24, 
                      height: 24, 
                      borderRadius: '50%', 
                      opacity: 0.7,
                      bgcolor: getUriSeverityColor(2)
                    }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">Size shows number of symptoms</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box 
                    sx={{
                      width: 24, 
                      height: 24, 
                      borderRadius: '50%', 
                      opacity: 0.7, 
                      position: 'relative',
                      bgcolor: getUriSeverityColor(3)
                    }}
                  >
                    <Box 
                      sx={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '0.75rem',
                        bgcolor: '#5fa8a8' // Match the color used in UriSeverityTrendChart
                      }}
                    >
                      2
                    </Box>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">Badge shows multiple entries on same day</Typography>
              </Box>
            </Stack>
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Reading the Chart</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Each dot represents a day with URI observations. The color indicates the highest severity level recorded that day. The size of the dot reflects how many different symptoms were observed.
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              If multiple entries were recorded on the same day, they are bundled into a single dot showing the highest severity, with a numbered badge indicating how many entries were made.
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UriChartLegend;