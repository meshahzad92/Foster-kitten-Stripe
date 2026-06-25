URI Symptom Data Tracking and Analytics Features

Project
Extend the Progress feature to incorporate URI symptom tracking based on the scoring chart, and then the Analytics feature to process this data to generate appropriate notifications.
Phase 1: Extending the Progress Feature for URI Symptoms
1. Data Model Extensions
First, we'd need to extend the domain model to support URI symptoms:
// New types for URI symptoms domain
export type UriSymptomType = 
  | 'sneezing' 
  | 'nasalDischarge' 
  | 'breathing' 
  | 'conjunctivitis'
  | 'eyeDischarge' 
  | 'eyeSquinting' 
  | 'cornealUlcers' 
  | 'oralUlcers'
  | 'nasalUlcers' 
  | 'lethargy' 
  | 'bodyTemperature' 
  | 'appetite';

export type UriSeverityScore = 1 | 2 | 3 | 4;

// Domain model
export interface UriEntry extends BaseEntry {
  type: 'uri';
  symptoms: UriSymptomAssessment[];
  notes?: string;
  overallScore?: UriSeverityScore;
}

export interface UriSymptomAssessment {
  symptomType: UriSymptomType;
  score: UriSeverityScore;
  notes?: string;
}
2. UI Components
Create new UI components for URI symptom tracking:
UriTab.tsx: Similar to GrowthTab and StoolTab
UriEntryForm.tsx: Form for entering URI symptom assessments
UriSymptomSelector.tsx: Component for selecting and scoring symptoms
UriDisplay.tsx: Display component showing URI severity scores
3. Form Implementation
The URI form would allow caregivers to:
Select symptoms from a dropdown
Score each symptom (1-4) using a visual scale
Add optional notes for each symptom
View the overall URI score (highest individual score)
// Example URI symptom selector component structure
const UriSymptomSelector = ({ symptom, value, onChange }) => {
  const symptomDefinitions = {
    sneezing: {
      label: "Sneezing",
      descriptions: [
        "Infrequent, no sneeze marks on walls",
        "Frequent, some sneeze marks on walls",
        "Constant, lots of sneeze marks on walls",
        "N/A - Emergency"
      ]
    },
    // ... other symptoms
  };

  return (
    <div className="space-y-2">
      <label className="font-medium">{symptomDefinitions[symptom].label}</label>
      
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map(score => (
          <button
            key={score}
            className={`p-2 border rounded ${value === score ? 'bg-blue-100 border-blue-500' : ''}`}
            onClick={() => onChange(score)}
          >
            <div className="text-sm font-bold mb-1">{getSeverityLabel(score)}</div>
            <div className="text-xs">{symptomDefinitions[symptom].descriptions[score-1]}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

4. Backend/Storage Additions
Extend the existing infrastructure to support URI entries:
FirestoreUriAdapter.ts: Similar to FirestoreStoolAdapter
UriService.ts: Service to manage URI entries
Add URI mapping functions: In progressStorageMapper
5. Service Integration
The UriService would follow the same pattern as WeightService and StoolService:
export class UriService extends BaseService implements IEntryService<UriEntry, UriEntryUI> {
  // Implementation similar to existing services
}

// Add URI entry handling to ProgressService
export class ProgressService {
  // Add URI-related methods similar to existing weight/stool methods
}

Phase 2: Analytics Integration for URI Symptom Scoring
1. Analytics Domain Models
Add URI-specific analytics types:
// New analytics types
export interface UriMetrics {
  entries: UriAnalytics[];
  lastEntry: UriAnalytics | null;
  measurementQuality: MeasurementQuality;
  overallSeverity: UriSeverityScore;
  requiresVeterinaryCare: boolean;
  timeframeForCare?: string;
}

export interface UriAnalytics {
  id: string;
  date: UIDateString;
  symptoms: {
    symptomType: UriSymptomType;
    score: UriSeverityScore;
  }[];
  overallScore: UriSeverityScore;
  requiresVeterinaryCare: boolean;
}

2. URI Tab in Analytics
Add a new URI tab to the Analytics feature:
// Add to TabType
export type TabType = 'weight' | 'stool' | 'uri';

// Create UriTab component
export const UriTab: React.FC<TabProps> = ({ metrics }) => {
  // Similar structure to WeightTab/StoolTab
};

3. URI Notification Rules
Create notification rules based on the severity guidelines:
// URI notification rules
export const uriSeverityRule: Rule = {
  id: 'uri-severity',
  name: 'URI Severity Assessment',
  description: 'Monitors URI symptoms and suggests veterinary care when needed',
  context: 'uri',
  priority: 300, // Higher priority than weight/stool
  evaluate: (data: PatientMetrics): RuleResult => {
    if (!data.uriData?.lastEntry) {
      return { 
        triggered: false, 
        severity: 'info', 
        priority: 300 
      };
    }

    const { overallScore, symptoms } = data.uriData.lastEntry;
    
    // Apply the scoring chart guidelines
    let needsVetCare = false;
    let timeframe = '';
    let alertSeverity: RuleSeverity = 'info';
    
    if (overallScore === 4) {
      needsVetCare = true;
      timeframe = 'immediately';
      alertSeverity = 'error';
    } else if (overallScore === 3) {
      needsVetCare = true;
      timeframe = 'within 12-24 hours';
      alertSeverity = 'warning';
    } else if (overallScore === 2) {
      needsVetCare = true;
      timeframe = 'within 1-2 days';
      alertSeverity = 'warning';
    }
    
    // Only trigger for scores requiring vet care
    const triggered = needsVetCare;
    
    return {
      triggered,
      severity: alertSeverity,
      priority: 300,
      message: triggered ? 
        `${data.patientName} has a URI severity score of ${overallScore} (${getSeverityLabel(overallScore)}). Veterinary care is recommended ${timeframe}.` : 
        undefined,
      metadata: {
        overallScore,
        needsVetCare,
        timeframe,
        symptoms
      }
    };
  }
};

4. Visualization Components
Create visualizations for URI data:
UriSeverityGauge: Visual representation of severity scores
SymptomHistoryChart: Track symptom progression over time
UriOverview: Summary of URI status with age-appropriate context
5. Age-Based Analysis
Factor in the kitten's age for more accurate guidance:
export const uriAgeRule: Rule = {
  id: 'uri-age-factor',
  name: 'URI Age-Based Risk Assessment',
  description: 'Evaluates URI risk based on age',
  context: 'uri',
  priority: 290,
  evaluate: (data: PatientMetrics): RuleResult => {
    if (!data.uriData?.lastEntry || !data.ageInDays) {
      return { triggered: false, severity: 'info', priority: 290 };
    }
    
    // Age risk categories from scoring chart
    let ageRisk = 'normal';
    if (data.ageInDays < 28) { // Under 4 weeks
      ageRisk = 'high';
    } else if (data.ageInDays < 42) { // 4-5 weeks
      ageRisk = 'moderate';
    } else if (data.ageInDays < 56) { // 6-8 weeks
      ageRisk = 'low';
    }
    
    // Only trigger for moderate/high risk ages
    const triggered = ageRisk === 'moderate' || ageRisk === 'high';
    
    return {
      triggered,
      severity: ageRisk === 'high' ? 'warning' : 'info',
      priority: 290,
      message: triggered ?
        `${data.patientName} is in a ${ageRisk}-risk age group (${formatAge(data.ageInDays)}) for URI complications. Closer monitoring is recommended.` :
        undefined,
      metadata: {
        ageInDays: data.ageInDays,
        ageRisk
      }
    };
  }
};

6. Combined Analysis Dashboard
Create a comprehensive URI dashboard that shows:
Current status with veterinary recommendations
Trend charts for symptom progression
Relationship between URI symptoms and weight/feeding
Age-appropriate reference ranges
Clear visualizations of when veterinary care is needed
Implementation Approach
To implement this in phases:
Start with core data models: Define URI domain models, UI models, and storage interfaces
Build basic UI components: Create the form interfaces for URI symptom tracking
Implement backend storage: Add Firebase/Firestore support for URI entries
Create basic analytics: Simple reporting on URI symptoms
Add notification rules: Implement the severity-based rules from the scoring chart
Build advanced visualizations: Charts and trends for symptom progression
Integrate with existing features: Connect with weight and stool data for comprehensive analysis

This approach would provide caregivers with a valuable tool for monitoring URI symptoms in kittens and receiving actionable guidance based on established veterinary protocols.

