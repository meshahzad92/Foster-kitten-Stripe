/**
 * File: SnomedBadge.tsx
 * Path: src/features/patient-records/components/snomed
 * 
 * Badge component to indicate SNOMED CT data availability with popover
 * Updated with scrollable container to prevent overflow issues
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { RichCondition } from '@/domain/diagnosis/snomed-types';
import { Diagnosis } from '@/domain/diagnosis/types';
import { 
  enrichDiagnosis, 
  hasSnomedDataForDiagnosis
} from '@/services/diagnosis/SnomedEnrichmentService';
import { getReadableDescription } from '@/services/diagnosis/descriptions';
import { SnomedMapping } from '@/domain/diagnosis/snomed-types';
import { Info, X } from 'lucide-react';

interface SnomedBadgeProps {
  diagnosis: Diagnosis;
  size?: 'small' | 'normal';
  className?: string;
}

export const SnomedBadge: React.FC<SnomedBadgeProps> = ({ 
  diagnosis, 
  size = 'small',
  className = ''
}) => {
  // Only show for diagnoses with SNOMED data
  if (!diagnosis || !hasSnomedDataForDiagnosis(diagnosis)) {
    return null;
  }
  
  // Get enriched data
  const richDiagnosis = enrichDiagnosis(diagnosis);
  
  // Extract the SnomedMapping properties from the RichCondition
  const snomedMapping: SnomedMapping = {
    conceptId: richDiagnosis.conceptId || null,
    fullySpecifiedName: richDiagnosis.fullySpecifiedName || '',
    synonyms: richDiagnosis.synonyms || [],
    relatedConcepts: richDiagnosis.relatedConcepts,
    isCustomConcept: richDiagnosis.isCustomConcept
  };
  
  // Pass the correct SnomedMapping object to getReadableDescription
  const description = richDiagnosis ? getReadableDescription(snomedMapping) : '';
  const isCustomConcept = richDiagnosis.isCustomConcept;
  
  const sizeClasses = size === 'small' ? 'text-xs px-1 py-0' : 'text-xs px-2 py-0.5';
  
  // State for open/close
  const [isOpen, setIsOpen] = React.useState(false);
  
  // Different styling for custom vs standard SNOMED concepts
  const badgeClasses = isCustomConcept 
    ? `ml-2 bg-purple-50 text-purple-700 border-purple-200 ${sizeClasses} ${className} cursor-help`
    : `ml-2 bg-blue-50 text-blue-700 border-blue-200 ${sizeClasses} ${className} cursor-help`;

  const headerClasses = isCustomConcept
    ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-3"
    : "bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3";

  const badgeLabel = isCustomConcept ? "SNOMED+" : "SNOMED";
  
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <span 
          className="inline-block" 
          role="button"
          tabIndex={0}
          aria-label="Show SNOMED information"
        >
          <Badge 
            variant="outline" 
            className={badgeClasses}
          >
            <Info className="h-3 w-3 mr-1" />
            {badgeLabel}
          </Badge>
        </span>
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-0 rounded-lg shadow-lg border-0 overflow-hidden max-w-[95vw] max-h-[85vh]"
        side="bottom"
        align="center"
        sideOffset={5}
      >
        {/* Fixed header section with title - this stays in place */}
        <div className={headerClasses}>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium text-sm">{isCustomConcept ? "SNOMED+ Mapping" : "SNOMED CT"}: {richDiagnosis.fullySpecifiedName}</h3>
              <p className="text-xs text-blue-100 mt-1">
                {isCustomConcept 
                  ? "Shelter medicine term with SNOMED CT relationships" 
                  : "Standardized medical terminology"}
              </p>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-blue-100 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {/* Scrollable content area */}
        <div className="bg-white overflow-y-auto max-h-[calc(80vh-64px)]">
          <div className="p-4 space-y-3">
            {/* Description */}
            <div className="pb-3 border-b border-gray-100">
              <p className="text-sm text-gray-700">{description}</p>
              {isCustomConcept ? (
                <p className="text-xs text-gray-500 mt-1.5">Custom concept linked to SNOMED CT relationships</p>
              ) : (
                <p className="text-xs text-gray-500 mt-1.5">SNOMED CT ID: {richDiagnosis.conceptId}</p>
              )}
            </div>
            
            {/* Synonyms section */}
            {richDiagnosis.synonyms && richDiagnosis.synonyms.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-1.5">Also known as:</p>
                <div className="flex flex-wrap gap-1.5">
                  {richDiagnosis.synonyms.map((synonym, index) => (
                    <span key={index} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">
                      {synonym}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Clinical relationships section */}
            {richDiagnosis.relatedConcepts && richDiagnosis.relatedConcepts.length > 0 && (
              <div className="pt-1">
                <p className="text-xs font-medium text-gray-700 mb-2">
                  {isCustomConcept ? "Related SNOMED CT concepts:" : "Clinical relationships:"}
                </p>
                <ul className="space-y-2 mb-4">
                  {richDiagnosis.relatedConcepts.map((concept, index) => (
                    <li key={index} className="flex items-center">
                      <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full mr-2">
                        {concept.relationshipType}
                      </span>
                      <span className="text-xs text-gray-600">{concept.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          {/* Footer with info icon - now part of the scrollable area with sticky positioning */}
          <div className="bg-gray-50 px-4 py-2 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 sticky bottom-0">
            <div className="flex items-center">
              <Info className="h-3 w-3 text-blue-500 mr-1.5" />
              {isCustomConcept 
                ? "Shelter medicine term with SNOMED links" 
                : "Connected to global medical standards"}
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className={isCustomConcept 
                ? "px-2 py-1 bg-purple-50 text-purple-600 rounded hover:bg-purple-100 transition-colors" 
                : "px-2 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"}
              aria-label="Close popover"
            >
              Close
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SnomedBadge;