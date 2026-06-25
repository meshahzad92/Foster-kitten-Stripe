/**
 * File: AccountDeletionSection.tsx
 * Path: src/features/account/components
 */

import React, { useState } from 'react';
import { CircularProgress } from '@mui/material';

interface AccountDeletionSectionProps {
    deletePassword: string;
    setDeletePassword: (password: string) => void;
    deleteError: string | null;
    isDeleting: boolean;
    onDeleteAccount: () => void;
}

const AccountDeletionSection: React.FC<AccountDeletionSectionProps> = ({
    deletePassword,
    setDeletePassword,
    deleteError,
    isDeleting,
    onDeleteAccount
}) => {
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

    return (
        <div className="border rounded p-4">
            <h3 className="font-medium mb-4 text-red-600">Delete Account</h3>
            <div className="space-y-4">
                <p className="text-gray-600">
                    When you delete your account:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                    <li>Your personal profile and authentication data will be permanently deleted</li>
                    <li>Your profile photo and personal files will be removed</li>
                    <li>Patient medical records will be anonymized and retained for medical history purposes</li>
                    <li>You will no longer have access to the patient records</li>
                </ul>
                <button
                    onClick={() => setShowDeleteModal(true)}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
                >
                    Delete Account
                </button>
            </div>

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h4 className="text-xl font-bold mb-4">Confirm Account Deletion</h4>
                        <p className="text-gray-600 mb-4">
                            Please enter your password to confirm account deletion.
                        </p>

                        {deleteError && (
                            <div className="text-red-500 text-sm mb-4">
                                {deleteError}
                            </div>
                        )}

                        <input
                            type="password"
                            value={deletePassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDeletePassword(e.target.value)}
                            className="border rounded p-2 w-full mb-4"
                            placeholder="Enter your password"
                        />

                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeletePassword('');
                                }}
                                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
                                disabled={isDeleting}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    onDeleteAccount();
                                    if (!isDeleting) {
                                        setShowDeleteModal(false);
                                    }
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded flex items-center"
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <>
                                        <CircularProgress size={16} sx={{ mr: 1 }} />
                                        Deleting...
                                    </>
                                ) : (
                                    'Delete Account'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccountDeletionSection;