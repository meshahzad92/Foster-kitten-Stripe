/**
 * File: ContentErrorBoundary.tsx
 * Path: src/features/patient-records/components
 */

// src/features/patient-records/components/ContentErrorBoundary.tsx
import { AlertTriangle } from 'lucide-react';
import React from 'react';

interface ContentErrorBoundaryProps {
  error: Error;
  resetError: () => void;
}

export const ContentErrorBoundary: React.FC<ContentErrorBoundaryProps> = ({
  error,
  resetError
}) => {
  return (
    <div className="rounded-lg bg-white p-8 shadow-sm">
      <div className="text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">
          Error Loading Patient Record
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {error.message}
        </p>
        <div className="mt-6">
          <button
            onClick={resetError}
            className="inline-flex items-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
};