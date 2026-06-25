# Analytics Services Migration Guide

## Overview

The Analytics feature has been refactored to use specialized services following the same architecture pattern as the Progress feature. This guide will help you migrate your code from using the centralized `analyticsService` to using the specialized services.

## Why Migrate?

- **Better Separation of Concerns**: Each specialized service focuses on a specific domain
- **Enhanced Type Safety**: More specific return types and parameters
- **Additional Functionality**: Specialized services provide more domain-specific methods
- **Consistent Architecture**: Align with the patterns used in the Progress feature
- **Future Extensibility**: Makes it easier to add new specialized services (e.g., URI analytics)

## Migration Steps

### Step 1: Update Your Imports

Replace:
```typescript
import { analyticsService } from '@/api/services/analytics/AnalyticsService';
```

With:
```typescript
import { weightAnalyticsService } from '@/api/services/analytics/WeightAnalyticsService';
import { stoolAnalyticsService } from '@/api/services/analytics/StoolAnalyticsService';
```

Or use the index for cleaner imports:
```typescript
import { weightAnalyticsService, stoolAnalyticsService } from '@/api/services/analytics';
```

### Step 2: Replace Method Calls

| Old API | New API |
|---------|---------|
| `analyticsService.getPatientGrowthMetrics(userId, patientId)` | `weightAnalyticsService.getPatientGrowthMetrics(userId, patientId)` |
| `analyticsService.getPatientStoolMetrics(userId, patientId)` | `stoolAnalyticsService.getPatientStoolMetrics(userId, patientId)` |
| `analyticsService.getGrowthMilestones(ageInDays)` | `weightAnalyticsService.getGrowthMilestones(ageInDays)` |

### Step 3: Use New Specialized Methods

The specialized services include additional methods that weren't available in the original AnalyticsService:

**Weight Analytics:**
```typescript
// Get average weight gain analysis
const gainResponse = await weightAnalyticsService.getAverageWeightGain(userId, patientId);

// Get data for growth charts
const chartDataResponse = await weightAnalyticsService.getGrowthChartData(userId, patientId);
```

**Stool Analytics:**
```typescript
// Get comprehensive stool health analysis
const healthResponse = await stoolAnalyticsService.getStoolHealthAnalysis(userId, patientId);

// Get stool pattern analysis
const patternResponse = await stoolAnalyticsService.getStoolPatternAnalysis(userId, patientId);
```

## Backward Compatibility

The original `analyticsService` is still available but marked as deprecated. It will continue to work but will log deprecation warnings to the console. Eventually, it will be removed in a future release.

## Finding Places to Migrate

You can find usages of the old AnalyticsService by:

1. Searching for import statements: `import { analyticsService }`
2. Searching for method calls: `analyticsService.getPatient`
3. Running the application and looking for deprecation warnings in the console

## Example: Before and After

**Before:**
```typescript
import { analyticsService } from '@/api/services/analytics/AnalyticsService';

async function loadData(userId: string, patientId: PatientId) {
  const growthResponse = await analyticsService.getPatientGrowthMetrics(userId, patientId);
  const stoolResponse = await analyticsService.getPatientStoolMetrics(userId, patientId);
  
  // Process responses...
}
```

**After:**
```typescript
import { weightAnalyticsService, stoolAnalyticsService } from '@/api/services/analytics';

async function loadData(userId: string, patientId: PatientId) {
  const growthResponse = await weightAnalyticsService.getPatientGrowthMetrics(userId, patientId);
  const stoolResponse = await stoolAnalyticsService.getPatientStoolMetrics(userId, patientId);
  
  // Additional specialized analysis
  const weightGainResponse = await weightAnalyticsService.getAverageWeightGain(userId, patientId);
  const stoolHealthResponse = await stoolAnalyticsService.getStoolHealthAnalysis(userId, patientId);
  
  // Process responses...
}
```