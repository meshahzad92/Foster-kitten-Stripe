/**
 * File: QuotesContext.tsx
 * Path: src/features/home/context
 */

// src/features/home/context/QuotesContext.tsx

import React, { createContext, useContext, ReactNode } from 'react';

// Import default quotes from constants
import { THIMBLE_QUOTES } from '@/features/home/constants/QuotesContent';

// Use the imported quotes as default
const DEFAULT_QUOTES: string[] = THIMBLE_QUOTES;

interface QuotesContextType {
  quotes: string[];
}

const QuotesContext = createContext<QuotesContextType>({ quotes: DEFAULT_QUOTES });

export const useQuotes = () => useContext(QuotesContext);

interface QuotesProviderProps {
  children: ReactNode;
  customQuotes?: string[];
}

export const QuotesProvider: React.FC<QuotesProviderProps> = ({ children, customQuotes }) => {
  const value = {
    quotes: customQuotes || DEFAULT_QUOTES
  };

  return (
    <QuotesContext.Provider value={value}>
      {children}
    </QuotesContext.Provider>
  );
};