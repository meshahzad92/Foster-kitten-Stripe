/**
 * File: WeightRangeGauge.tsx
 * Path: src/features/analytics/components/metrics
 */

import React from 'react';
import { KITTEN_DEVELOPMENT_STAGES } from '../../types/ageWeightDataDays';
import { AlertTriangle } from 'lucide-react';

interface WeightRangeGaugeProps {
  ageInDays: number;
  currentWeight: number;
}

const WeightRangeGauge: React.FC<WeightRangeGaugeProps> = ({ ageInDays, currentWeight }) => {
  
  
  // Early return if required props are missing or invalid
  if (!ageInDays || currentWeight === undefined || currentWeight === null || isNaN(currentWeight)) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <p className="text-gray-500 text-center">Unable to display weight range - missing or invalid data</p>
      </div>
    );
  }

  // Early return if kitten is past the critical monitoring period
  if (ageInDays > 56) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <p className="text-gray-500 text-center">
          Weight range monitoring is only displayed for kittens up to 8 weeks of age
        </p>
      </div>
    );
  }

  // Find the appropriate weight range for this age
  const weightStage = KITTEN_DEVELOPMENT_STAGES.find(
    stage => parseInt(stage.age) === ageInDays
  );

  if (!weightStage?.weightOz) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <p className="text-gray-500 text-center">No weight range data available for this age</p>
      </div>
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

  // Determine label position class based on marker position
  const getLabelPositionClass = () => {
    if (position < 15) return 'left-0 translate-x-0';
    if (position > 85) return 'right-0 translate-x-0';
    return '-translate-x-1/2';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="text-lg font-semibold">Weight Range</h3>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          {/* Main scale labels */}
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>{minWeight.toFixed(1)} oz</span>
            <span>{maxWeight.toFixed(1)} oz</span>
          </div>

          {/* Range Bar Container - added extra padding for label overflow */}
          <div className="relative px-1">
            {/* Full range background with extended gradients */}
            <div className="h-4 rounded-full bg-gradient-to-r from-red-100 via-green-100 to-red-100" />
            
            {/* Target range indicator */}
            <div 
              className="absolute top-0 h-4 bg-green-100 rounded-full"
              style={{
                left: `${((minWeight - visualMin) / visualRange) * 100}%`,
                right: `${((visualMax - maxWeight) / visualRange) * 100}%`
              }}
            />

            {/* Current weight marker */}
            <div 
              className="absolute top-0"
              style={{ left: `${position}%` }}
            >
              {/* Vertical line */}
              <div className={`h-4 w-1 ${isUnderflow || isOverflow ? 'bg-red-600' : 'bg-blue-600'}`} />
              
              {/* Weight label - positioned based on location */}
              <div className={`absolute top-6 ${getLabelPositionClass()}`}>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium whitespace-nowrap
                  ${isUnderflow || isOverflow ? 
                    'bg-red-100 text-red-800' : 
                    'bg-blue-100 text-blue-800'
                  }`}
                >
                  {(isUnderflow || isOverflow) && 
                    <AlertTriangle className="h-3 w-3" />
                  }
                  {currentWeight.toFixed(1)} oz
                </span>
              </div>
            </div>
          </div>

          {/* Target Range Label */}
          <div className="text-center">
            <span className="text-green-600 font-medium">Target Range</span>
          </div>

          {/* Status Message */}
          <div className="text-center">
            {isUnderflow && (
              <p className="text-red-600 text-sm">
                Weight is below the expected range for this age
              </p>
            )}
            {!isUnderflow && !isOverflow && position < 40 && (
              <p className="text-orange-600 text-sm">
                Weight is in the lower part of the expected range
              </p>
            )}
            {!isUnderflow && !isOverflow && position >= 40 && position <= 60 && (
              <p className="text-green-600 text-sm">
                Weight is within the optimal range
              </p>
            )}
            {!isUnderflow && !isOverflow && position > 60 && (
              <p className="text-orange-600 text-sm">
                Weight is in the higher part of the expected range
              </p>
            )}
            {isOverflow && (
              <p className="text-red-600 text-sm">
                Weight is above the expected range for this age
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeightRangeGauge;