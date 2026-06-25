/**
 * File: PatientStatusView.tsx
 * Path: src/features/patient-records/components/sections/views
 */

import React from 'react';
import { PatientProfile } from '@/domain/patient';
import { formatDate } from '@/utils/dates/dateUtils';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActivitySquare, Calendar, FileText, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface PatientStatusViewProps {
  patient: PatientProfile;
}

interface InfoFieldProps {
  label: string;
  value: string | React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value, icon, className }) => (
  <div className={cn("", className)}>
    <Label className="text-sm font-medium text-primary/80 mb-1 ml-1">{label}</Label>
    <div className="flex items-center space-x-3 bg-gradient-to-r from-secondary/80 to-accent/30 px-4 py-2.5 rounded-md border border-primary/20 shadow-sm hover:shadow-md transition-all duration-200">
      {icon && <span>{icon}</span>}
      <span className="text-sm font-medium text-card-foreground">{value}</span>
    </div>
  </div>
);

export const PatientStatusView: React.FC<PatientStatusViewProps> = ({ patient }) => {
  const statusColors = {
    active: { color: 'text-emerald-600', bgColor: 'bg-emerald-100 border-emerald-200' },
    completed: { color: 'text-blue-600', bgColor: 'bg-blue-100 border-blue-200' },
    archived: { color: 'text-gray-600', bgColor: 'bg-gray-100 border-gray-200' }
  };

  const reasonDisplay = {
    adopted: 'Adopted',
    transferred: 'Transferred',
    deceased: 'Deceased',
    other: 'Other'
  };

  const statusLabel = patient.status.charAt(0).toUpperCase() + patient.status.slice(1);
  const statusBadge = (
    <Badge className={`${statusColors[patient.status].bgColor} ${statusColors[patient.status].color} px-2 py-0.5`}>
      {statusLabel}
    </Badge>
  );

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-secondary/50 to-background shadow-md">
      <CardContent className="p-5">
        <div className="grid grid-cols-1 gap-5">
          <InfoField 
            label="Status" 
            value={statusBadge}
            icon={<ActivitySquare className="h-4 w-4 text-purple-500" />}
          />
          
          {patient.discharge && (
            <>
              <InfoField 
                label="Discharge Date" 
                value={formatDate(new Date(patient.discharge.date), {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
                icon={<Calendar className="h-4 w-4 text-blue-500" />}
              />

              <InfoField 
                label="Discharge Reason" 
                value={reasonDisplay[patient.discharge.reason]}
                icon={<Tag className="h-4 w-4 text-green-500" />}
              />

              {patient.discharge.finalAssessment?.notes && (
                <InfoField 
                  label="Notes" 
                  value={patient.discharge.finalAssessment.notes}
                  icon={<FileText className="h-4 w-4 text-teal-500" />}
                />
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};