/**
 * File: InfoDisplayComponents_DEPRECATED.tsx
 * Path: src/components/common/components
 */

import React from 'react';

// Shared capsule component for consistent styling
const InfoCapsule = ({ label, value }) => (
  <div className="flex items-center space-x-2 w-full">
    <span className="text-sm font-medium text-gray-500 w-24 flex-shrink-0">
      {label}:
    </span>
    <span className="px-3 py-1.5 bg-emerald-100 text-emerald-900 border border-emerald-200 
      rounded-full text-sm flex-grow">
      {value}
    </span>
  </div>
);

// Grid layout for patient information
export const PatientInfoGrid = ({ patient }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 max-w-3xl mx-auto">
    <InfoCapsule label="Name" value={patient.name} />
    <InfoCapsule label="Sex" value={patient.sex === 'male' ? '♂️ Male' : '♀️ Female'} />
    <InfoCapsule label="Breed" value={patient.breed} />
    <InfoCapsule 
      label="Birth Date" 
      value={new Date(patient.dob).toLocaleDateString()} 
    />
    <InfoCapsule 
      label="Intake Date" 
      value={new Date(patient.dateStarted).toLocaleDateString()} 
    />
    {patient.dateEnded && (
      <InfoCapsule 
        label="Adoption Date" 
        value={new Date(patient.dateEnded).toLocaleDateString()} 
      />
    )}
  </div>
);

// Grid layout for caregiver information
export const CaregiverInfoGrid = ({ profileData }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 max-w-3xl mx-auto">
    <InfoCapsule label="Name" value={profileData.name} />
    {profileData.age && (
      <InfoCapsule label="Age" value={`${profileData.age} years`} />
    )}
    {profileData.state && (
      <InfoCapsule label="State" value={profileData.state} />
    )}
    {profileData.city && (
      <InfoCapsule label="City" value={profileData.city} />
    )}
  </div>
);

export default {
  PatientInfoGrid,
  CaregiverInfoGrid,
  InfoCapsule
};