/**
 * File: WeightRangeGauge.tsx
 * Path: src/features/analytics/components/metrics
 */

import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Warning } from '@mui/icons-material';
import { KITTEN_DEVELOPMENT_STAGES } from '../../types/ageWeightDataDays';

interface WeightRangeGaugeProps {
  ageInDays: number;
  currentWeight: number | null | undefined;
}

const WeightRangeGauge: React.FC<WeightRangeGaugeProps> = ({ ageInDays, currentWeight }) => {
  
  // Early return if required props are missing or invalid
  if (!ageInDays || currentWeight === undefined || currentWeight === null || isNaN(currentWeight)) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>Weight Range</Typography>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              No weight measurements available yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add weight entries to see where your kitten falls in the expected range
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  // Early return if kitten is past the critical monitoring period
  if (ageInDays > 56) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Weight range monitoring is only displayed for kittens up to 8 weeks of age
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Find the appropriate weight range for this age
  const weightStage = KITTEN_DEVELOPMENT_STAGES.find(
    stage => parseInt(stage.age) === ageInDays
  );

  if (!weightStage?.weightOz) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            No weight range data available for this age
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const [minWeight, maxWeight] = weightStage.weightOz.split('-').map(Number);
  const range = maxWeight - minWeight;
  
  // Add 20% padding to each end of the range for visual purposes
  const visualPadding = range * 0.2;
  const visualMin = minWeight - visualPadding;
  const visualMax = maxWeight + visualPadding;
  const visualRange = visualMax - visualMin;
  
  // Calculate position of current weight as percentage
  const rawPosition = ((currentWeight - visualMin) / visualRange) * 100;
  const position = Math.max(0, Math.min(100, rawPosition));
  
  // Determine if weight is out of range
  const isUnderflow = currentWeight < minWeight;
  const isOverflow = currentWeight > maxWeight;

  // Material Design 3 color scheme
  const gainColor = '#22c55e'; // Green
  const sameColor = '#d97706'; // Amber
  const lossColor = '#ef4444'; // Red

  // Determine label position based on marker position
  const getLabelAlignment = () => {
    if (position < 15) return 'flex-start';
    if (position > 85) return 'flex-end';
    return 'center';
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>Weight Range</Typography>
        
        <Box sx={{ mt: 3 }}>
          {/* Main scale labels */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {minWeight.toFixed(1)} oz
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {maxWeight.toFixed(1)} oz
            </Typography>
          </Box>

          {/* Range Bar Container */}
          <Box sx={{ position: 'relative', px: 0.5, mb: 5 }}>
            {/* Full range background with extended gradients */}
            <Box 
              sx={{
                height: 16,
                borderRadius: 2,
                background: `linear-gradient(90deg, ${lossColor} 0%, ${gainColor} 50%, ${lossColor} 100%)`
              }}
            />
            
            {/* Target range indicator */}
            <Box 
              sx={{
                position: 'absolute',
                top: 0,
                height: 16,
                borderRadius: 2,
                backgroundColor: gainColor,
                opacity: 0.7,
                left: `${((minWeight - visualMin) / visualRange) * 100}%`,
                right: `${((visualMax - maxWeight) / visualRange) * 100}%`
              }}
            />

            {/* Current weight marker */}
            <Box 
              sx={{
                position: 'absolute',
                top: 0,
                left: `${position}%`,
                transform: 'translateX(-50%)'
              }}
            >
              {/* Vertical line */}
              <Box 
                sx={{
                  height: 16,
                  width: 4,
                  backgroundColor: isUnderflow || isOverflow ? lossColor : '#2196f3',
                  borderRadius: 0.5
                }}
              />
              
              {/* Weight label */}
              <Box 
                sx={{ 
                  position: 'absolute', 
                  top: 24,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  justifyContent: getLabelAlignment()
                }}
              >
                <Chip
                  size="small"
                  icon={(isUnderflow || isOverflow) ? <Warning /> : undefined}
                  label={`${currentWeight.toFixed(1)} oz`}
                  sx={{
                    backgroundColor: isUnderflow || isOverflow ? '#fee2e2' : '#e3f2fd',
                    color: isUnderflow || isOverflow ? '#991b1b' : '#1565c0',
                    fontWeight: 500,
                    '& .MuiChip-icon': {
                      color: 'inherit',
                      fontSize: '1rem'
                    }
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Target Range Label */}
          <Typography 
            variant="body2" 
            sx={{ 
              textAlign: 'center', 
              color: gainColor, 
              fontWeight: 500,
              mb: 2
            }}
          >
            Target Range
          </Typography>

          {/* Status Message */}
          <Box sx={{ textAlign: 'center' }}>
            {isUnderflow && (
              <Typography variant="body2" sx={{ color: lossColor }}>
                Weight is below the expected range for this age
              </Typography>
            )}
            {!isUnderflow && !isOverflow && position < 40 && (
              <Typography variant="body2" sx={{ color: sameColor }}>
                Weight is in the lower part of the expected range
              </Typography>
            )}
            {!isUnderflow && !isOverflow && position >= 40 && position <= 60 && (
              <Typography variant="body2" sx={{ color: gainColor }}>
                Weight is within the optimal range
              </Typography>
            )}
            {!isUnderflow && !isOverflow && position > 60 && (
              <Typography variant="body2" sx={{ color: sameColor }}>
                Weight is in the higher part of the expected range
              </Typography>
            )}
            {isOverflow && (
              <Typography variant="body2" sx={{ color: lossColor }}>
                Weight is above the expected range for this age
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default WeightRangeGauge;