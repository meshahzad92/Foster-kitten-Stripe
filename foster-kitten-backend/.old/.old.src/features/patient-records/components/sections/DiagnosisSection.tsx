import React, { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { DiagnosisListView } from './views/DiagnosisListView';
import { DiagnosisDetailView } from './views/DiagnosisDetailView';
import { DiagnosisForm } from './forms/DiagnosisForm';
import DiagnosisCategoryFilter from './filters/DiagnosisCategoryFilter';
import { useDiagnoses } from '@/features/patient-records/hooks/useDiagnoses';
import { DiagnosisCategory, DiagnosisStatus } from '@/domain/diagnosis';
import { filterDiagnosesByCategories } from '@/features/patient-records/utils/diagnosisUtils';
import { ISO8601Date } from '@/domain';

interface DiagnosisSectionProps {
  patientId: string;
  className?: string; // Add className as an optional prop
}

export const DiagnosisSection: React.FC<DiagnosisSectionProps> = ({ patientId, className }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [viewMode, setViewMode] = useState('list');
  const [selectedTab, setSelectedTab] = useState('active');
  const [selectedDiagnosisId, setSelectedDiagnosisId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<DiagnosisCategory[]>([]);

  const { 
    diagnoses, 
    activeDiagnoses, 
    resolvedDiagnoses, 
    createDiagnosis, 
    updateDiagnosis,
    deleteDiagnosis,
    refreshDiagnoses 
  } = useDiagnoses(patientId);

  const selectedDiagnosis = diagnoses.find(diagnosis => diagnosis.id === selectedDiagnosisId);

  // Apply category filtering
  const filteredActiveDiagnoses = filterDiagnosesByCategories(
    activeDiagnoses,
    selectedCategories
  );
  
  const filteredResolvedDiagnoses = filterDiagnosesByCategories(
    resolvedDiagnoses,
    selectedCategories
  );
  
  const handleCategoryFilterChange = (categories: DiagnosisCategory[]) => {
    setSelectedCategories(categories);
  };

  const handleUpdateStatus = async (id: string, status: DiagnosisStatus) => {
    const diagnosis = diagnoses.find(d => d.id === id);
    if (diagnosis) {
      const updatedDiagnosis = {
        ...diagnosis,
        status,
        resolutionDate: status === 'resolved' ? (new Date().toISOString().split('T')[0] as ISO8601Date) : undefined
      };
      
      await updateDiagnosis(updatedDiagnosis);
      await refreshDiagnoses();
    }
  };

  const handleDeleteDiagnosis = async () => {
    if (selectedDiagnosisId) {
      await deleteDiagnosis(selectedDiagnosisId);
      setDeleteDialogOpen(false);
      setViewMode('list');
      await refreshDiagnoses();
    }
  };
  
  return (
    <div className={className}>
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full rounded-lg border-2 border-green-300 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-purple-50 border-b border-green-200">
          <h3 className="text-lg font-medium text-green-800">Diagnoses</h3>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="p-1 text-green-700 hover:bg-green-100/50">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
        </div>
        
        <CollapsibleContent>
          {viewMode === 'list' && (
            <Card className="mx-2 sm:mx-4 border-0 shadow-none bg-white/50">
              <CardContent className="p-0 pt-4">
                <Tabs defaultValue={selectedTab} onValueChange={setSelectedTab}>
                  <div className="flex flex-col space-y-4 px-2 sm:px-0 mb-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
                      <TabsList className="w-full sm:w-auto border border-green-200 bg-green-50/50">
                        <TabsTrigger 
                          value="active"
                          className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-800 data-[state=active]:shadow-none"
                        >
                          Active <span className="ml-2 text-xs bg-purple-200 text-purple-800 rounded-full px-2 py-0.5">{filteredActiveDiagnoses.length}</span>
                        </TabsTrigger>
                        <TabsTrigger 
                          value="resolved"
                          className="data-[state=active]:bg-green-100 data-[state=active]:text-green-800 data-[state=active]:shadow-none"
                        >
                          Resolved <span className="ml-2 text-xs bg-green-200 text-green-800 rounded-full px-2 py-0.5">{filteredResolvedDiagnoses.length}</span>
                        </TabsTrigger>
                      </TabsList>
                      
                      <Button 
                        onClick={() => setViewMode('form')} 
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-1" /> New Diagnosis
                      </Button>
                    </div>
                    
                    {/* Category Filter */}
                    <DiagnosisCategoryFilter
                      selectedCategories={selectedCategories}
                      onChange={handleCategoryFilterChange}
                    />
                  </div>
                  
                  <TabsContent value="active" className="mt-0 px-2 sm:px-0">
                    <DiagnosisListView 
                      diagnoses={filteredActiveDiagnoses}
                      onViewDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setViewMode('detail');
                      }}
                      onEditDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setViewMode('edit');
                      }}
                      onDeleteDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setDeleteDialogOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                    />
                  </TabsContent>
                  
                  <TabsContent value="resolved" className="mt-0 px-2 sm:px-0">
                    <DiagnosisListView 
                      diagnoses={filteredResolvedDiagnoses}
                      onViewDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setViewMode('detail');
                      }}
                      onEditDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setViewMode('edit');
                      }}
                      onDeleteDiagnosis={(id) => {
                        setSelectedDiagnosisId(id);
                        setDeleteDialogOpen(true);
                      }}
                      onUpdateStatus={handleUpdateStatus}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {viewMode === 'detail' && selectedDiagnosisId && (
            <Card className="mx-2 sm:mx-4 border-0 shadow-none bg-white/50">
              <CardContent className="p-0 pt-4">
                <DiagnosisDetailView 
                  diagnosis={diagnoses.find(diagnosis => diagnosis.id === selectedDiagnosisId) || null}
                  onBack={() => setViewMode('list')}
                  onEdit={() => setViewMode('edit')}
                />
              </CardContent>
            </Card>
          )}

          {(viewMode === 'form' || viewMode === 'edit') && (
            <Card className="mx-2 sm:mx-4 border-0 shadow-none bg-white/50">
              <CardContent className="p-0 pt-4">
                <DiagnosisForm
                  patientId={patientId}
                  initialValues={viewMode === 'edit' ? selectedDiagnosis : undefined}
                  onSubmit={async (data) => {
                    if (viewMode === 'edit' && selectedDiagnosis) {
                      await updateDiagnosis({
                        ...selectedDiagnosis,
                        ...data
                      });
                    } else {
                      await createDiagnosis(data);
                    }
                    setViewMode('list');
                    await refreshDiagnoses();
                  }}
                  onCancel={() => setViewMode('list')}
                />
              </CardContent>
            </Card>
          )}
        </CollapsibleContent>
        
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="border-2 border-red-200">
            <AlertDialogHeader className="border-b border-red-100 pb-4">
              <AlertDialogTitle className="text-red-700">Delete Diagnosis</AlertDialogTitle>
              <AlertDialogDescription className="text-red-600/80">
                Are you sure you want to delete this diagnosis? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-green-200 hover:bg-green-50 hover:text-green-700">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-500 hover:bg-red-600 text-white"
                onClick={handleDeleteDiagnosis}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Collapsible>
    </div>
  );
};