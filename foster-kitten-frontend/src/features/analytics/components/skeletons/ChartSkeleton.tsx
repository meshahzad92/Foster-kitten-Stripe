/**
 * File: ChartSkeleton.tsx
 * Path: src/features/analytics/components/skeletons
 */

import React from 'react';
import { Card, CardContent, Box, Skeleton, Stack } from '@mui/material';

interface ChartSkeletonProps {
  height?: number;
  showLegend?: boolean;
  showFilters?: boolean;
}

export const ChartSkeleton: React.FC<ChartSkeletonProps> = ({ 
  height = 300, 
  showLegend = false,
  showFilters = false 
}) => {
  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardContent>
        {/* Title */}
        <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
        
        {/* Filters */}
        {showFilters && (
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Skeleton variant="rounded" width={80} height={32} />
            <Skeleton variant="rounded" width={100} height={32} />
            <Skeleton variant="rounded" width={60} height={32} />
          </Stack>
        )}
        
        {/* Chart Area */}
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Skeleton 
              variant="rectangular" 
              width="100%" 
              height={height}
              sx={{ borderRadius: 1 }}
            />
          </Box>
          
          {/* Legend */}
          {showLegend && (
            <Box sx={{ width: 120 }}>
              <Stack spacing={1}>
                <Skeleton variant="text" width="80%" height={20} />
                <Skeleton variant="text" width="90%" height={20} />
                <Skeleton variant="text" width="70%" height={20} />
                <Skeleton variant="text" width="85%" height={20} />
              </Stack>
            </Box>
          )}
        </Box>
        
        {/* Data Summary */}
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-around' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width={40} height={20} />
            <Skeleton variant="text" width={60} height={16} />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width={50} height={20} />
            <Skeleton variant="text" width={70} height={16} />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width={45} height={20} />
            <Skeleton variant="text" width={55} height={16} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ChartSkeleton;