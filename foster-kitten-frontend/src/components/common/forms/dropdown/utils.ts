/**
 * File: utils.ts
 * Path: src/components/common/forms/dropdown
 */

//src/components/common/forms/dropdown/utils.ts
import type { DropdownOption, FilteredOptionsProps } from './types';

export const filterOptions = ({ options, searchTerm }: FilteredOptionsProps): DropdownOption[] => {
  const normalizedSearch = searchTerm.toLowerCase().trim();
  
  return options.filter(option => 
    option.label.toLowerCase().includes(normalizedSearch) ||
    option.description?.toLowerCase().includes(normalizedSearch)
  );
};

export const findSelectedOption = (
  options: DropdownOption[], 
  value: string
): DropdownOption | undefined => {
  return options.find(option => option.value === value);
};

export const handleKeyboardNavigation = (
  e: KeyboardEvent,
  options: DropdownOption[],
  currentIndex: number,
  onSelect: (option: DropdownOption) => void,
  onClose: () => void
): number => {
  let newIndex = currentIndex;

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      newIndex = Math.min(currentIndex + 1, options.length - 1);
      break;
    
    case 'ArrowUp':
      e.preventDefault();
      newIndex = Math.max(currentIndex - 1, 0);
      break;
    
    case 'Enter':
      e.preventDefault();
      if (currentIndex >= 0 && currentIndex < options.length) {
        onSelect(options[currentIndex]);
      }
      break;
    
    case 'Escape':
      e.preventDefault();
      onClose();
      break;

    case 'Tab':
      onClose();
      break;
  }

  return newIndex;
};

export const cleanupSearchTerm = (term: string): string => {
  return term.toLowerCase().trim();
};

export const generateOptionId = (label: string, index: number): string => {
  return `option-${label.toLowerCase().replace(/\s+/g, '-')}-${index}`;
};