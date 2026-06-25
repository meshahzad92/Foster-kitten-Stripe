/**
 * File: AuthTabs.tsx
 * Path: src/features/auth/components
 */

// src/features/auth/components/AuthTabs.tsx
import React, { useState, useCallback } from 'react';
import type { AuthMode, AuthTabsProps } from '../types';
import Login from './Login';
import SignUp from './SignUp';

/**
 * AuthTabs component used by AuthPage
 * Manages the tab selection between Login and SignUp views
 */
const AuthTabs: React.FC<AuthTabsProps> = ({ 
  defaultTab = 'login', 
  onAuthSuccess, 
  onTabChange 
}) => {
  const [currentTab, setCurrentTab] = useState<AuthMode>(defaultTab);

  // Use useCallback to ensure the function identity doesn't change on every render
  const handleSetCurrentTab = useCallback((tab: AuthMode) => {
    setCurrentTab(tab);
    // Call the parent's onTabChange handler if provided
    if (onTabChange) {
      onTabChange(tab);
    }
  }, [onTabChange]);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex mb-4">
        <button
          onClick={() => handleSetCurrentTab('login')}
          className={`flex-1 py-2 text-center ${
            currentTab === 'login'
              ? 'border-b-2 border-pink-500 text-pink-600'
              : 'text-gray-500'
          }`}
        >
          Login
        </button>
        {/* {/*  */}
        {/* Sign up button disabled - to restore sign-up functionality:
        1. Uncomment this button code
        2. Uncomment the SignUp component in the tabs content below */}
        <button
          onClick={() => handleSetCurrentTab('signup')}
          className={`flex-1 py-2 text-center ${
            currentTab === 'signup'
              ? 'border-b-2 border-pink-500 text-pink-600'
              : 'text-gray-500'
          }`}
        >
          Sign Up
        </button>
      </div>
      <div className="mt-4">
        {/* Only show Login component, signup disabled */}
        {/* <Login 
          onSwitchToSignup={() => {}} // Disabled
          setCurrentTab={handleSetCurrentTab} 
          onLoginSuccess={onAuthSuccess}
        /> */}
         {/* Signup component disabled - to restore: */}
        {currentTab === 'login' ? (
          <Login 
            onSwitchToSignup={() => handleSetCurrentTab('signup')} 
            setCurrentTab={handleSetCurrentTab} 
            onLoginSuccess={onAuthSuccess}
          />
        ) : (
          <SignUp 
            onSwitchToLogin={() => handleSetCurrentTab('login')} 
            setCurrentTab={handleSetCurrentTab}
            onSignupSuccess={onAuthSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default AuthTabs;