/**
 * File: AppContent_DEPRECATED.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/AppContent.tsx

import React, { useState } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { User as FirebaseUser } from 'firebase/auth';

// Page imports
import Login from '@/features/auth/components/Login';
import SignUp from '@/features/auth/components/SignUp';
import HomePage from '@/features/home/HomePage';
import PatientRecordsPage from "@/features/patient-records/PatientRecordsPage";
import ProgressPage from '@/features/progress/ProgressPage';
import AnalyticsPage from '@/features/analytics/pages/AnalyticsPage';
import CaregiverPage from '@/features/caregiver/CaregiverPage';
import AccountManagementPage from '@/features/account/AccountManagementPage';

import type { 
  PageType, 
  BasePageProps,
  AuthenticatedPageProps,
} from '@/types/pages';
import { BaseUser } from '@/types/auth/index';
import { AuthMode } from '@/features/auth/types';

const AppContent: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  if (loading) {
    // Removed loading visual - just return null while loading
    return null;
  }

  if (!currentUser) {
    return authMode === 'login' 
      ? <Login 
          onSwitchToSignup={() => setAuthMode('signup')} 
          setCurrentTab={setAuthMode}
        />
      : <SignUp 
          onSwitchToLogin={() => setAuthMode('login')}
          setCurrentTab={setAuthMode}
        />;
  }

  const userWithRole: BaseUser = {
    ...currentUser,
    role: currentUser.role || 'user',
    delete: currentUser.delete.bind(currentUser),
    getIdToken: currentUser.getIdToken.bind(currentUser),
    getIdTokenResult: currentUser.getIdTokenResult.bind(currentUser),
    reload: currentUser.reload.bind(currentUser),
    toJSON: function() {
      const baseJson = currentUser.toJSON();
      const result = {
        ...baseJson,
        role: this.role || 'user'
      };
      return result;
    }
  } as BaseUser;

  const handleLogout = async () => {
    try {
      // Implement logout functionality
      
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const baseProps: BasePageProps = {
    currentPage,
    setCurrentPage
  };

  const authenticatedProps: AuthenticatedPageProps = {
    ...baseProps,
    currentUser: userWithRole,
    onLogout: handleLogout
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage {...authenticatedProps} />;
      case 'patientRecords':
        return <PatientRecordsPage {...authenticatedProps} />;
      case 'progress':
        return <ProgressPage {...authenticatedProps} />;
      case 'analytics':
        return <AnalyticsPage {...authenticatedProps} />;
      case 'caregiverProfile':
        return <CaregiverPage {...authenticatedProps} />;
      case 'accountManagement':
        return <AccountManagementPage {...authenticatedProps} />;
      default:
        return <HomePage {...authenticatedProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderPage()}
    </div>
  );
};

export default AppContent;

{/*  1. AppContent is defined in /src/components/common/layout/AppContent.tsx
  2. It's imported and exported in the common components barrel file
  (/src/components/common/index.ts)
  3. However, it's not imported or used anywhere else in the codebase
  4. FK is using a Router-based approach with the AppRoutes
  component inside App.tsx

  The AppContent component looks like it might have been an earlier version
   of your app's content handling before you implemented the React Router
  setup in App.tsx. */}