/**
 * File: useAutosave.jsx
 * Path: src/hooks
 */

import { useState, useCallback, useMemo } from 'react';
import { setDoc } from 'firebase/firestore';
import debounce from 'lodash/debounce';

const useAutosave = (currentUser, docRef, debounceMs = 1000) => {
    const [saveStatus, setSaveStatus] = useState('idle');

    const save = useCallback(async (data) => {
        if (!currentUser || !docRef) {
            
            return Promise.reject(new Error("Missing user or document reference"));
        }

        try {
            
            setSaveStatus('saving');
            
            await setDoc(docRef, data, { merge: true });

            
            setSaveStatus('saved');

            setTimeout(() => {
                setSaveStatus('idle');
            }, 2000);

            return Promise.resolve();
        } catch (error) {
            console.error("Save error:", error);
            setSaveStatus('error');
            return Promise.reject(error);
        }
    }, [currentUser, docRef]);

    // ✅ Memoize debounce to avoid ESLint warning
    const debouncedSave = useMemo(() => debounce(save, debounceMs), [save, debounceMs]);

    return { 
        saveStatus, 
        debouncedSave: (data) => Promise.resolve(debouncedSave(data))
    };
};

export default useAutosave;
