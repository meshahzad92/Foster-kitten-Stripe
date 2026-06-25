/**
 * File: ErrorAlert.tsx
 * Path: src/components/common/ui
 */

// src/components/common/ui/ErrorAlert.tsx

export const ErrorAlert: React.FC<{ message: string }> = ({ message }) => (
    <div className="text-red-500 bg-red-50 p-4 rounded-md">
      {message}
    </div>
  );

  export default ErrorAlert;