import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Eye, PenLine, Trash2, CheckCircle, XCircle, FileText } from "lucide-react";
import { formatDiagnosisDate } from "@/features/patient-records/utils/diagnosisUtils"; // Adjusted the path to match the correct location
import { getDiagnosisSeverityLabel, getDiagnosisStatusColor, getDiagnosisStatusLabel } from "@/features/patient-records/utils/diagnosisUtils";
import SnomedBadge from '@/features/patient-records/snomed/SnomedBadge';

export const DiagnosisListView = ({
  diagnoses,
  onViewDiagnosis,
  onEditDiagnosis,
  onDeleteDiagnosis,
  onUpdateStatus
}) => {
  return (
    <div className="space-y-3 px-1 sm:px-0">
      {diagnoses.length === 0 ? (
        <div className="p-6 text-center text-gray-500 border border-dashed rounded-md">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p>No diagnoses found</p>
        </div>
      ) : (
        diagnoses.map((diagnosis) => (
          <Card key={diagnosis.id.toString()} className="overflow-hidden hover:shadow-md">
            <CardHeader className="p-4 bg-gray-50">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center flex-wrap gap-2">
                    <h3 
                      className="font-medium text-gray-800 cursor-pointer hover:underline mr-1"
                      onClick={() => onViewDiagnosis(diagnosis.id.toString())}
                    >
                      {diagnosis.name}
                    </h3>
                    <SnomedBadge diagnosis={diagnosis} size="small" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className={`bg-${getDiagnosisStatusColor(diagnosis.status)}-100 text-${getDiagnosisStatusColor(diagnosis.status)}-800 border-${getDiagnosisStatusColor(diagnosis.status)}-200`}>
                      {getDiagnosisStatusLabel(diagnosis.status)}
                    </Badge>
                    <Badge variant="outline" className="bg-gray-100 text-gray-800">
                      {getDiagnosisSeverityLabel(diagnosis.severity)}
                    </Badge>
                  </div>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="h-8 w-8 flex-shrink-0 flex items-center justify-center rounded-full hover:bg-gray-200">
                      <MoreVertical className="w-5 h-5 text-gray-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewDiagnosis(diagnosis.id.toString())}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    
                    {['suspected', 'confirmed'].includes(diagnosis.status) && (
                      <DropdownMenuItem onClick={() => onEditDiagnosis(diagnosis.id.toString())}>
                        <PenLine className="w-4 h-4 mr-2" />
                        Edit Diagnosis
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuSeparator />
                    
                    {diagnosis.status === 'suspected' && (
                      <DropdownMenuItem onClick={() => onUpdateStatus(diagnosis.id.toString(), 'confirmed')}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Confirmed
                      </DropdownMenuItem>
                    )}
                    
                    {['suspected', 'confirmed'].includes(diagnosis.status) && (
                      <DropdownMenuItem onClick={() => onUpdateStatus(diagnosis.id.toString(), 'resolved')}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Resolved
                      </DropdownMenuItem>
                    )}
                    
                    {diagnosis.status === 'suspected' && (
                      <DropdownMenuItem onClick={() => onUpdateStatus(diagnosis.id.toString(), 'ruled_out')}>
                        <XCircle className="w-4 h-4 mr-2" />
                        Rule Out
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem 
                      onClick={() => onDeleteDiagnosis(diagnosis.id.toString())}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Date Diagnosed</p>
                  <p className="font-medium">{formatDiagnosisDate(diagnosis.diagnosisDate)}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium capitalize">{diagnosis.category}</p>
                </div>
                
                {/* Other diagnosis details */}
              </div>
              
              {diagnosis.symptoms.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500">Symptoms</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {diagnosis.symptoms.map((symptom, index) => (
                      <Badge key={index} variant="outline" className="bg-violet-100 text-violet-800 border-violet-200">
                        {symptom.description}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};