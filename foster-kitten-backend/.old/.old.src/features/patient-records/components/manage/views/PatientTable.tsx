/**
 * File: PatientTable.tsx
 * Path: src/features/patient-records/components/manage/views
 */

// src/features/patient-records/components/manage/views/PatientTable.tsx

import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import PatientRow from '@/features/patient-records/components/manage/views/PatientRow';
import PatientStatusBadge from '@/features/patient-records/components/common/PatientStatusBadge';
import { formatAge } from '@/features/analytics/types/growth';
import type { PatientProfile, PatientId } from '@/domain/patient';
import type { SortConfig } from '@/features/patient-records/types/filters';

// Define a local interface that extends PatientProfile with analytics data
interface PatientWithAnalytics extends PatientProfile {
  analyticsData?: {
    ageInDays?: number;
    weight?: number;
  };
}

interface PatientTableProps {
  patients: PatientWithAnalytics[];
  onViewPatient: (patientId: PatientId) => void;
  onSelectPatient: (patientId: PatientId) => void;
  selectedPatients: Set<string>;
  sortConfig: SortConfig;
  onSortChange: (config: SortConfig) => void;
}

const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onViewPatient,
  onSelectPatient,
  selectedPatients,
  sortConfig,
  onSortChange
}) => {
  const handleSort = (field: string) => {
    if (sortConfig.field === field) {
      // Toggle direction if same field
      onSortChange({
        field,
        direction: sortConfig.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // New field, default to ascending
      onSortChange({
        field,
        direction: 'asc'
      });
    }
  };

  // Helper to render sort direction indicator
  const renderSortIndicator = (field: string) => {
    if (sortConfig.field !== field) return null;
    
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-4 h-4 ml-1" /> 
      : <ArrowDown className="w-4 h-4 ml-1" />;
  };

  // Helper to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Calculate age in days for each patient
  const calculateAgeInDays = (dateOfBirth: string): number => {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 w-12 text-left">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                  checked={patients.length > 0 && patients.every(p => selectedPatients.has(p.id.valueOf()))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      // Select all patients
                      const newSelection = new Set<string>(selectedPatients);
                      patients.forEach(p => newSelection.add(p.id.valueOf()));
                      onSelectPatient({ __brand: 'PatientId', valueOf: () => '0' } as PatientId); // Hack to trigger update
                    } else {
                      // Deselect all patients
                      const newSelection = new Set<string>(selectedPatients);
                      patients.forEach(p => newSelection.delete(p.id.valueOf()));
                      onSelectPatient({ __brand: 'PatientId', valueOf: () => '0' } as PatientId); // Hack to trigger update
                    }
                  }}
                />
              </th>
              
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  className="flex items-center hover:text-gray-700 focus:outline-none"
                  onClick={() => handleSort('name')}
                >
                  Name
                  {renderSortIndicator('name')}
                </button>
              </th>
              
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  className="flex items-center hover:text-gray-700 focus:outline-none"
                  onClick={() => handleSort('dateOfBirth')}
                >
                  Age
                  {renderSortIndicator('dateOfBirth')}
                </button>
              </th>
              
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  className="flex items-center hover:text-gray-700 focus:outline-none"
                  onClick={() => handleSort('intake.date')}
                >
                  Intake Date
                  {renderSortIndicator('intake.date')}
                </button>
              </th>
              
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  className="flex items-center hover:text-gray-700 focus:outline-none"
                  onClick={() => handleSort('status')}
                >
                  Status
                  {renderSortIndicator('status')}
                </button>
              </th>
              
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button 
                  className="flex items-center hover:text-gray-700 focus:outline-none"
                  onClick={() => handleSort('weight')}
                >
                  Weight
                  {renderSortIndicator('weight')}
                </button>
              </th>
              
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          
          <tbody className="bg-white divide-y divide-gray-200">
            {patients.map((patient) => {
              const ageInDays = patient.analyticsData?.ageInDays || calculateAgeInDays(patient.dateOfBirth);
              const weight = patient.analyticsData?.weight;
              const isSelected = selectedPatients.has(patient.id.valueOf());
              
              return (
                <PatientRow
                  key={patient.id.valueOf()}
                  patient={patient}
                  ageDisplay={formatAge(ageInDays)}
                  weightDisplay={weight ? `${weight} oz` : 'Not recorded'}
                  intakeDateDisplay={formatDate(patient.intake.date)}
                  isSelected={isSelected}
                  onSelect={() => onSelectPatient(patient.id)}
                  onView={() => onViewPatient(patient.id)}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientTable;