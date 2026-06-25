/**
 * File: TabNavigation.tsx
 * Path: src/features/patient-records/components/navigation
 */

import React from 'react';
import { Tabs, Tab, Box, styled } from '@mui/material';
import { 
  Info as InfoIcon, 
  FavoriteOutlined as HeartIcon, 
  MonitorHeart as ActivityIcon, 
  Image as ImageIcon, 
  MedicalServices as StethoscopeIcon,
  People as UsersIcon,
  MoreHoriz as MoreIcon
} from '@mui/icons-material';
import { TabNavigationProps, TabItem } from '../../types/tabNavigationTypes';
import { useNavigate } from 'react-router-dom';

// Map of icon names to actual Material Design icon components
const iconMap: Record<string, React.ReactNode> = {
  "Info": <InfoIcon />,
  "HeartPulse": <HeartIcon />,
  "Activity": <ActivityIcon />,
  "Image": <ImageIcon />,
  "Stethoscope": <StethoscopeIcon />
};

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

export const TabNavigation: React.FC<TabNavigationProps> = ({
  tabs,
  activeTab,
  onChange,
  className
}) => {
  const navigate = useNavigate();
  
  // Convert tab configs to tab items with icon components
  const tabItems: TabItem[] = tabs.map(tab => {
    return {
      ...tab,
      iconComponent: iconMap[tab.icon] || null
    };
  });
  
  // Get the current tab index for Material UI Tabs
  const currentTabIndex = [...tabItems, { id: 'manage' }, { id: 'more' }].findIndex(tab => tab.id === activeTab);
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    const allTabIds = [...tabItems.map(tab => tab.id), 'manage', 'more'];
    const selectedTabId = allTabIds[newValue];
    
    if (selectedTabId === 'manage') {
      navigate('/patients/manage');
    } else {
      onChange(selectedTabId);
    }
  };
  
  return (
    <Box sx={{ mb: 3 }}>
      <StyledTabs
        value={currentTabIndex >= 0 ? currentTabIndex : 0}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{ minHeight: 48 }}
      >
        {tabItems.map((tab) => (
          <StyledTab
            key={tab.id}
            id={`tab-${tab.id}`}
            icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}>{tab.iconComponent}</Box>}
            iconPosition="start"
            label={tab.label}
            disabled={tab.disabled}
          />
        ))}
        
        {/* "Manage Patients" tab */}
        <StyledTab
          icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}><UsersIcon /></Box>}
          iconPosition="start"
          label="Manage"
        />
        
        {/* "More" tab */}
        <StyledTab
          icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}><MoreIcon /></Box>}
          iconPosition="start"
          label="More"
        />
      </StyledTabs>
    </Box>
  );
};

/**
 * Tab Content component - shows content only when tab is active
 */
export const TabContent: React.FC<{
  activeTab: string;
  tabId: string;
  children: React.ReactNode;
  className?: string;
}> = ({ activeTab, tabId, children, className }) => {
  const isActive = activeTab === tabId;
  
  return (
    <Box 
      role="tabpanel"
      aria-hidden={!isActive}
      sx={{
        display: isActive ? 'block' : 'none'
      }}
      className={className}
    >
      {isActive && children}
    </Box>
  );
};

export default TabNavigation;