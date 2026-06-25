/**
 * File: DateTimeFields.tsx
 * Path: src/features/progress/components/common
 */

import React, { useCallback } from 'react';
import type { ProgressEntryUI, UIDateString } from '@/types/core/progress';
import {
  getCurrentTime,
  isValidTimeString,
  formatDateForDisplay,
  createUTCDate,
  dateToString,
  isValidDateString,
  getDaysBetween
} from '@/utils/dates/dateUtils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface DateTimeFieldsProps {
  entry: ProgressEntryUI;
  isEditing: boolean;
  onUpdateEntry: (updates: { date?: UIDateString; time?: string }) => void;
  patientBirthDate: string;
  validateDate?: (date: string) => boolean;
}

interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

const DateTimeFields: React.FC<DateTimeFieldsProps> = ({
  entry,
  isEditing,
  onUpdateEntry,
  patientBirthDate,
  validateDate: externalValidateDate
}) => {
  const [dateError, setDateError] = React.useState<string | null>(null);
  const [timeError, setTimeError] = React.useState<string | null>(null);

  const validateDate = useCallback((date: string): ValidationResult => {
    if (!date) {
      return { isValid: false, error: 'Date is required' };
    }
    if (!isValidDateString(date)) {
      return { isValid: false, error: 'Please enter a valid date (YYYY-MM-DD)' };
    }
    try {
      const entryDate = createUTCDate(date);
      const birthDate = createUTCDate(patientBirthDate);
      if (getDaysBetween(birthDate, entryDate) < 0) {
        return {
          isValid: false,
          error: `Date cannot be before kitten's birth date (${formatDateForDisplay(birthDate)})`
        };
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (entryDate > today) {
        return {
          isValid: false,
          error: 'Date cannot be in the future'
        };
      }

      if (externalValidateDate && !externalValidateDate(date)) {
        return {
          isValid: false,
          error: 'Date does not meet validation requirements'
        };
      }

      return {
        isValid: true,
        error: null
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Invalid date'
      };
    }
  }, [patientBirthDate, externalValidateDate]);

  const validateTime = useCallback((time: string): ValidationResult => {
    if (!time) {
      return {
        isValid: false,
        error: 'Time is required'
      };
    }

    if (!isValidTimeString(time)) {
      return {
        isValid: false,
        error: 'Please enter a valid time (HH:mm)'
      };
    }

    const [hours, minutes] = time.split(':').map(Number);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      return {
        isValid: false,
        error: 'Time must be between 00:00 and 23:59'
      };
    }

    return {
      isValid: true,
      error: null
    };
  }, []);

  const handleDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    const validation = validateDate(newDate);
    
    setDateError(validation.error);
    if (validation.isValid) {
      const utcDate = createUTCDate(newDate);
      const formattedDate = dateToString(utcDate);
      onUpdateEntry({ date: formattedDate as UIDateString });
    }
  }, [onUpdateEntry, validateDate]);

  const handleTimeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    const validation = validateTime(newTime);
    
    setTimeError(validation.error);
    if (validation.isValid) {
      const [hours, minutes] = newTime.split(':');
      const formattedTime = `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
      onUpdateEntry({ time: formattedTime });
    }
  }, [onUpdateEntry, validateTime]);

  // For read-only display
  if (!isEditing) {
    return (
      <div className="flex items-center">
        <span className="text-sm text-foreground" data-testid="datetime-display">
          {formatDateForDisplay(createUTCDate(entry.date))}, {entry.time || 'No time set'}
        </span>
      </div>
    );
  }

  // Get the current date/time if no valid values exist
  const now = new Date();
  const inputDate = entry.date || dateToString(createUTCDate(now.toISOString()));
  const inputTime = entry.time || getCurrentTime();

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="date-input" className="text-sm text-muted-foreground">Date</Label>
          <Input
            id="date-input"
            type="date"
            value={inputDate}
            onChange={handleDateChange}
            className={cn(
              dateError && "border-destructive focus-visible:ring-destructive"
            )}
            aria-invalid={!!dateError}
            aria-describedby={dateError ? "date-error" : undefined}
            data-testid="date-input"
          />
          {dateError && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertDescription id="date-error" className="text-xs">
                {dateError}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <Label htmlFor="time-input" className="text-sm text-muted-foreground">Time</Label>
          <Input
            id="time-input"
            type="time"
            value={inputTime}
            onChange={handleTimeChange}
            className={cn(
              timeError && "border-destructive focus-visible:ring-destructive"
            )}
            aria-invalid={!!timeError}
            aria-describedby={timeError ? "time-error" : undefined}
            data-testid="time-input"
          />
          {timeError && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertDescription id="time-error" className="text-xs">
                {timeError}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(DateTimeFields);