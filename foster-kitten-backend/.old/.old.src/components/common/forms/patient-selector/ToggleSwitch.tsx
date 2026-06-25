/**
 * File: ToggleSwitch.tsx
 * Path: src/components/common/forms/patient-selector
 */

// src/components/common/forms/patient-selector/ToggleSwitch.tsx
import React from 'react';

interface ToggleSwitchProps {
  showCurrentPatients: boolean;
  onToggle: () => void;
  onAddNewClick?: () => void;
  disabled?: boolean;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  showCurrentPatients,
  onToggle,
  onAddNewClick,
  disabled
}) => (
  <div className="flex items-center gap-2 justify-between">
    <div className="flex items-center gap-2">
      <button
        onClick={() => {
          if (showCurrentPatients) return;
          onToggle();
        }}
        type="button"
        disabled={disabled}
        className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
          showCurrentPatients
            ? 'bg-purple-500 text-white shadow-sm'
            : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
        }`}
      >
        Current
      </button>
      <button
        onClick={() => {
          if (!showCurrentPatients) return;
          onToggle();
        }}
        type="button"
        disabled={disabled}
        className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
          !showCurrentPatients
            ? 'bg-purple-500 text-white shadow-sm'
            : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
        }`}
      >
        Past
      </button>
    </div>
    {onAddNewClick && (
      <button
        onClick={onAddNewClick}
        type="button"
        disabled={disabled}
        className="inline-flex items-center px-6 py-2 text-sm font-medium 
          rounded-full text-purple-600 bg-purple-50 
          hover:bg-purple-100 focus:outline-none focus:ring-2 
          focus:ring-offset-2 focus:ring-purple-300
          transition-all"
      >
        + New
      </button>
    )}
  </div>
);

export default ToggleSwitch;