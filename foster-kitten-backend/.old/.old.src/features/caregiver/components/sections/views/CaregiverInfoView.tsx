/**
 * File: CaregiverInfoView.tsx
 * Path: src/features/caregiver/components/sections/views
 */

import React from 'react';
import type { CaregiverProfileUI } from '@/features/caregiver/utils/CaregiverUIMapper';
import { Badge } from '@/components/ui/badge';

interface CaregiverInfoViewProps {
  profile: CaregiverProfileUI;
}

export const CaregiverInfoView: React.FC<CaregiverInfoViewProps> = ({ profile }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <div className="text-sm font-medium text-purple-700">Name</div>
        <Badge variant="outline" className="px-3 py-1.5 h-auto text-purple-800 bg-purple-50 border-purple-200 font-semibold text-base">
          {profile.name}
        </Badge>
      </div>

      {profile.age !== undefined && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-purple-700">Age</div>
          <Badge variant="outline" className="px-3 py-1.5 h-auto text-purple-800 bg-purple-50 border-purple-200 font-semibold text-base">
            {profile.age}
          </Badge>
        </div>
      )}

      {profile.location?.city && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-purple-700">City</div>
          <Badge variant="outline" className="px-3 py-1.5 h-auto text-purple-800 bg-purple-50 border-purple-200 font-semibold text-base">
            {profile.location.city}
          </Badge>
        </div>
      )}

      {profile.location?.state && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-purple-700">State</div>
          <Badge variant="outline" className="px-3 py-1.5 h-auto text-purple-800 bg-purple-50 border-purple-200 font-semibold text-base">
            {profile.location.state}
          </Badge>
        </div>
      )}
    </div>
  );
};