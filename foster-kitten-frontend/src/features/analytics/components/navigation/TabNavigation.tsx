/**
 * File: TabNavigation.tsx
 * Path: src/features/analytics/components/navigation
 */

import React from 'react';
import { Tabs, Tab, Box, styled } from '@mui/material';
import { Scale, Biotech, Thermostat } from '@mui/icons-material';
import type { TabType } from '@/features/analytics/types/components';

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
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ 
  activeTab, 
  onTabChange
}) => {
  const handleChange = (event: React.SyntheticEvent, newValue: TabType) => {
    onTabChange(newValue);
  };
  
  return (
    <Box sx={{ mb: 3, width: '100%' }}>
      <StyledTabs
        value={activeTab}
        onChange={handleChange}
        variant="fullWidth"
        sx={{ minHeight: 48 }}
      >
        <StyledTab 
          id="tab-weight"
          value="weight" 
          label="Weight" 
          icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}><Scale /></Box>}
          iconPosition="start"
        />
        <StyledTab 
          id="tab-stool"
          value="stool" 
          label="Stool" 
          icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}><Biotech /></Box>}
          iconPosition="start"
        />
        <StyledTab 
          id="tab-uri"
          value="uri" 
          label="URI" 
          icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}><Thermostat /></Box>}
          iconPosition="start"
        />
      </StyledTabs>
    </Box>
  );
};

export default TabNavigation;