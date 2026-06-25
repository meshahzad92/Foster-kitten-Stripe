/**
 * File: TabNavigation.tsx
 * Path: src/features/progress/components/common
 */

import React from 'react';
import {
  Box,
  Tabs,
  Tab,
  Button,
  styled
} from '@mui/material';
import {
  Scale,
  Biotech,
  Thermostat,
  Add
} from '@mui/icons-material';
import WeightUnitToggle from '../weight/WeightUnitToggle';
import type { ProgressTabType } from '@/types/core/progress';

const StyledTabs = styled(Tabs)(({ theme }) => ({
  '& .MuiTabs-indicator': {
    backgroundColor: '#7c3aed',
    height: 3,
    borderRadius: '3px 3px 0 0',
  },
}));

const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '0.875rem',
  minHeight: 48,
  color: '#6b7280',
  '&.Mui-selected': {
    color: '#7c3aed',
    fontWeight: 600,
  },
  '&:hover': {
    color: '#6d28d9',
    backgroundColor: '#7c3aed08', // 8% opacity
  },
  '& .MuiTab-iconWrapper': {
    marginRight: 8,
    marginBottom: 0
  }
}));

interface TabNavigationProps {
  activeTab: ProgressTabType;
  onTabChange: (tab: ProgressTabType) => void;
  onAddEntry?: () => void;
  isLoading?: boolean;
  selectedPatient?: string;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ 
  activeTab, 
  onTabChange,
  onAddEntry,
  isLoading = false,
  selectedPatient
}) => {
  // Tab configuration with Material icons
  const tabs = [
    { id: 'growth', label: 'Weight', icon: <Scale /> },
    { id: 'stool', label: 'Stool', icon: <Biotech /> },
    { id: 'uri', label: 'URI', icon: <Thermostat /> }
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    onTabChange(newValue as ProgressTabType);
  };
  
  return (
    <Box sx={{ width: '100%' }}>
      {/* Standard Material UI Tabs */}
      <Box sx={{ mb: 2 }}>
        <StyledTabs
          value={activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{ minHeight: 48 }}
        >
          {tabs.map((tab) => (
            <StyledTab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</Box>}
              iconPosition="start"
              id={`tab-${tab.id}`}
            />
          ))}
        </StyledTabs>
      </Box>
      
      {/* Second row for toggle and add button */}
      {activeTab === 'growth' && (
        <Box display="flex" gap={1}>
          <WeightUnitToggle />
          {selectedPatient && selectedPatient !== 'loading' && (
            <Button
              variant="contained"
              onClick={onAddEntry}
              disabled={isLoading}
              startIcon={<Add />}
              sx={{
                flex: 1,
                py: 1.5,
                px: 3,
                backgroundColor: '#7c3aed',
                color: 'white',
                borderRadius: 3,
                fontWeight: 600,
                fontSize: '0.875rem',
                textTransform: 'none',
                height: 48,
                '&:hover': {
                  backgroundColor: '#6d28d9'
                },
                '&:disabled': {
                  opacity: 0.6
                }
              }}
              aria-label="Add new weight entry"
            >
              Add Weight Entry
            </Button>
          )}
        </Box>
      )}
      
      {/* Add Entry button for other tabs */}
      {activeTab !== 'growth' && selectedPatient && selectedPatient !== 'loading' && (
        <Button
          variant="contained"
          onClick={onAddEntry}
          disabled={isLoading}
          startIcon={<Add />}
          fullWidth
          sx={{
            py: 1.5,
            px: 3,
            backgroundColor: '#7c3aed',
            color: 'white',
            borderRadius: 3,
            fontWeight: 600,
            fontSize: '0.875rem',
            textTransform: 'none',
            height: 48,
            '&:hover': {
              backgroundColor: '#6d28d9'
            },
            '&:disabled': {
              opacity: 0.6
            }
          }}
          aria-label={`Add new ${activeTab} entry`}
        >
          Add {activeTab === 'stool' ? 'Stool' : 'URI'} Entry
        </Button>
      )}
    </Box>
  );
};

export default TabNavigation;