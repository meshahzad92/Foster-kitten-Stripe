/**
 * File: DiagnosisCategoryFilter.tsx
 * Path: src/features/patient-records/components/sections/filters
 */

import React, { useState } from 'react';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Filter, X } from "lucide-react";
import { DiagnosisCategory } from '@/domain/diagnosis';
import { getCategoryColor } from '@/features/patient-records/utils/diagnosisUtils';

interface DiagnosisCategoryFilterProps {
  selectedCategories: DiagnosisCategory[];
  onChange: (categories: DiagnosisCategory[]) => void;
}

const DiagnosisCategoryFilter: React.FC<DiagnosisCategoryFilterProps> = ({
  selectedCategories,
  onChange
}) => {
  const [open, setOpen] = useState(false);

  const handleToggleCategory = (category: DiagnosisCategory) => {
    if (selectedCategories.includes(category)) {
      onChange(selectedCategories.filter(c => c !== category));
    } else {
      onChange([...selectedCategories, category]);
    }
  };

  const handleClearAll = () => {
    onChange([]);
    setOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className={`border-gray-300 flex items-center ${selectedCategories.length > 0 ? 'bg-purple-50' : ''}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Categories
            {selectedCategories.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-800">
                {selectedCategories.length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search categories..." />
            <CommandList>
              <CommandEmpty>No categories found.</CommandEmpty>
              <CommandGroup>
                {Object.values(DiagnosisCategory).map(category => (
                  <CommandItem
                    key={category}
                    value={category}
                    onSelect={() => handleToggleCategory(category as DiagnosisCategory)}
                    className="flex items-center justify-between"
                  >
                    <span className="capitalize">{category}</span>
                    {selectedCategories.includes(category) && (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
              <div className="p-2 border-t">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleClearAll}
                  className="w-full text-gray-500 hover:text-gray-900"
                >
                  Clear all filters
                </Button>
              </div>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {selectedCategories.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedCategories.map(category => (
            <Badge
              key={category}
              variant="outline"
              className={`bg-${getCategoryColor(category)}-100 text-${getCategoryColor(category)}-800 border-${getCategoryColor(category)}-200 capitalize flex items-center gap-1 px-2 py-1`}
            >
              {category}
              <button
                onClick={() => handleToggleCategory(category)}
                className="ml-1 rounded-full hover:bg-gray-200/50 flex items-center justify-center h-4 w-4"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default DiagnosisCategoryFilter;