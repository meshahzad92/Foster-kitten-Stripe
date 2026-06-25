/**
 * File: SymptomField.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from 'lucide-react';
import { Symptom } from '@/domain/diagnosis';

interface SymptomFieldProps {
  value: Symptom[];
  onChange: (value: Symptom[]) => void;
}

const SymptomField: React.FC<SymptomFieldProps> = ({ value, onChange }) => {
  const [newSymptom, setNewSymptom] = useState('');

  const handleAddSymptom = () => {
    if (!newSymptom.trim()) return;
    
    onChange([
      ...value,
      { description: newSymptom }
    ]);
    
    setNewSymptom('');
  };

  const handleRemoveSymptom = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Enter symptom"
            value={newSymptom}
            onChange={e => setNewSymptom(e.target.value)}
            className="flex-1 border-purple-300 border-2 focus:border-purple-500"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSymptom();
              }
            }}
          />
          <Button
            type="button"
            onClick={handleAddSymptom}
            variant="secondary"
          >
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </div>

        {value.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {value.map((symptom, index) => (
              <Badge key={index} variant="outline" className="bg-violet-100 text-violet-800 border-violet-200 pl-3 pr-2 py-1.5">
                {symptom.description}
                <button
                  type="button"
                  onClick={() => handleRemoveSymptom(index)}
                  className="ml-1 text-violet-600 hover:text-violet-900 focus:outline-none inline-flex items-center justify-center rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SymptomField;