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
import TopHeader from '@/components/common/layout/TopHeader';
import TutorialContent from '@/components/common/tutorial/TutorialContent';
import ContentContainer from '@/components/common/layout/ContentContainer';
import { useTutorial } from '@/tutorials';
import type { PageType } from '@/types/pages';
import QuoteBox from './components/QuoteBox';
import { useQuotes } from './context/QuotesContext';

// Import logo components
import DayLogo from '@/components/logos/DayLogo';
import NightLogo from '@/components/logos/NightLogo';
import TourStartButton from '@/features/tour/components/TourStartButton';
import { usePatientSelectorData } from '@/features/patient-records/hooks/usePatientSelectorData';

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
  
  // Check if user has kittens
  const { patients, isLoading: isPatientsLoading } = usePatientSelectorData();
  const hasKittens = patients && patients.length > 0;

  // Initialize tutorial system for home page
  const {
    topics: tutorialTopics,
    activeTutorial,
    isLoading: isTutorialLoading,
    error: tutorialError,
    selectTutorial: handleTutorialSelect,
    clearTutorial
  } = useTutorial({
    feature: 'home'
  });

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

  const handleNavigation = (page: string) => {
    switch (page) {
      case 'home':
        navigate('/home');
        break;
      case 'progress':
        navigate('/progress');
        break;
      case 'patients':
        navigate('/patients/records');
        break;
      case 'analytics':
        navigate('/analytics');
        break;
      default:
        navigate('/home');
    }
  };

  const headerProps = {
    currentPage,
    onNavigation: handleNavigation,
    onLogout: handleLogout
  };

  return (
    <PageLayout headerProps={headerProps}>
      <div className="transition-opacity duration-300 ease-in-out">
        <TopHeader
          selectedPatient={undefined}
          patients={[]}
          onPatientChange={() => {}}
          showDecoration={true}
          tutorialTopics={tutorialTopics}
          onSelectTutorial={handleTutorialSelect}
          hidePatientSelector={true}
        />
      </div>

      <div className="p-3 md:p-6 lg:p-8 mt-header">
        {/* Display active tutorial if one is selected */}
        {activeTutorial && (
          <TutorialContent
            tutorial={activeTutorial}
            onClose={clearTutorial}
          />
        )}

        {/* Show tutorial loading state if needed */}
        {isTutorialLoading && (
          <div className="mb-4 p-4 bg-gray-50 rounded-md">
            <p className="text-gray-500">Loading tutorial...</p>
          </div>
        )}

        {/* Show tutorial error if needed */}
        {tutorialError && (
          <div className="mb-4 p-4 bg-red-50 rounded-md">
            <p className="text-red-500">Error loading tutorial: {tutorialError.message}</p>
          </div>
        )}

        <ContentContainer transparent={true}>
          {/* Simple container that centers the content */}
          <div
            className="relative w-full flex flex-col items-center justify-center"
            style={{
              height: 'calc(100vh - 250px)', /* Adjusted height to account for tutorial and containers */
              borderRadius: '0.5rem'
            }}
          >
            {/* Logo container */}
            <div className="w-full max-w-xl px-4 md:px-8">
              <div style={{ height: '300px' }}>
                <QuoteBox Logo={CurrentLogo} quotes={quotes} />
              </div>
              
              {/* Tour start button - only show if user has no kittens and data is loaded */}
              {!isPatientsLoading && !hasKittens && (
                <div className="mt-8">
                  <TourStartButton />
                </div>
              )}
            </div>
          </div>
        </ContentContainer>
      </div>
    </PageLayout>
  );
};

export default HomePage;