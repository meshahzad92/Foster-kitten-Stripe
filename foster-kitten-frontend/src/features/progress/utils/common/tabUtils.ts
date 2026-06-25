/**
 * File: tabUtils.ts
 * Path: src/features/progress/utils/common
 */

// src/features/progress/utils/tabUtils.ts
import { createUTCDate, dateToString } from '@/utils/dates/dateUtils';
import type { ProgressEntryUI } from '@/types/core/progress';

const convertDateForComparison = (date: string, time: string = '00:00'): Date => {
  try {
    if (!date) return new Date();
    
    if (date.includes(' ')) {
      const currentYear = new Date().getFullYear();
      const [month, day] = date.split(' ');
      const monthMap = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
      };
      const monthIndex = monthMap[month as keyof typeof monthMap];
      return new Date(currentYear, monthIndex, parseInt(day), 
        ...time.split(':').map(Number));
    }
    return new Date(`${date}T${time}`);
  } catch (error) {
    console.error('Error converting date:', error);
    return new Date();
  }
};

export const getDisplayOrder = (
  entries: ProgressEntryUI[] | undefined | null,
  editingEntryId: string | null
): ProgressEntryUI[] => {
  if (!Array.isArray(entries) || entries.length === 0) return [];

  // First filter out any entries marked for removal
  const validEntries = entries.filter(entry => 
    entry && !entry.isRemoved
  );
  
  const regularEntries = validEntries.filter(entry => 
    entry && 
    typeof entry === 'object' && 
    (!entry.id || entry.id !== editingEntryId)  // Changed to include entries without IDs
  );
  
  const editingEntry = validEntries.find(entry => 
    entry && 
    typeof entry === 'object' && 
    entry.id === editingEntryId
  );

  const sortedRegularEntries = sortEntriesByDate(regularEntries);

  return editingEntry 
    ? [editingEntry, ...sortedRegularEntries]
    : sortedRegularEntries;
};

const sortEntriesByDate = (entries: ProgressEntryUI[]): ProgressEntryUI[] => {
  return [...entries].sort((a, b) => {
    try {
      const dateA = convertDateForComparison(a.date, a.time);
      const dateB = convertDateForComparison(b.date, b.time);
      return dateB.getTime() - dateA.getTime();
    } catch (error) {
      console.error('Error comparing dates:', error);
      return 0;
    }
  });
};