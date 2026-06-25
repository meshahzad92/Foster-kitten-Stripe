/**
 * File: PatientSummary.tsx
 * Path: src/features/patient-records/components/manage/summary
 */

// src/features/patient-records/components/manage/summary/PatientSummary.tsx

import React, { useMemo } from 'react';
import { 
  Cat, 
  Archive, 
  CheckCircle, 
  CalendarDays, 
  Weight, 
  Clock 
} from 'lucide-react';
import type { PatientProfile } from '@/domain/patient';

interface PatientSummaryProps {
  patients: PatientProfile[];
}

const PatientSummary: React.FC<PatientSummaryProps> = ({ patients }) => {
  // Calculate summary statistics
  const summary = useMemo(() => {
    const activeCount = patients.filter(p => p.status === 'active').length;
    const completedCount = patients.filter(p => p.status === 'completed').length;
    const archivedCount = patients.filter(p => p.status === 'archived').length;
    
    // Calculate age distribution
    const ageGroups = {
      under4Weeks: 0,
      between4And8Weeks: 0,
      between8And12Weeks: 0,
      over12Weeks: 0
    };
    
    // Calculate intake distribution (last 7 days, last 30 days, older)
    const intakeGroups = {
      lastWeek: 0,
      lastMonth: 0,
      older: 0
    };
    
    const today = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);
    
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(today.getDate() - 30);
    
    // Process each patient
    patients.forEach(patient => {
      // Calculate age in days
      const birthDate = new Date(patient.dateOfBirth);
      const ageInDays = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Update age groups
      if (ageInDays < 28) {
        ageGroups.under4Weeks++;
      } else if (ageInDays < 56) {
        ageGroups.between4And8Weeks++;
      } else if (ageInDays < 84) {
        ageGroups.between8And12Weeks++;
      } else {
        ageGroups.over12Weeks++;
      }
      
      // Calculate intake recency
      const intakeDate = new Date(patient.intake.date);
      
      if (intakeDate >= oneWeekAgo) {
        intakeGroups.lastWeek++;
      } else if (intakeDate >= oneMonthAgo) {
        intakeGroups.lastMonth++;
      } else {
        intakeGroups.older++;
      }
    });
    
    return {
      totalCount: patients.length,
      activeCount,
      completedCount,
      archivedCount,
      ageGroups,
      intakeGroups
    };
  }, [patients]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Patient Summary</h2>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4">
        {/* Status summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Status Distribution</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Cat className="w-4 h-4 text-emerald-500 mr-2" />
                <span className="text-sm text-gray-600">Active</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700">{summary.activeCount}</span>
                <span className="text-xs text-gray-500 ml-1">
                  ({summary.totalCount > 0 
                    ? Math.round((summary.activeCount / summary.totalCount) * 100) 
                    : 0}%)
                </span>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-sm text-gray-600">Completed</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700">{summary.completedCount}</span>
                <span className="text-xs text-gray-500 ml-1">
                  ({summary.totalCount > 0 
                    ? Math.round((summary.completedCount / summary.totalCount) * 100) 
                    : 0}%)
                </span>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Archive className="w-4 h-4 text-gray-500 mr-2" />
                <span className="text-sm text-gray-600">Archived</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700">{summary.archivedCount}</span>
                <span className="text-xs text-gray-500 ml-1">
                  ({summary.totalCount > 0 
                    ? Math.round((summary.archivedCount / summary.totalCount) * 100) 
                    : 0}%)
                </span>
              </div>
            </div>
            
            <div className="h-2 w-full bg-gray-200 rounded-full mt-4">
              {summary.totalCount > 0 && (
                <div className="flex h-full rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500" 
                    style={{ width: `${(summary.activeCount / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-blue-500" 
                    style={{ width: `${(summary.completedCount / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-gray-500" 
                    style={{ width: `${(summary.archivedCount / summary.totalCount) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Age distribution */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Age Distribution</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CalendarDays className="w-4 h-4 text-pink-500 mr-2" />
                <span className="text-sm text-gray-600">0-4 weeks</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.ageGroups.under4Weeks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CalendarDays className="w-4 h-4 text-purple-500 mr-2" />
                <span className="text-sm text-gray-600">4-8 weeks</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.ageGroups.between4And8Weeks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CalendarDays className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-sm text-gray-600">8-12 weeks</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.ageGroups.between8And12Weeks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CalendarDays className="w-4 h-4 text-indigo-500 mr-2" />
                <span className="text-sm text-gray-600">12+ weeks</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.ageGroups.over12Weeks}</span>
            </div>
            
            <div className="h-2 w-full bg-gray-200 rounded-full mt-4">
              {summary.totalCount > 0 && (
                <div className="flex h-full rounded-full overflow-hidden">
                  <div 
                    className="bg-pink-500" 
                    style={{ width: `${(summary.ageGroups.under4Weeks / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-purple-500" 
                    style={{ width: `${(summary.ageGroups.between4And8Weeks / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-blue-500" 
                    style={{ width: `${(summary.ageGroups.between8And12Weeks / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-indigo-500" 
                    style={{ width: `${(summary.ageGroups.over12Weeks / summary.totalCount) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Intake distribution */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Intake Distribution</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-sm text-gray-600">Last 7 days</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.intakeGroups.lastWeek}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-yellow-500 mr-2" />
                <span className="text-sm text-gray-600">Last 30 days</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.intakeGroups.lastMonth}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-gray-500 mr-2" />
                <span className="text-sm text-gray-600">Older</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{summary.intakeGroups.older}</span>
            </div>
            
            <div className="h-2 w-full bg-gray-200 rounded-full mt-4">
              {summary.totalCount > 0 && (
                <div className="flex h-full rounded-full overflow-hidden">
                  <div 
                    className="bg-green-500" 
                    style={{ width: `${(summary.intakeGroups.lastWeek / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-yellow-500" 
                    style={{ width: `${(summary.intakeGroups.lastMonth / summary.totalCount) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-gray-500" 
                    style={{ width: `${(summary.intakeGroups.older / summary.totalCount) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientSummary;