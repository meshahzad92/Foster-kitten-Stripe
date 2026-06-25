import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, CheckCircle, ArrowLeft, PenLine } from "lucide-react";
import { 
  getDiagnosisSeverityLabel, 
  getDiagnosisStatusColor, 
  getDiagnosisStatusLabel 
} from "@/features/patient-records/utils/diagnosisUtils";
import SnomedBadge from '@/features/patient-records/snomed/SnomedBadge';

export const DiagnosisDetailView = ({
  diagnosis,
  onBack,
  onEdit
}) => {
  // Return null or an error message if diagnosis is null or undefined
  if (!diagnosis) {
    return <div>No diagnosis selected</div>;
  }
  
  const requiresVetAttention = diagnosis.severity === 'severe' && 
    ['suspected', 'confirmed'].includes(diagnosis.status);

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-primary hover:bg-primary/10">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        
        {['suspected', 'confirmed'].includes(diagnosis.status) && (
          <Button variant="blue" size="sm" onClick={onEdit}>
            <PenLine className="w-4 h-4 mr-1" /> Edit
          </Button>
        )}
      </div>
    
      <Card className="border-green-200">
        <CardHeader className="bg-green-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-green-800 flex items-center">
              {diagnosis.name}
              <SnomedBadge diagnosis={diagnosis} />
            </CardTitle>
            <div className="flex space-x-2 mt-1">
              <Badge variant="outline" className={`bg-${getDiagnosisStatusColor(diagnosis.status)}-100 text-${getDiagnosisStatusColor(diagnosis.status)}-800 border-${getDiagnosisStatusColor(diagnosis.status)}-200`}>
                {getDiagnosisStatusLabel(diagnosis.status)}
              </Badge>
              <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-200">
                {getDiagnosisSeverityLabel(diagnosis.severity)}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          {/* Alert sections */}
          {requiresVetAttention && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-800">Requires veterinary attention</p>
                <p className="text-sm text-amber-700">
                  This severe diagnosis requires immediate veterinary consultation.
                </p>
              </div>
            </div>
          )}
          
          {/* Rest of the detail view with shadcn/ui components */}
          {/* ... */}
        </CardContent>
      </Card>
    </div>
  );
};