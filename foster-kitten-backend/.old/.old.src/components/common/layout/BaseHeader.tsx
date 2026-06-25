/**
 * File: BaseHeader.tsx
 * Path: src/components/common/layout
 */

//src/components/common/layout/BaseHeader.tsx

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, BookHeart, Eye, CassetteTape, Archive, User, Menu, Settings, LogOut, Mail, BarChart } from 'lucide-react';
import { useLogout } from '@/hooks/useLogout';
import type { PageType } from '@/types/pages';

export interface BaseHeaderProps {
  currentPage: PageType;
  onNavigation: (page: PageType) => void;
  onLogout: () => Promise<void>;
}

const BaseHeader: React.FC<BaseHeaderProps> = ({ currentPage, onNavigation, onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = useLogout();

  const navItems = [
    {
      id: 'home',
      icon: Home,
      label: 'Home',
      path: '/home'
    },
    {
      id: 'progress',
      icon: BookHeart,
      label: 'Logs',
      path: '/progress'
    },
    {
      id: 'analytics',
      icon: BarChart,
      label: 'Analytics',
      path: '/analytics'
    },
    {
      id: 'patients',
      icon: Archive,
      label: 'Records',
      path: '/patients/records'
    },
  ];

  const menuItems = [
    {
      id: 'profile',
      icon: User,
      label: 'Profile',
      onClick: () => {
        navigate('/profile');
        setShowMenu(false);
      }
    },
    {
      id: 'account',
      icon: Settings,
      label: 'Account Settings',
      onClick: () => {
        navigate('/account');
        setShowMenu(false);
      }
    },
    {
      id: 'connect',
      icon: Mail,
      label: 'Contact Us',
      onClick: () => {
        window.location.href = 'mailto:hello@fosterkitten.app';
        setShowMenu(false);
      }
    },
    {
      id: 'logout',
      icon: LogOut,
      label: 'Logout',
      onClick: async () => {
        await handleLogout();
        setShowMenu(false);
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

  return (
    <header 
      className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 px-4 py-2 h-18"
      style={{ 
        paddingBottom: 'env(safe-area-inset-bottom, 0.5rem)'
      }}
      role="banner"
    >
      <nav className="max-w-7xl mx-auto">
        <ul className="flex justify-between items-center">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors
                  ${isCurrentPage(item.id)
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                type="button"
                title={item.label}
              >
                <item.icon className="h-6 w-6" />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            </li>
          ))}
          <li className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors
                ${showMenu 
                  ? 'text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              type="button"
              title="Menu"
            >
              <Menu className="h-6 w-6" />
              <span className="text-xs mt-1">Menu</span>
            </button>

            {showMenu && (
              <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={item.onClick}
                    className="flex items-center w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                    type="button"
                  >
                    <item.icon className="h-5 w-5 mr-2" />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default BaseHeader;