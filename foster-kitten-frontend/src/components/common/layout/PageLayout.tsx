/**
 * File: PageLayout.tsx
 * Path: src/components/common/layout
 */

// src/components/common/layout/PageLayout.tsx
import React, { ReactNode } from 'react';
import SafeArea from './SafeArea';
import BaseHeader from '@/components/common/layout/BaseHeader';
import TopHeader from '@/components/common/layout/TopHeader';
import type { PageType } from '@/types/pages';

// Definition for base header props that matches BaseHeader.tsx
interface PageLayoutHeaderProps {
  currentPage: PageType;
  onNavigation: (page: PageType) => void; // Matches BaseHeader's signature exactly
  onLogout: () => Promise<void>;
}

interface PageLayoutProps {
  children: ReactNode;
  headerProps?: PageLayoutHeaderProps;
  topHeaderProps?: any; // Using any temporarily for TopHeader props 
  showTopHeader?: boolean;
  className?: string;
  hideBaseHeader?: boolean;
}

/**
 * Main layout component that provides consistent structure for all pages.
 * Handles headers, footers, and maintains proper spacing for the content area.
 */
const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  headerProps,
  topHeaderProps,
  showTopHeader = false,
  hideBaseHeader = false,
  className = ''
}) => {
  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      {/* Optional top header */}
      {showTopHeader && topHeaderProps && (
        <SafeArea position="top">
          <TopHeader {...topHeaderProps} />
        </SafeArea>
      )}
      
      {/* Main content area - takes all available space */}
      <main className="flex-grow flex flex-col relative overflow-hidden">
        {children}
      </main>
      
      {/* Base header (positioned at bottom) */}
      {!hideBaseHeader && headerProps && (
        <SafeArea position="bottom">
          <BaseHeader 
            currentPage={headerProps.currentPage}
            onNavigation={headerProps.onNavigation}
            onLogout={headerProps.onLogout}
          />
        </SafeArea>
      )}
    </div>
  );
};

export default PageLayout;