/**
 * File: App.tsx
 * Path: src
 */

// src/App.tsx
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import ScrollToTop from '@/components/common/ScrollToTop';
import { ROUTES } from '@/constants/routes';
import type { PageType, AuthenticatedPageProps } from '@/types/pages';
import type { ExtendedUser } from '@/features/auth/types';
import { AnimatePresence, motion } from 'framer-motion';
import { QuotesProvider } from '@/features/home/context/QuotesContext';
import { PatientProvider } from '@/features/patient/context/PatientContext';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { WeightUnitProvider } from './features/progress/context/WeightUnitContext';
import { MaterialThemeProvider } from '@/providers/MaterialThemeProvider';
import { TourProvider, TourOverlay } from '@/features/tour';

// Debugger components removed for production

// Import types for props
import { AnalyticsPageProps } from '@/features/analytics/types/components';

// Import quotes from home feature constants
import { THIMBLE_QUOTES } from '@/features/home/constants/QuotesContent';

// Lazy-load components
const LandingPage = lazy(() => import('@/features/landing/LandingPage'));
const AuthPage = lazy(() => import('@/features/auth/pages/AuthPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const TermsOfService = lazy(() => import('@/features/legal/TermsOfService'));
const PrivacyPolicy = lazy(() => import('@/features/legal/PrivacyPolicy'));
const OurStory = lazy(() => import('@/features/legal/OurStory'));
const HomePage = lazy(() => import('@/features/home/HomePage'));
const AnalyticsPage = lazy(() => import('@/features/analytics/pages/AnalyticsPage'));
const ProgressPage = lazy(() => import('@/features/progress/ProgressPage'));
const CaregiverPage = lazy(() => import('@/features/caregiver/CaregiverPage'));
const AccountManagementPage = lazy(() => import('@/features/account/AccountManagementPage'));
const SubscriptionPage = lazy(() => import('@/features/subscriptions/pages/SubscriptionPage'));
const SubscriptionSuccess = lazy(() => import('@/features/subscriptions/pages/SubscriptionSuccess'));
const SubscriptionPlanPage = lazy(() => import('@/features/subscriptions/pages/SubscriptionPlanPage'));

// Empty fallback component (no loading visual)
const EmptyFallback = () => null;

// For patient record router, we need special handling
const lazyPatientRecordRouter = lazy(() =>
  import('@/features/patient-records/routes').then(module => ({
    default: (props: any) => <module.PatientRecordRouter {...props} />
  }))
);

// Page transition component
const PageTransition: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-[80vh]" // Maintain minimum height to prevent layout shift
    >
      {children}
    </motion.div>
  );
};

// Map routes to PageType for navigation state
const routeToPageType: Record<string, PageType> = {
  [ROUTES.DASHBOARD]: 'home',
  [ROUTES.ANALYTICS]: 'analytics',
  [ROUTES.PROGRESS]: 'progress',
  [ROUTES.PATIENTS.FULL.NEW_RECORD]: 'newPatients',
  [ROUTES.PATIENTS.FULL.RECORDS]: 'patientRecords',
  [ROUTES.PROFILE]: 'caregiverProfile',
  [ROUTES.ACCOUNT]: 'accountManagement',
  [ROUTES.SUBSCRIPTION.MAIN]: 'subscription',
};

