/**
 * File: constants.ts
 * Path: src/domain/progress/stool
 */

// src/domain/progress/stool/constants.ts

import type { 
    StoolConsistencyDetail, 
    StoolColorDetail,
    StoolQuantityDetail, 
    StoolColor,
    StoolQuantity
  } from './types';
  
  /**
   * Comprehensive stool consistency reference data
   */
  export const STOOL_CONSISTENCY: Record<number, StoolConsistencyDetail> = {
    1: {
      score: 1,
      label: 'Hard and Dry',
      description: 'Hard and dry, often in pellets',
      clinicalNotes: 'Requires effort to expel from the body'
    },
    2: {
      score: 2,
      label: 'Firm but Pliable',
      description: 'Firm but not hard, pliable with segmented appearance'
    },
    3: {
      score: 3,
      label: 'Well-Formed',
      description: 'Log-like with moist surface, little or no segmentation visible'
    },
    4: {
      score: 4,
      label: 'Moist',
      description: 'Very moist/soggy but maintains log shape'
    },
    5: {
      score: 5,
      label: 'Very Moist',
      description: 'Very moist, appears more as a pile than logs'
    },
    6: {
      score: 6,
      label: 'Soft with No Shape',
      description: 'Has texture but no defined shape, may occur in piles or spots/drips'
    },
    7: {
      score: 7,
      label: 'Liquid',
      description: 'Watery with no texture, occurs in puddles and drips'
    }
  };
  
  /**
   * Comprehensive stool color reference data
   */
  export const STOOL_COLORS: Record<StoolColor, StoolColorDetail> = {
    brown: {
      color: 'brown',
      label: 'Brown',
      description: 'Normal coloration',
      clinicalSignificance: 'Normal healthy stool',
    },
    mucous: {
      color: 'mucous',
      label: 'Mucous',
      description: 'Clear, possibly slight yellow or white, slimy substance',
      clinicalSignificance: 'Bowel irritation, possible parasites or coccidia',
    },
    bloody_red: {
      color: 'bloody_red',
      label: 'Bloody/Red',
      description: 'Red blood in stool or irritation at rectum/anus',
      clinicalSignificance: 'Bowel irritation, viral or bacterial infection',
    },
    black: {
      color: 'black',
      label: 'Black',
      description: 'Tarry, possibly with large gelatinous clots',
      clinicalSignificance: 'Bleeding in upper GI tract (Exception: meconium)',
    },
    orange: {
      color: 'orange',
      label: 'Orange',
      description: 'Orange coloration',
      clinicalSignificance: 'May indicate liver or gallbladder issue',
    },
    yellow: {
      color: 'yellow',
      label: 'Yellow',
      description: 'Yellow with foul smell',
      clinicalSignificance: 'May indicate coccidia or bacterial overgrowth/imbalance',
    },
    green: {
      color: 'green',
      label: 'Green',
      description: 'Greenish coloration',
      clinicalSignificance: 'Severe bacterial infection',
    },
    gray: {
      color: 'gray',
      label: 'Gray',
      description: 'Gray coloration',
      clinicalSignificance: 'Overfeeding, lack of probiotics or bile',
    },
    white: {
      color: 'white',
      label: 'White',
      description: 'White coloration',
      clinicalSignificance: 'Severe bacterial imbalance or lack of flora',
    }
  };
  
  /**
   * Comprehensive stool quantity reference data
   */
  export const STOOL_QUANTITIES: Record<StoolQuantity, StoolQuantityDetail> = {
    small: {
      size: 'small',
      label: 'Small',
      description: 'Size of a pea'
    },
    medium: {
      size: 'medium',
      label: 'Medium',
      description: 'Size of a walnut'
    },
    large: {
      size: 'large',
      label: 'Large',
      description: 'Larger than a walnut'
    }
  };
  
  // Helper functions for UI
  export function getConsistencyLabel(score: number): string {
    return STOOL_CONSISTENCY[score]?.label ?? 'Unknown';
  }
  
  export function getColorLabel(color: StoolColor): string {
    return STOOL_COLORS[color]?.label ?? 'Unknown';
  }
  
  export function getQuantityLabel(quantity: StoolQuantity): string {
    return STOOL_QUANTITIES[quantity]?.label ?? 'Unknown';
  }