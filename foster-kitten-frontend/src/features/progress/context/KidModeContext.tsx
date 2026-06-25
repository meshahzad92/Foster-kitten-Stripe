import React, { createContext, useContext, useState, ReactNode } from 'react';

interface KidModeContextType {
    isKidMode: boolean;
    toggleKidMode: () => void;
}

const KidModeContext = createContext<KidModeContextType | undefined>(undefined);

export const useKidMode = () => {
    const context = useContext(KidModeContext);
    if (!context) {
        throw new Error('useKidMode must be used within a KidModeProvider');
    }
    return context;
};

interface KidModeProviderProps {
    children: ReactNode;
}

export const KidModeProvider: React.FC<KidModeProviderProps> = ({ children }) => {
    const [isKidMode, setIsKidMode] = useState(false);

    const toggleKidMode = () => {
        setIsKidMode(prev => !prev);
    };

    return (
        <KidModeContext.Provider value={{ isKidMode, toggleKidMode }}>
            {children}
        </KidModeContext.Provider>
    );
};