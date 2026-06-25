/**
 * File: MedicationField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Plus, Trash2 } from 'lucide-react';
import { Medication } from '@/domain/diagnosis';
import { MEDICATIONS } from '@/domain/diagnosis';

interface MedicationFieldProps {
  value: Medication[];
  onChange: (value: Medication[]) => void;
}

const MedicationField: React.FC<MedicationFieldProps> = ({ value, onChange }) => {
  const handleAddMedication = () => {
    onChange([
      ...value,
      { name: '' }
    ]);
  };

  const handleUpdateMedication = (index: number, field: keyof Medication, newValue: string) => {
    const updated = [...value];
    updated[index] = { ...updated[index], [field]: newValue };
    onChange(updated);
  };

  const handleRemoveMedication = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  // Get medication names from constants for suggestions
  const medicationOptions = Object.values(MEDICATIONS).map(med => med.name);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end mb-2">
        <Button
          type="button"
          onClick={handleAddMedication}
          variant="green"
          size="sm"
        >
          <Plus className="h-4 w-4 mr-1" /> Add Medication
        </Button>
      </div>

      {value.length === 0 ? (
        <div className="text-center p-4 border-2 border-dashed border-purple-200 rounded-md text-purple-500 bg-purple-50/30">
          No medications added
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((medication, index) => (
            <Card key={index} className="border border-purple-100 shadow-sm">
              <CardHeader className="p-3 bg-gradient-to-r from-purple-50 to-indigo-50/50 flex flex-row items-center justify-between">
                <div className="flex-1">
                  <Select
                    value={medication.name}
                    onValueChange={(value) => handleUpdateMedication(index, 'name', value)}
                  >
                    <SelectTrigger className="border-purple-300 border-2 focus:border-purple-500">
                      <SelectValue placeholder="Select medication" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicationOptions.map((option, i) => (
                        <SelectItem key={i} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  onClick={() => handleRemoveMedication(index)}
                  variant="ghost"
                  size="icon"
                  className="text-red-500 ml-2"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-3 space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Dosage</Label>
                  <Input
                    placeholder="e.g., 5mg/kg PO BID"
                    value={medication.dosage || ''}
                    onChange={e => handleUpdateMedication(index, 'dosage', e.target.value)}
                    className="border-purple-300 border-2 focus:border-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Frequency</Label>
                  <Input
                    placeholder="e.g., twice daily"
                    value={medication.frequency || ''}
                    onChange={e => handleUpdateMedication(index, 'frequency', e.target.value)}
                    className="border-purple-300 border-2 focus:border-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Duration</Label>
                  <Input
                    placeholder="e.g., 7 days"
                    value={medication.duration || ''}
                    onChange={e => handleUpdateMedication(index, 'duration', e.target.value)}
                    className="border-purple-300 border-2 focus:border-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Notes</Label>
                  <Textarea
                    placeholder="Additional instructions or notes"
                    value={medication.notes || ''}
                    onChange={e => handleUpdateMedication(index, 'notes', e.target.value)}
                    rows={2}
                    className="border-purple-300 border-2 focus:border-purple-500"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicationField;