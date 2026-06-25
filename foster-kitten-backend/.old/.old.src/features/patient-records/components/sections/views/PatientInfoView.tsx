/**
 * File: PatientInfoView.tsx
 * Path: src/features/patient-records/components/sections/views
 */

import React from 'react';
import { formatDate } from '@/utils/dates/dateUtils';
import type { PatientProfile } from '@/domain/patient';
import { formatAge } from '@/features/analytics/types/growth';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Calendar, Cat, Sparkles, FileText, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface PatientInfoViewProps {
  patient: PatientProfile;
}

interface InfoFieldProps {
  label: string;
  value: string;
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

export const PatientInfoView: React.FC<PatientInfoViewProps> = ({ patient }) => {
  const age = formatAge(
    Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24))
  );

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-secondary/50 to-background shadow-md">
      <CardContent className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InfoField 
            label="Name" 
            value={patient.name}
            icon={<Sparkles className="h-4 w-4 text-amber-500" />}
          />
          
          <InfoField 
            label="Age" 
            value={age}
            icon={<Heart className="h-4 w-4 text-rose-500" />}
          />
          
          <InfoField 
            label="Date of Birth" 
            value={formatDate(new Date(patient.dateOfBirth), {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
            icon={<Calendar className="h-4 w-4 text-blue-500" />}
          />
          
          <InfoField 
            label="Intake Date" 
            value={formatDate(new Date(patient.intake.date), {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
            icon={<CalendarDays className="h-4 w-4 text-green-500" />}
          />
          
          <InfoField 
            label="Sex" 
            value={patient.intake.initialAssessment.sex.charAt(0).toUpperCase() + 
                   patient.intake.initialAssessment.sex.slice(1)}
            icon={<Badge variant={patient.intake.initialAssessment.sex === 'male' ? "secondary" : "default"} 
                   className="h-5 px-2 py-0 font-bold">
              {patient.intake.initialAssessment.sex === 'male' ? '♂' : '♀'}
            </Badge>}
          />
          
          {patient.intake.initialAssessment.breed && (
            <InfoField 
              label="Breed" 
              value={patient.intake.initialAssessment.breed}
              icon={<Cat className="h-4 w-4 text-purple-500" />}
            />
          )}
          
          {patient.intake.initialAssessment.notes && (
            <InfoField 
              label="Notes" 
              value={patient.intake.initialAssessment.notes}
              icon={<FileText className="h-4 w-4 text-teal-500" />}
              className="md:col-span-2"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientInfoView;