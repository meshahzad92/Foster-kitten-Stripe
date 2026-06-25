/**
 * File: DiagnosisCategoryFilter.tsx
 * Path: src/features/patient-records/components/sections/filters
 */

import React, { useState } from 'react';
import { 
  Button,
  Chip,
  Menu,
  MenuItem,
  TextField,
  Box,
  Divider,
  InputAdornment
} from "@mui/material";
import { Search } from "@mui/icons-material";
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
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const open = Boolean(anchorEl);

  const handleToggleCategory = (category: DiagnosisCategory) => {
    if (selectedCategories.includes(category)) {
      onChange(selectedCategories.filter(c => c !== category));
    } else {
      onChange([...selectedCategories, category]);
    }
  };

  const handleClearAll = () => {
    onChange([]);
    setAnchorEl(null);
    setSearchTerm('');
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSearchTerm('');
  };

  const handleButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const filteredCategories = Object.values(DiagnosisCategory).filter(category =>
    category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button 
        variant="outlined" 
        size="small"
        onClick={handleButtonClick}
        sx={{
          borderColor: '#d1d5db',
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          bgcolor: selectedCategories.length > 0 ? '#f3e8ff' : 'transparent',
          '&:hover': {
            borderColor: '#9ca3af',
            bgcolor: selectedCategories.length > 0 ? '#e9d5ff' : '#f9fafb'
          }
        }}
      >
        <Filter className="w-4 h-4 mr-2" />
        Categories
        {selectedCategories.length > 0 && (
          <Chip 
            label={selectedCategories.length}
            size="small"
            sx={{
              ml: 1,
              bgcolor: '#f3e8ff',
              color: '#7c3aed',
              height: 20,
              fontSize: '0.75rem'
            }}
          />
        )}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 256,
            maxHeight: 400
          }
        }}
      >
        <Box sx={{ p: 2, pb: 1 }}>
          <TextField
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ fontSize: 16 }} />
                </InputAdornment>
              )
            }}
          />
        </Box>
        <Divider />
        {filteredCategories.length === 0 ? (
          <MenuItem disabled>
            No categories found.
          </MenuItem>
        ) : (
          filteredCategories.map(category => (
            <MenuItem
              key={category}
              onClick={() => handleToggleCategory(category as DiagnosisCategory)}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ textTransform: 'capitalize' }}>{category}</span>
              {selectedCategories.includes(category) && (
                <CheckCircle className="w-4 h-4 text-green-600" />
              )}
            </MenuItem>
          ))
        )}
        <Divider />
        <Box sx={{ p: 2, pt: 1 }}>
          <Button 
            variant="text" 
            size="small" 
            onClick={handleClearAll}
            fullWidth
            sx={{
              color: '#6b7280',
              '&:hover': {
                color: '#111827',
                bgcolor: 'transparent'
              }
            }}
          >
            Clear all filters
          </Button>
        </Box>
      </Menu>
      
      {selectedCategories.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedCategories.map(category => (
            <Chip
              key={category}
              label={category}
              variant="outlined"
              onDelete={() => handleToggleCategory(category)}
              deleteIcon={<X className="h-3 w-3" />}
              sx={{
                textTransform: 'capitalize',
                bgcolor: `var(--color-${getCategoryColor(category)}-100, #f3f4f6)`,
                color: `var(--color-${getCategoryColor(category)}-800, #374151)`,
                borderColor: `var(--color-${getCategoryColor(category)}-200, #d1d5db)`,
                '&:hover': {
                  bgcolor: `var(--color-${getCategoryColor(category)}-200, #e5e7eb)`
                },
                '& .MuiChip-deleteIcon': {
                  fontSize: '12px'
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DiagnosisCategoryFilter;