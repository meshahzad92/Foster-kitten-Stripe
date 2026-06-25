/**
 * File: AccountManagementPage.tsx
 * Path: src/features/account
 */

// src/features/account/AccountManagementPage.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Container, 
  Paper, 
  Tabs, 
  Tab,
  useTheme,
  styled
} from '@mui/material';
import { CreditCard, BarChart, Email, Lock, Settings } from '@mui/icons-material';
import BaseHeader from '@/components/common/layout/BaseHeader';
import TopHeader from '@/components/common/layout/TopHeader';
import SafeArea from '@/components/common/layout/SafeArea';
import ContentContainer from '@/components/common/layout/ContentContainer';
import PasswordChangeSection from './components/PasswordChangeSection';
import EmailChangeSection from './components/EmailChangeSection';
import QuotaDisplay from '@/features/account/components/QuotaDisplay';
import { useAccountManagement } from './hooks/useAccountManagement';
import { useAdminInit } from './hooks/useAdminInit';
import AdminTools from '@/features/admin/components/AdminTools';
import { useAuth } from '../auth/context/AuthContext';
import SubscriptionManagement from '@/features/subscriptions/components/SubscriptionManagement';
import type { AuthenticatedPageProps } from '@/types/pages/index';
import type { BaseUser } from '@/types/auth/index';

export interface AccountManagementPageProps extends AuthenticatedPageProps {
    currentUser: BaseUser;
}

type TabId = 'subscription' | 'usage' | 'email' | 'password' | 'admin';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

const StyledTabs = styled(Tabs)(({ theme }) => ({
  '& .MuiTabs-indicator': {
    backgroundColor: theme.palette.primary.main,
    height: 3,
    borderRadius: '3px 3px 0 0',
  },
}));

const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '0.875rem',
  minHeight: 48,
  color: theme.palette.text.secondary,
  '&.Mui-selected': {
    color: theme.palette.primary.main,
    fontWeight: 600,
  },
  '&:hover': {
    color: theme.palette.primary.dark,
    backgroundColor: theme.palette.primary.main + '08', // 8% opacity
  },
}));

const AccountManagementPage: React.FC<AccountManagementPageProps> = ({ currentUser: propUser, currentPage, setCurrentPage }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();
    const [activeTab, setActiveTab] = useState<TabId>('subscription');

    if (!currentUser) {
        navigate('/');
        return null;
    }

    // Initialize admin documents if needed
    useAdminInit(currentUser);

    const {
        // Password change
        passwordData,
        setPasswordData,
        passwordError,
        passwordSuccess,
        handlePasswordChange,
        
        // Email change
        emailData,
        setEmailData,
        emailError,
        emailSuccess,
        handleEmailChange
    } = useAccountManagement(currentUser, () => navigate('/'));

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const tabs: Tab[] = [
        {
            id: 'subscription',
            label: 'Subscription',
            icon: <CreditCard sx={{ fontSize: 16 }} />
        },
        {
            id: 'usage',
            label: 'Usage',
            icon: <BarChart sx={{ fontSize: 16 }} />
        },
        {
            id: 'email',
            label: 'Email',
            icon: <Email sx={{ fontSize: 16 }} />
        },
        {
            id: 'password',
            label: 'Password',
            icon: <Lock sx={{ fontSize: 16 }} />
        },
        ...(currentUser?.role === 'admin' ? [{
            id: 'admin' as TabId,
            label: 'Admin Tools',
            icon: <Settings sx={{ fontSize: 16 }} />
        }] : [])
    ];

    const handleTabChange = (event: React.SyntheticEvent, newValue: TabId) => {
        setActiveTab(newValue);
    };

    const getTabIndex = (tabId: TabId): number => {
        return tabs.findIndex(tab => tab.id === tabId);
    };

    const getTabId = (index: number): TabId => {
        return tabs[index]?.id || 'subscription';
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <TopHeader 
                hidePatientSelector={true}
                showDecoration={false}
                tutorialTopics={[]} // Empty array since no tutorials yet
                onSelectTutorial={() => {}}
            />
            <BaseHeader 
                currentPage={currentPage}
                onNavigation={setCurrentPage}
                onLogout={handleLogout}
            />
            <SafeArea position="top">
                <Container maxWidth="lg" sx={{ py: 10 }}>
                    <Box sx={{ pt: 10, pb: 10 }}>
                        {/* Tab Navigation */}
                        <Box sx={{ mb: 3 }}>
                            <StyledTabs
                                value={getTabIndex(activeTab)}
                                onChange={(e, newIndex) => handleTabChange(e, getTabId(newIndex))}
                                variant="scrollable"
                                scrollButtons="auto"
                                allowScrollButtonsMobile
                                sx={{ minHeight: 48 }}
                            >
                                {tabs.map((tab) => (
                                    <StyledTab
                                        key={tab.id}
                                        icon={<Box component="span" sx={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</Box>}
                                        iconPosition="start"
                                        label={tab.label}
                                        sx={{
                                            '& .MuiTab-iconWrapper': {
                                                mr: 1,
                                                mb: 0
                                            }
                                        }}
                                    />
                                ))}
                            </StyledTabs>
                        </Box>

                        {/* Tab Content */}
                        <Paper 
                            elevation={2} 
                            sx={{ 
                                borderRadius: 3,
                                border: 2,
                                borderColor: 'primary.light',
                                p: 4,
                                bgcolor: 'background.paper'
                            }}
                        >
                            {activeTab === 'subscription' && (
                                <SubscriptionManagement />
                            )}
                            
                            {activeTab === 'usage' && (
                                <QuotaDisplay userId={currentUser.uid} />
                            )}
                            
                            {activeTab === 'email' && (
                                <EmailChangeSection
                                    currentEmail={currentUser?.email || ''}
                                    emailError={emailError}
                                    emailSuccess={emailSuccess}
                                    onEmailChange={handleEmailChange}
                                />
                            )}

                            {activeTab === 'password' && (
                                <PasswordChangeSection
                                    passwordData={passwordData}
                                    setPasswordData={setPasswordData}
                                    passwordError={passwordError}
                                    passwordSuccess={passwordSuccess}
                                    onPasswordChange={handlePasswordChange}
                                />
                            )}

                            {activeTab === 'admin' && currentUser?.role === 'admin' && (
                                <AdminTools currentUser={currentUser} />
                            )}
                        </Paper>
                    </Box>
                </Container>
            </SafeArea>
        </Box>
    );
};

export default AccountManagementPage;