const AppRoutes: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const location = useLocation();

  // Update currentPage based on route changes
  useEffect(() => {
    // Extract the base path for matching
    const pathname = location.pathname;
    const basePath = pathname.split('/').slice(0, 3).join('/');

    const pageType = routeToPageType[basePath] || routeToPageType[pathname];
    if (pageType && pageType !== currentPage) {
      setCurrentPage(pageType);
    }
  }, [location.pathname, currentPage]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const authProps: AuthenticatedPageProps = {
    currentUser: currentUser as ExtendedUser,
    onLogout: handleLogout,
    currentPage,
    setCurrentPage,
  };

  return (
    <div className="app min-h-screen overflow-hidden">
      <ScrollToTop />
      <ErrorBoundary>
        <AnimatePresence mode="wait">
          <Suspense fallback={<EmptyFallback />}>
            <Routes location={location} key={location.pathname}>
              {/* Public routes */}
              <Route path={ROUTES.HOME} element={
                <PageTransition>
                  <LandingPage />
                </PageTransition>
              } />
              <Route path={ROUTES.AUTH} element={
                <PageTransition>
                  <AuthPage />
                </PageTransition>
              } />
              <Route path={ROUTES.FORGOT_PASSWORD} element={
                <PageTransition>
                  <ForgotPasswordPage />
                </PageTransition>
              } />

              <Route path={ROUTES.TERMS} element={
                <PageTransition>
                  <TermsOfService />
                </PageTransition>
              } />
              <Route path={ROUTES.PRIVACY} element={
                <PageTransition>
                  <PrivacyPolicy />
                </PageTransition>
              } />
              <Route path={ROUTES.OUR_STORY} element={
                <PageTransition>
                  <OurStory />
                </PageTransition>
              } />
              <Route path={ROUTES.SUBSCRIPTION.PLANS} element={
                <PageTransition>
                  <SubscriptionPlanPage />
               </PageTransition>
              } />
              {/* Protected routes - Need both authentication AND subscription */}
              <Route path={ROUTES.DASHBOARD} element={
                  <ProtectedRoute>
                    <PageTransition>
                      <HomePage {...authProps} />
                    </PageTransition>
                  </ProtectedRoute>
              } />

              <Route path={ROUTES.ANALYTICS} element={
                <ProtectedRoute>
                  <PageTransition>
                    <AnalyticsPage {...(authProps as unknown as AnalyticsPageProps)} />
                  </PageTransition>
                </ProtectedRoute>
              } />

              <Route path={ROUTES.PROGRESS} element={
                <ProtectedRoute>
                  <PageTransition>
                    <ProgressPage {...authProps} />
                  </PageTransition>
                </ProtectedRoute>
              } />

              <Route path={ROUTES.PROFILE} element={
                <ProtectedRoute>
                  <PageTransition>
                    <CaregiverPage {...authProps} />
                  </PageTransition>
                </ProtectedRoute>
              } />
                {/* Nested Patient Routes */}
                <Route path={ROUTES.PATIENTS.ALL} element={
                  // Custom transition for patient routes to prevent UI flashing
                  <ProtectedRoute>
                    <motion.div
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 1 }}
                      transition={{ duration: 0 }}
                      className="min-h-[80vh]" // Maintain minimum height to prevent layout shift
                      >
                      <Suspense fallback={<EmptyFallback />}>
                        {React.createElement(lazyPatientRecordRouter, authProps)}
                      </Suspense>
                    </motion.div>
                  </ProtectedRoute>

                } />
              <Route path={ROUTES.ACCOUNT} element={
                <ProtectedRoute>
                  <PageTransition>
                    <AccountManagementPage {...authProps} />
                  </PageTransition>
                </ProtectedRoute>
              } />
              {/* Subscription Routes */}
              <Route path={ROUTES.SUBSCRIPTION.MAIN} element={
                <ProtectedRoute>
                  <PageTransition>
                    <SubscriptionPage {...authProps} />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path={ROUTES.SUBSCRIPTION.SUCCESS} element={
                <ProtectedRoute>
                  <PageTransition>
                    <SubscriptionSuccess />
                  </PageTransition>
                </ProtectedRoute>
              } />
              {/* Fallback route */}
              <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
            </Routes>
          </Suspense>
        </AnimatePresence>

        {/* Debugger Components removed */}
      </ErrorBoundary>
    </div>
  );
};

// Import only the necessary providers
const GlobalPatientProvider = lazy(() => import('@/components/providers/GlobalPatientProvider'));

const App: React.FC = () => (
  <ErrorBoundary>
    <MaterialThemeProvider>
      <Router>
          <QuotesProvider customQuotes={THIMBLE_QUOTES}>
            <PatientProvider>
              <WeightUnitProvider>
                <TourProvider>
                  <Suspense fallback={<EmptyFallback />}>
                    <GlobalPatientProvider>
                      <AppRoutes />
                      <TourOverlay />
                    </GlobalPatientProvider>
                  </Suspense>
                </TourProvider>
              </WeightUnitProvider>
            </PatientProvider>
          </QuotesProvider>
      </Router>
    </MaterialThemeProvider>
  </ErrorBoundary>
);

export default App;
