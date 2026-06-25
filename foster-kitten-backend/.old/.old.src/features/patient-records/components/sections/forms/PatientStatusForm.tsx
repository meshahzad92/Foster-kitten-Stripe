/**
 * File: PatientStatusForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import { useState } from 'react';
import { createISO8601Date, DischargeReason, PatientProfile, PatientStatus } from '@/domain/patient';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Form,
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel 
} from "@/components/ui/form";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";

interface PatientStatusFormProps {
  patient: PatientProfile;
  onUpdateStatus: (updates: {
    status: PatientProfile['status'];
    discharge?: {
      date: string;
      reason: DischargeReason;
      notes?: string;
    };
  }) => Promise<void>;
  isUpdating: boolean;
  onCancel: () => void;
}

export const PatientStatusForm: React.FC<PatientStatusFormProps> = ({
  patient,
  onUpdateStatus,
  isUpdating,
  onCancel
}) => {
  const [status, setStatus] = useState<PatientStatus>(patient.status);
  const [dischargeDate, setDischargeDate] = useState<Date>(
    patient.discharge?.date ? new Date(patient.discharge.date) : new Date()
  );
  const [dischargeReason, setDischargeReason] = useState<DischargeReason>(
    patient.discharge?.reason || 'adopted'
  );
  const [notes, setNotes] = useState(patient.discharge?.finalAssessment?.notes || '');
  const [error, setError] = useState<string | null>(null);

  // Make all status options available regardless of current status
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'archived', label: 'Archived' }
  ];

  const reasonOptions = [
    { value: 'adopted', label: 'Adopted' },
    { value: 'transferred', label: 'Transferred' },
    { value: 'deceased', label: 'Deceased' },
    { value: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      const updates = {
        status,
        // Explicitly include discharge as undefined for active status
        discharge: status !== 'active' 
          ? {
              date: createISO8601Date(dischargeDate.toISOString()),
              reason: dischargeReason,
              finalAssessment: notes.trim() ? { notes: notes.trim() } : {} 
            }
          : undefined
      };
    
      await onUpdateStatus(updates);
      onCancel(); // Close the form after successful submission
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while updating status');
    }
  };

  return (
    <form id="status-form" onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-600 text-sm">
          {error}
        </div>
      )}
      
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={status}
            onValueChange={(value) => setStatus(value as PatientStatus)}
            disabled={isUpdating}
          >
            <SelectTrigger id="status" className="border-2 border-purple-300">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {status !== 'active' && (
          <>
            <div className="space-y-2">
              <Label htmlFor="dischargeDate">Discharge Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="dischargeDate"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal border-2 border-purple-300",
                      !dischargeDate && "text-muted-foreground"
                    )}
                    disabled={isUpdating}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dischargeDate ? format(dischargeDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dischargeDate}
                    onSelect={(date) => date && setDischargeDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dischargeReason">Discharge Reason</Label>
              <Select
                value={dischargeReason}
                onValueChange={(value) => setDischargeReason(value as DischargeReason)}
                disabled={isUpdating}
              >
                <SelectTrigger id="dischargeReason" className="border-2 border-purple-300">
                  <SelectValue placeholder="Select reason" />
                </SelectTrigger>
                <SelectContent>
                  {reasonOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[100px] border-2 border-purple-300"
                placeholder="Add discharge notes here..."
                disabled={isUpdating}
              />
            </div>
          </>
        )}
      </div>
    </form>
  );
};