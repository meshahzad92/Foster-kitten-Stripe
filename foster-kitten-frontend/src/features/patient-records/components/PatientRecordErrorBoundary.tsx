/**
 * File: PatientRecordErrorBoundary.tsx
 * Path: src/features/patient-records/components
 */

import React, { Component, ErrorInfo } from 'react';
import { Warning } from '@mui/icons-material';
import { PatientRecordError } from '@/features/patient-records/types';

interface Props {
  children: React.ReactNode;
  onError?: (error: Error) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class PatientRecordErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PatientRecord Error:', error, info);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      // Check if it's a known PatientRecordError
      if (this.state.error instanceof PatientRecordError) {
        const errorDetails = this.state.error.details ? 
          JSON.stringify(this.state.error.details, null, 2) :
          null;

        return (
          <div className="rounded-lg bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <Warning sx={{ fontSize: 20, color: '#f87171' }} />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  {this.state.error.message}
                </h3>
                {errorDetails && (
                  <div className="mt-2 text-sm text-red-700">
                    <pre className="whitespace-pre-wrap">
                      {errorDetails}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }

      // Generic error fallback
      return (
        <div className="rounded-lg bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Warning sx={{ fontSize: 20, color: '#f87171' }} />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Something went wrong
              </h3>
              <div className="mt-2 text-sm text-red-700">
                Please try again or contact support if the problem persists.
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}