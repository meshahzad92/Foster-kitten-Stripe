/**
 * File: PatientRow.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientRow.tsx

import React, { useState } from 'react';
import { 
  Edit, 
  Trash2, 
  Eye, 
  MoreHorizontal, 
  Archive
} from 'lucide-react';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import type { PatientProfile } from '@/domain/patient';

interface PatientRowProps {
  patient: PatientProfile;
  ageDisplay: string;
  weightDisplay: string;
  intakeDateDisplay: string;
  isSelected: boolean;
  onSelect: () => void;
  onView: () => void;
}

const PatientRow: React.FC<PatientRowProps> = ({
  patient,
  ageDisplay,
  weightDisplay,
  intakeDateDisplay,
  isSelected,
  onSelect,
  onView
}) => {
  const [showActions, setShowActions] = useState(false);
  
  const toggleActions = () => {
    setShowActions(!showActions);
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-4 whitespace-nowrap">
        <input
          type="checkbox"
          className="h-4 w-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
          checked={isSelected}
          onChange={onSelect}
        />
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="flex items-center">
          {/* Patient thumbnail/avatar - show first letter of name */}
          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
            <span className="text-emerald-600 font-medium text-sm">
              {patient.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{patient.name}</div>
            <div className="text-sm text-gray-500">{patient.intake.initialAssessment.sex}</div>
          </div>
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
        {ageDisplay}
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
        {intakeDateDisplay}
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <PatientStatusBadge status={patient.status} />
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
        {weightDisplay}
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="relative">
          {/* Action buttons visible on hover and click */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-full top-1/2 transform -translate-y-1/2 -translate-x-2 flex space-x-1 pr-2">
            <button
              onClick={onView}
              className="p-1 text-gray-500 hover:text-emerald-600 focus:outline-none"
              title="View patient"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
          
          {/* More actions toggle */}
          <div className="inline-flex items-center">
            <button
              onClick={onView}
              className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-emerald-700 bg-emerald-100 hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              View
            </button>
            
            <button
              onClick={toggleActions}
              className="ml-1 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
              title="More actions"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          {/* Dropdown menu for more actions */}
          {showActions && (
            <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
              <div className="py-1">
                <button
                  onClick={() => {
                    setShowActions(false);
                    onView();
                  }}
                  className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Eye className="w-4 h-4 inline-block mr-2" />
                  View details
                </button>
                
                <button
                  onClick={() => {
                    setShowActions(false);
                    // TODO: Navigate to edit page
                  }}
                  className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Edit className="w-4 h-4 inline-block mr-2" />
                  Edit patient
                </button>
                
                <button
                  onClick={() => {
                    setShowActions(false);
                    // TODO: Show archive confirmation
                  }}
                  className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Archive className="w-4 h-4 inline-block mr-2" />
                  Archive patient
                </button>
                
                <button
                  onClick={() => {
                    setShowActions(false);
                    // TODO: Show delete confirmation
                  }}
                  className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 inline-block mr-2" />
                  Delete patient
                </button>
              </div>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
};

export default PatientRow;