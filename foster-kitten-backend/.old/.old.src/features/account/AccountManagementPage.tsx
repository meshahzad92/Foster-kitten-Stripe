/**
 * File: AccountManagementPage.tsx
 * Path: src/features/account
 */

// src/features/account/AccountManagementPage.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '@/components/common/layout/PageLayout';
import PasswordChangeSection from './components/PasswordChangeSection';
import EmailChangeSection from './components/EmailChangeSection';
import QuotaDisplay from '@/features/account/components/QuotaDisplay'; // Import the new component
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

const AccountManagementPage: React.FC<AccountManagementPageProps> = ({ currentUser: propUser, currentPage, setCurrentPage }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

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

    const headerProps = {
        currentPage,
        onNavigation: setCurrentPage,
        onLogout: handleLogout
    };

    return (
        <PageLayout headerProps={headerProps}>
            <div className="p-4 md:p-8 mt-16">
                <div className="bg-white shadow-sm rounded-lg p-6 space-y-6">
                    {/* Subscription Management Section */}
                    <div className="mb-6">
                        <SubscriptionManagement />
                    </div>
                    
                    {/* Quota Display Section - Add this new section */}
                    <QuotaDisplay userId={currentUser.uid} />
                    
                    {/* Email Change Section */}
                    <EmailChangeSection
                        currentEmail={currentUser?.email || ''}
                        emailError={emailError}
                        emailSuccess={emailSuccess}
                        onEmailChange={handleEmailChange}
                    />

                    {/* Password Change Section */}
                    <PasswordChangeSection
                        passwordData={passwordData}
                        setPasswordData={setPasswordData}
                        passwordError={passwordError}
                        passwordSuccess={passwordSuccess}
                        onPasswordChange={handlePasswordChange}
                    />


                    {/* Admin Tools Section */}
                    {currentUser?.role === 'admin' && (
                        <div className="border-t pt-6">  
                            <AdminTools currentUser={currentUser} />
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
};

export default AccountManagementPage;