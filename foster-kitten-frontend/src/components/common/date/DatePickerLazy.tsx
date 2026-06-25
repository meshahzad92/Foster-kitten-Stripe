/**
 * Lazy-loaded Material-UI Date Pickers
 * This reduces initial bundle size by ~187KB
 */

import React, { lazy, Suspense } from 'react';
import { TextField, Skeleton } from '@mui/material';
import type { DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import type { DateCalendarProps } from '@mui/x-date-pickers/DateCalendar';

// Lazy load the date picker components
const DatePickerComponent = lazy(() => 
  import('@mui/x-date-pickers/DatePicker').then(module => ({
    default: module.DatePicker
  }))
);

const DateCalendarComponent = lazy(() => 
  import('@mui/x-date-pickers/DateCalendar').then(module => ({
    default: module.DateCalendar
  }))
);

// Loading fallback for DatePicker
const DatePickerSkeleton = () => (
  <TextField
    fullWidth
    disabled
    placeholder="Select date..."
    InputProps={{
      endAdornment: <Skeleton variant="circular" width={24} height={24} />
    }}
  />
);

// Loading fallback for DateCalendar
const DateCalendarSkeleton = () => (
  <Skeleton 
    variant="rectangular" 
    width={320} 
    height={290} 
    sx={{ borderRadius: 1 }}
  />
);

// Lazy DatePicker with Suspense boundary
export const DatePickerLazy: React.FC<DatePickerProps<any>> = (props) => {
  return (
    <Suspense fallback={<DatePickerSkeleton />}>
      <DatePickerComponent {...props} />
    </Suspense>
  );
};

// Lazy DateCalendar with Suspense boundary
export const DateCalendarLazy: React.FC<any> = (props) => {
  return (
    <Suspense fallback={<DateCalendarSkeleton />}>
      <DateCalendarComponent {...props} />
    </Suspense>
  );
};

// Also export LocalizationProvider as it's required for date pickers
export { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
export { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';