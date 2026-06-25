/**
 * File: CaregiverPage.tsx
 * Path: src/features/caregiver
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { CaregiverContent } from './components/CaregiverContent';
import PageLayout from '@/components/common/layout/PageLayout';
import ContentContainer from '@/components/common/layout/ContentContainer';
import SafeArea from '@/components/common/layout/SafeArea';
import TopHeader from '@/components/common/layout/TopHeader';
import type { AuthenticatedPageProps } from '@/types/pages';

const CaregiverPage: React.FC<AuthenticatedPageProps> = ({
  currentPage,
  setCurrentPage,
  onLogout
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleNavigation = {
    toPage: (page: string) => {
      switch (page) {
        case 'home':
          navigate('/home');
          break;
        case 'patients':
          navigate('/patients/records');
          break;
        case 'progress':
          navigate('/progress');
          break;
        case 'analytics':
          navigate('/analytics');
          break;
        default:
          navigate('/home');
      }
    }
  };

  const headerProps = {
    currentPage,
    onNavigation: handleNavigation.toPage,
    onLogout
  };

  return (
    <PageLayout headerProps={headerProps}>
      <div className="transition-opacity duration-300 ease-in-out">
        <TopHeader 
          showDecoration={true}
          showManagePatientsButton={false}
          hidePatientSelector={true}
          tutorialTopics={[]} // Empty array since no tutorials yet
          onSelectTutorial={() => {}}
        />
      </div>

      <div className="p-3 md:p-6 lg:p-8 mt-header">
        <ContentContainer className="mt-6"> {/* Added mt-6 to create more spacing */}
          <CaregiverContent />
        </ContentContainer>
      </div>
    </PageLayout>
  );
};

export default CaregiverPage;