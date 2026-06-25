/**
 * File: HomePage.tsx
 * Path: src/features/home
 */

// src/features/home/HomePage.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../auth/context/AuthContext";
import { useLogout } from '@/hooks/useLogout';
import PageLayout from '@/components/common/layout/PageLayout';
import type { PageType } from '@/types/pages';
import QuoteBox from './components/QuoteBox';
import { useQuotes } from './context/QuotesContext';

// Import logo components
import DayLogo from '@/components/logos/DayLogo';
import NightLogo from '@/components/logos/NightLogo';

interface HomePageProps {
  currentPage: PageType;
  setCurrentPage: React.Dispatch<React.SetStateAction<PageType>>;
}

const HomePage: React.FC<HomePageProps> = ({ currentPage, setCurrentPage }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const handleLogout = useLogout();
  const { quotes } = useQuotes();
  const [CurrentLogo, setCurrentLogo] = useState<React.ComponentType<React.SVGProps<SVGSVGElement>>>(() => DayLogo);
  const [isNightMode, setIsNightMode] = useState<boolean>(false);
 
  const updateLogoBasedOnTime = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const isDaytime = currentHour >= 6 && currentHour < 18; // 6 AM to 6 PM
    setCurrentLogo(() => (isDaytime ? DayLogo : NightLogo));
    setIsNightMode(!isDaytime);

    // Calculate time until next switch
    const nextSwitchHour = isDaytime ? 18 : 6;
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(nextSwitchHour, 0, 0, 0);

    const nextSwitch = new Date(now);
    nextSwitch.setHours(nextSwitchHour, 0, 0, 0);

    if (nextSwitch < now) {
      nextSwitch.setTime(tomorrow.getTime());
    }

    return nextSwitch.getTime() - now.getTime();
  };

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
      return;
    }

    const timeUntilNextSwitch = updateLogoBasedOnTime();

    const timeout = setTimeout(() => {
      updateLogoBasedOnTime();
      const twelveHours = 12 * 60 * 60 * 1000;
      const interval = setInterval(updateLogoBasedOnTime, twelveHours);
      return () => clearInterval(interval);
    }, timeUntilNextSwitch);

    return () => clearTimeout(timeout);
  }, [currentUser, navigate]);

  const headerProps = {
    currentPage,
    onNavigation: setCurrentPage,
    onLogout: handleLogout
  };

  return (
    <PageLayout headerProps={headerProps}>
      {/* Simple container that centers the content */}
      <div 
        className="relative w-full flex items-center justify-center" 
        style={{ 
          height: 'calc(100vh - 60px)',
          backgroundColor: isNightMode ? '#f0f4ff' : '#f8fbff' 
        }}
      >
        {/* Logo container */}
        <div className="w-full max-w-xl px-4 md:px-8">
          <div style={{ height: '300px' }}>
            <QuoteBox Logo={CurrentLogo} quotes={quotes} />
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default HomePage;