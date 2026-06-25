/**
 * File: BaseHeader.tsx
 * Path: src/components/common/layout
 */

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Menu as MuiMenu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton
} from '@mui/material';
import {
  Home,
  Favorite,
  FolderOpen,
  Person,
  Menu,
  Settings,
  Logout,
  Email,
  BarChart
} from '@mui/icons-material';
import { useLogout } from '@/hooks/useLogout';
import type { PageType } from '@/types/pages';
import { getHeaderClasses } from '@/lib/theme';

export interface BaseHeaderProps {
  currentPage: PageType;
  onNavigation: (page: PageType) => void;
  onLogout: () => Promise<void>;
}

const BaseHeader: React.FC<BaseHeaderProps> = ({ currentPage, onNavigation, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = useLogout();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const navItems = [
    {
      id: 'home',
      icon: <Home />,
      label: 'Home',
      path: '/home'
    },
    {
      id: 'progress',
      icon: <Favorite />,
      label: 'Logs',
      path: '/progress'
    },
    {
      id: 'analytics',
      icon: <BarChart />,
      label: 'Analytics',
      path: '/analytics'
    },
    {
      id: 'patients',
      icon: <FolderOpen />,
      label: 'Records',
      path: '/patients/records'
    },
  ];

  const menuItems = [
    {
      id: 'profile',
      icon: <Person />,
      label: 'Profile',
      onClick: () => {
        navigate('/profile');
        setAnchorEl(null);
      }
    },
    {
      id: 'account',
      icon: <Settings />,
      label: 'Account Settings',
      onClick: () => {
        navigate('/account');
        setAnchorEl(null);
      }
    },
    {
      id: 'connect',
      icon: <Email />,
      label: 'Contact Us',
      onClick: () => {
        window.location.href = 'mailto:hello@fosterkitten.app';
        setAnchorEl(null);
      }
    },
    {
      id: 'logout',
      icon: <Logout />,
      label: 'Logout',
      onClick: async () => {
        await handleLogout();
        setAnchorEl(null);
      }
    }
  ];

  const isCurrentPage = (itemId: string) => {
    // Check for patient-related paths
    if (itemId === 'patients' && location.pathname.startsWith('/patients')) return true;
    
    // Check for analytics-related paths
    if (itemId === 'analytics' && location.pathname.startsWith('/analytics')) return true;
    
    // Check for progress-related paths
    if (itemId === 'progress' && location.pathname.startsWith('/progress')) return true;
    
    // Check for home path or if the current page state matches
    if (itemId === 'home' && (location.pathname === '/home' || location.pathname === '/')) return true;
    
    // Otherwise do an exact path match
    return location.pathname === navItems.find(item => item.id === itemId)?.path;
  };

  // Get current nav value based on location
  const getCurrentNavValue = () => {
    const currentItem = navItems.find(item => isCurrentPage(item.id));
    return currentItem ? currentItem.id : 'home';
  };

  return (
    <Paper 
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        paddingBottom: 'env(safe-area-inset-bottom, 0)',
        borderRadius: 0,
        background: 'linear-gradient(to top, #faf5ff, #ffffff)',
        borderTop: '1px solid rgba(147, 51, 234, 0.1)'
      }}
      component="header"
      role="banner"
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <BottomNavigation
          value={getCurrentNavValue()}
          onChange={(event, newValue) => {
            const item = navItems.find(nav => nav.id === newValue);
            if (item) {
              navigate(item.path);
            }
          }}
          showLabels
          sx={{
            flex: 1,
            backgroundColor: 'transparent',
            '& .MuiBottomNavigationAction-root': {
              color: '#a855f7',
              '&.Mui-selected': {
                color: '#7c3aed'
              },
              '& .MuiBottomNavigationAction-label': {
                fontSize: '0.75rem',
                fontWeight: 500,
                '&.Mui-selected': {
                  fontSize: '0.75rem'
                }
              }
            }
          }}
        >
          {navItems.map((item) => (
            <BottomNavigationAction
              key={item.id}
              label={item.label}
              value={item.id}
              icon={item.icon}
              data-page={item.id}
              sx={{
                minWidth: 'auto',
                padding: '6px 12px',
                '&:hover': {
                  backgroundColor: 'rgba(147, 51, 234, 0.04)'
                }
              }}
            />
          ))}
        </BottomNavigation>
        
        <IconButton
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{
            color: anchorEl ? '#7c3aed' : '#a855f7',
            mx: 1,
            '&:hover': {
              backgroundColor: 'rgba(147, 51, 234, 0.04)'
            }
          }}
        >
          <Menu />
        </IconButton>
      </Box>

      <MuiMenu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        PaperProps={{
          elevation: 8,
          sx: {
            mt: -1,
            minWidth: 200,
            borderRadius: 2,
            border: '1px solid rgba(147, 51, 234, 0.1)',
            '& .MuiMenuItem-root': {
              color: '#7c3aed',
              '&:hover': {
                backgroundColor: 'rgba(147, 51, 234, 0.04)'
              }
            }
          }
        }}
      >
        {menuItems.map((item) => (
          <MenuItem key={item.id} onClick={item.onClick}>
            <ListItemIcon sx={{ color: '#9333ea' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
        ))}
      </MuiMenu>
    </Paper>
  );
};

export default BaseHeader;