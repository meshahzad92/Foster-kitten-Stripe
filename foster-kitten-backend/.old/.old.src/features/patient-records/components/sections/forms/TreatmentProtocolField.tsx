/**
 * File: TreatmentProtocolField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter
} from "@/components/ui/card";
import { TreatmentProtocol } from '@/domain/diagnosis';
import { Plus, Trash2 } from 'lucide-react';

interface TreatmentProtocolFieldProps {
  value: TreatmentProtocol | null;
  onChange: (value: TreatmentProtocol | null) => void;
}

const TreatmentProtocolField: React.FC<TreatmentProtocolFieldProps> = ({ value, onChange }) => {
  const handleAddProtocol = () => {
    onChange({
      description: '',
      instructions: '',
      duration: '',
      followUpRequired: false,
      notes: ''
    });
  };

  const handleUpdateProtocol = (field: keyof TreatmentProtocol, newValue: any) => {
    if (!value) return;
    
    onChange({
      ...value,
      [field]: newValue
    });
  };

  const handleClearProtocol = () => {
    onChange(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end mb-2">
        {!value && (
          <Button
            type="button"
            onClick={handleAddProtocol}
            variant="green"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Protocol
          </Button>
        )}
      </div>

      {!value ? (
        <div className="text-center p-4 border-2 border-dashed border-purple-200 rounded-md text-purple-500 bg-purple-50/30">
          No treatment protocol added
        </div>
      ) : (
        <Card className="border border-purple-100 shadow-sm">
          <CardHeader className="p-3 bg-gradient-to-r from-purple-50 to-indigo-50/50 flex flex-row items-center justify-between">
            <div className="flex-1">
              <Input
                placeholder="Protocol name"
                value={value.description}
                onChange={e => handleUpdateProtocol('description', e.target.value)}
                className="bg-white border-purple-300 border-2 focus:border-purple-500"
              />
            </div>
            <Button
              type="button"
              onClick={handleClearProtocol}
              variant="ghost"
              size="icon"
              className="text-red-500 ml-2"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            <div className="space-y-2">
              <Label className="text-xs">Instructions</Label>
              <Textarea
                placeholder="Detailed treatment instructions"
                value={value.instructions}
                onChange={e => handleUpdateProtocol('instructions', e.target.value)}
                rows={3}
                className="border-purple-300 border-2 focus:border-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Duration</Label>
              <Input
                placeholder="e.g., 2 weeks"
                value={value.duration || ''}
                onChange={e => handleUpdateProtocol('duration', e.target.value)}
                className="border-purple-300 border-2 focus:border-purple-500"
              />
            </div>
            <div className="flex items-center space-x-2 p-1">
              <Checkbox
                id="follow-up"
                checked={value.followUpRequired || false}
                onCheckedChange={checked => handleUpdateProtocol('followUpRequired', checked)}
              />
              <label htmlFor="follow-up" className="text-sm">
                Follow-up required
              </label>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Notes</Label>
              <Textarea
                placeholder="Additional notes about this protocol"
                value={value.notes || ''}
                onChange={e => handleUpdateProtocol('notes', e.target.value)}
                rows={2}
                className="border-purple-300 border-2 focus:border-purple-500"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TreatmentProtocolField;