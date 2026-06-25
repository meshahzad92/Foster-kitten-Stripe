/**
 * File: DiagnosisForm.tsx
 * Path: src/features/patient-records/components/sections/forms
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CardContent } from '@/components/ui/card';
import { CardFooter } from '@/components/ui/card';
import { CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Import the Form components
import { 
  Form,
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage 
} from '@/components/ui/form';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import DatePicker from '@/components/common/forms/DatePicker';
import { Badge } from '@/components/ui/badge';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";

// Import required libraries for form handling
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { 
  DIAGNOSES, 
  DiagnosisCategory, 
  DiagnosisSeverity, 
  DiagnosisStatus, 
  Diagnosis 
} from '@/domain/diagnosis';
import { 
  getSuggestedMedications,
  getSuggestedProtocols
} from '@/features/patient-records/utils/diagnosisUtils';
import MedicationField from './MedicationField';
import SymptomField from './SymptomField';
import TreatmentProtocolField from './TreatmentProtocolField';
import { ChevronDown, X, Plus } from 'lucide-react';

interface DiagnosisFormProps {
  patientId: string;
  initialValues?: Partial<Diagnosis>;
  onSubmit: (data: any) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

// Define the form schema with zod
const formSchema = z.object({
  name: z.string().min(1, "Diagnosis name is required"),
  category: z.string(),
  status: z.string(),
  severity: z.string(),
  diagnosisDate: z.string(),
  resolutionDate: z.string().optional(),
  veterinarianName: z.string().optional(),
  notes: z.string().optional()
});

export const DiagnosisForm: React.FC<DiagnosisFormProps> = ({
  patientId,
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  // Create form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialValues?.name || '',
      category: initialValues?.category || DiagnosisCategory.OTHER,
      status: initialValues?.status || DiagnosisStatus.SUSPECTED,
      severity: initialValues?.severity || DiagnosisSeverity.MILD,
      diagnosisDate: initialValues?.diagnosisDate || new Date().toISOString().split('T')[0],
      resolutionDate: initialValues?.resolutionDate || '',
      veterinarianName: initialValues?.veterinarianName || '',
      notes: initialValues?.notes || ''
    }
  });

  // Store other form state that's not part of the main form fields
  const [symptoms, setSymptoms] = useState<any[]>(initialValues?.symptoms || []);
  const [possibleCauses, setPossibleCauses] = useState<string[]>(initialValues?.possibleCauses || []);
  const [newPossibleCause, setNewPossibleCause] = useState('');
  const [medications, setMedications] = useState<any[]>(initialValues?.medications || []);
  const [treatmentProtocol, setTreatmentProtocol] = useState(initialValues?.treatmentProtocol || null);
  const [secondaryCategories, setSecondaryCategories] = useState<DiagnosisCategory[]>(
    initialValues?.secondaryCategories || []
  );

  // Handle diagnosis name change to suggest medications and protocols
  const handleNameChange = (value: string) => {
    form.setValue('name', value);
    
    // Find matching diagnosis from constants
    const selectedDiagnosis = Object.values(DIAGNOSES).find(d => d.name === value);
    
    // Update category if a matching diagnosis is found
    if (selectedDiagnosis) {
      form.setValue('category', selectedDiagnosis.category);
      
      // Update secondary categories if available
      if ('secondaryCategories' in selectedDiagnosis && selectedDiagnosis.secondaryCategories) {
        setSecondaryCategories([...selectedDiagnosis.secondaryCategories]);
      } else {
        setSecondaryCategories([]);
      }
    }
    
    const suggestedMedications = getSuggestedMedications(value);
    const suggestedProtocols = getSuggestedProtocols(value);
    
    if (suggestedMedications.length && medications.length === 0) {
      setMedications(suggestedMedications);
    }
    
    if (suggestedProtocols.length && !treatmentProtocol) {
      setTreatmentProtocol(suggestedProtocols[0]);
    }
  };
  
  // Handle adding a secondary category
  const handleAddSecondaryCategory = (category: DiagnosisCategory) => {
    // Don't add if it's already the primary category
    if (form.watch('category') === category) return;
    
    // Don't add if it's already in the secondary categories
    if (secondaryCategories.includes(category)) return;
    
    setSecondaryCategories([...secondaryCategories, category]);
  };
  
  // Handle removing a secondary category
  const handleRemoveSecondaryCategory = (category: DiagnosisCategory) => {
    setSecondaryCategories(secondaryCategories.filter(c => c !== category));
  };

  // Handle form submission
  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    const formData = {
      ...values,
      patientId,
      symptoms,
      possibleCauses,
      medications,
      treatmentProtocol,
      secondaryCategories: secondaryCategories.length > 0 ? secondaryCategories : undefined
    };
    
    await onSubmit(formData);
  };

  // Generate options for diagnosis dropdown from the constants
  const diagnosisOptions = Object.values(DIAGNOSES).map(diagnosis => ({
    value: diagnosis.name,
    label: diagnosis.name
  }));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <Card>
          <CardHeader className="bg-gray-50">
            <h3 className="text-lg font-medium">
              {initialValues?.id ? 'Edit Diagnosis' : 'New Diagnosis'}
            </h3>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Diagnosis Name</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={handleNameChange}
                    >
                      <FormControl>
                        <SelectTrigger className="border-purple-300 border-2 focus:border-purple-500">
                          <SelectValue placeholder="Select a diagnosis" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {diagnosisOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Category</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="border-purple-300 border-2 focus:border-purple-500">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(DiagnosisCategory).map(category => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Secondary Categories */}
              <div className="md:col-span-2">
                <FormLabel>Secondary Categories</FormLabel>
                <div className="mt-2 flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    {secondaryCategories.map((category) => (
                      <Badge 
                        key={category} 
                        variant="outline" 
                        className="bg-blue-100 text-blue-800 border-blue-200 pl-3 pr-2 py-1.5 capitalize"
                      >
                        {category}
                        <button
                          type="button"
                          onClick={() => handleRemoveSecondaryCategory(category)}
                          className="ml-1 text-blue-600 hover:text-blue-900 focus:outline-none inline-flex items-center justify-center rounded-full"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {secondaryCategories.length === 0 && (
                      <span className="text-sm text-gray-500">No secondary categories selected</span>
                    )}
                  </div>
                  
                  <div className="relative">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between border-purple-300 border-2 focus:border-purple-500"
                          size="sm"
                        >
                          Add secondary category
                          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search categories..." />
                          <CommandList>
                            <CommandEmpty>No categories found</CommandEmpty>
                            <CommandGroup>
                              {Object.values(DiagnosisCategory)
                                .filter(category => 
                                  category !== form.watch('category') && 
                                  !secondaryCategories.includes(category as DiagnosisCategory)
                                )
                                .map(category => (
                                  <CommandItem
                                    key={category}
                                    onSelect={() => handleAddSecondaryCategory(category as DiagnosisCategory)}
                                    className="capitalize"
                                  >
                                    {category}
                                  </CommandItem>
                                ))
                              }
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="border-purple-300 border-2 focus:border-purple-500">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(DiagnosisStatus).map(status => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Severity</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="border-purple-300 border-2 focus:border-purple-500">
                          <SelectValue placeholder="Select severity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(DiagnosisSeverity).map(severity => (
                          <SelectItem key={severity} value={severity}>
                            {severity.charAt(0).toUpperCase() + severity.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diagnosisDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date Diagnosed</FormLabel>
                    <FormControl>
                      <input
                        type="date"
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value)}
                        className="w-full h-10 px-3 py-2 border-purple-300 border-2 focus:border-purple-500 rounded-md"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('status') === 'resolved' && (
                <FormField
                  control={form.control}
                  name="resolutionDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Resolution Date</FormLabel>
                      <FormControl>
                        <input
                          type="date"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          className="w-full h-10 px-3 py-2 border-purple-300 border-2 focus:border-purple-500 rounded-md"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="veterinarianName"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Veterinarian Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter veterinarian name"
                        className="h-10 border-purple-300 border-2 focus:border-purple-500"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Symptoms</label>
              <SymptomField
                value={symptoms}
                onChange={setSymptoms}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Possible Causes</label>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Enter possible cause"
                    value={newPossibleCause}
                    onChange={e => setNewPossibleCause(e.target.value)}
                    className="flex-1 border-purple-300 border-2 focus:border-purple-500"
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newPossibleCause.trim()) {
                        e.preventDefault();
                        setPossibleCauses([...possibleCauses, newPossibleCause]);
                        setNewPossibleCause('');
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (newPossibleCause.trim()) {
                        setPossibleCauses([...possibleCauses, newPossibleCause]);
                        setNewPossibleCause('');
                      }
                    }}
                    variant="secondary"
                  >
                    <Plus className="h-4 w-4 mr-1" /> Add
                  </Button>
                </div>

                {possibleCauses.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {possibleCauses.map((cause, index) => (
                      <Badge key={index} variant="outline" className="bg-violet-100 text-violet-800 border-violet-200 pl-3 pr-2 py-1.5">
                        {cause}
                        <button
                          type="button"
                          onClick={() => setPossibleCauses(possibleCauses.filter((_, i) => i !== index))}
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

            <div>
              <label className="block text-sm font-medium mb-2">Medications</label>
              <MedicationField
                value={medications}
                onChange={setMedications}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Treatment Protocol</label>
              <TreatmentProtocolField
                value={treatmentProtocol}
                onChange={setTreatmentProtocol}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Notes</label>
              <Card className="border border-purple-100 shadow-sm">
                <CardHeader className="p-3 bg-gradient-to-r from-purple-50 to-indigo-50/50 flex flex-row items-center">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-purple-700">Diagnosis Notes</h4>
                  </div>
                </CardHeader>
                <CardContent className="p-3">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormControl>
                          <Textarea
                            placeholder="Add any additional notes about the diagnosis..."
                            rows={4}
                            className="border-purple-300 border-2 focus:border-purple-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end space-x-4 bg-gray-50">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : initialValues?.id ? 'Update Diagnosis' : 'Add Diagnosis'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
};

export default DiagnosisForm;