/**
 * File: PatientCard.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientCard.tsx

import React, { useState } from 'react';
import { Eye, Edit, MoreVertical, Archive, Trash2 } from 'lucide-react';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import { formatAge } from '@/features/analytics/types/growth';
import type { PatientProfile } from '@/domain/patient';

// Define a local interface that extends PatientProfile with analytics data
interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number;
  };
}

interface PatientCardProps {
  patient: PatientWithAnalytics;
  onView: () => void;
  onSelect: () => void;
  isSelected: boolean;
}

const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onView,
  onSelect,
  isSelected
}) => {
  const [showActions, setShowActions] = useState(false);
  
  // Calculate age in days
  const calculateAgeInDays = (): number => {
    const birthDate = new Date(patient.dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get age in days, either from analytics data or calculated
  const ageInDays = patient.analyticsData?.ageInDays || calculateAgeInDays();
  
  // Get weight from analytics data
  const weight = patient.analyticsData?.weight;

  return (
    <div className="relative bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Selection checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onSelect}
          className="h-4 w-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
        />
      </div>
      
      {/* Card header with photo/avatar */}
      <div className="bg-gray-50 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {/* If there's a photo, use it, otherwise show a placeholder */}
            <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
              {patient.photo?.url ? (
                <img 
                  src={patient.photo.url} 
                  alt={patient.name} 
                  className="h-12 w-12 rounded-full object-cover"
                  onError={(e) => {
                    // If image fails to load, show initial instead
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = `<span class="text-emerald-600 font-medium text-lg">${patient.name.charAt(0).toUpperCase()}</span>`;
                  }}
                />
              ) : (
                <span className="text-emerald-600 font-medium text-lg">
                  {patient.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-900">{patient.name}</h3>
              <p className="text-xs text-gray-500 capitalize">{patient.intake.initialAssessment.sex}</p>
            </div>
          </div>
          
          {/* Status badge */}
          <PatientStatusBadge status={patient.status} />
        </div>
      </div>
      
      {/* Card content */}
      <div className="p-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt className="text-gray-500">Age</dt>
            <dd className="font-medium text-gray-900">{formatAge(ageInDays)}</dd>
          </div>
          
          <div>
            <dt className="text-gray-500">Weight</dt>
            <dd className="font-medium text-gray-900">
              {weight ? `${weight} oz` : 'Not recorded'}
            </dd>
          </div>
          
          <div className="col-span-2">
            <dt className="text-gray-500">Intake Date</dt>
            <dd className="font-medium text-gray-900">{formatDate(patient.intake.date)}</dd>
          </div>
          
          {patient.intake.initialAssessment.breed && (
            <div className="col-span-2">
              <dt className="text-gray-500">Breed</dt>
              <dd className="font-medium text-gray-900">{patient.intake.initialAssessment.breed}</dd>
            </div>
          )}
        </dl>
      </div>
      
      {/* Card actions */}
      <div className="border-t border-gray-200 px-4 py-3 bg-gray-50 flex justify-between items-center">
        <button
          onClick={onView}
          className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-emerald-700 bg-emerald-100 hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
        >
          <Eye className="w-3 h-3 mr-1" />
          View
        </button>
        
        <div className="relative">
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-1 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          
          {/* Dropdown menu for more actions */}
          {showActions && (
            <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-20">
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
      </div>
    </div>
  );
};

export default PatientCard;