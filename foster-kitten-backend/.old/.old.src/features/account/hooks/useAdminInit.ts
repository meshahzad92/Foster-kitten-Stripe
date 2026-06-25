/**
 * File: useAdminInit.ts
 * Path: src/features/account/hooks
 */

import { useEffect } from 'react';
import { db } from '@/config/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export function useAdminInit(currentUser: any) {
    useEffect(() => {
        async function initializeAdmin() {
            if (!currentUser || currentUser.role !== 'admin') {
                return;
            }

            try {
                // First, check/create user document with admin flag
                const userRef = doc(db, 'users', currentUser.uid);
                const userDoc = await getDoc(userRef);

                if (!userDoc.exists() || !userDoc.data()?.isAdmin) {
                    await setDoc(userRef, {
                        isAdmin: true,
                        email: currentUser.email,
                        role: 'admin',
                        updatedAt: new Date().toISOString()
                    }, { merge: true });
                }

                // Then, check/create admin document
                const adminRef = doc(db, 'admins', currentUser.uid);
                const adminDoc = await getDoc(adminRef);

                if (!adminDoc.exists()) {
                    await setDoc(adminRef, {
                        userId: currentUser.uid,
                        email: currentUser.email,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    });
                }

                
            } catch (error) {
                console.error('Error initializing admin:', error);
            }
        }

        initializeAdmin();
    }, [currentUser]);
}