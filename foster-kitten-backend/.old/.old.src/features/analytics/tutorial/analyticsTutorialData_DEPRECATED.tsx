/**
 * File: analyticsTutorialData_DEPRECATED.tsx
 * Path: src/features/analytics/tutorial
 */

// src/features/analytics/tutorial/analyticsTutorialData.tsx
import React, { ReactNode } from 'react';
import { 
  Scale, 
  BarChart2, 
  FileText, 
  AlertTriangle, 
  Calculator, 
  Clock
} from 'lucide-react';
import type { TutorialStep } from '@/components/common/tutorial/TutorialContent';

// Define the tutorial topics available in the analytics feature
export const analyticsTutorialTopics = [
  {
    id: 'weight-analytics',
    title: 'Weight Data Analysis'
  },
  {
    id: 'stool-analytics',
    title: 'Stool Data Analysis'
  },
  {
    id: 'data-quality',
    title: 'Data Quality Score'
  },
  {
    id: 'notifications',
    title: 'Understanding Notifications'
  },
  {
    id: 'age-based-metrics',
    title: 'Age-Based Growth Metrics'
  }
];

// Define interface for the tutorial content map
interface TutorialMap {
  [key: string]: TutorialStep;
}

// Create the tutorial content for each topic
export const analyticsTutorials: TutorialMap = {
  'weight-analytics': {
    title: 'Weight Data Analysis',
    icon: <Scale className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>The Weight tab provides insights into your kitten's growth patterns:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Growth Chart:</strong> Visualizes weight measurements over time with expected weight ranges.</li>
          <li><strong>Weight Range Gauge:</strong> Shows where current weight falls within age-appropriate range.</li>
          <li><strong>Weight Trends:</strong> Indicates daily growth rate and percentage changes.</li>
        </ul>
        <p>The colored indicators help you interpret the data:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><span className="text-green-500 font-medium">Green:</span> Weight within expected range for age</li>
          <li><span className="text-yellow-500 font-medium">Yellow:</span> Weight slightly outside expected range</li>
          <li><span className="text-red-500 font-medium">Red:</span> Weight significantly outside expected range</li>
        </ul>
        <p className="italic text-amber-600">Tip: Daily weighing provides the most accurate growth tracking for kittens under 8 weeks old.</p>
      </div>
    )
  },
  
  'stool-analytics': {
    title: 'Stool Data Analysis',
    icon: <FileText className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>The Stool tab helps you monitor your kitten's digestive health:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Consistency Tracking:</strong> Monitors stool consistency over time.</li>
          <li><strong>Color Analysis:</strong> Tracks stool color to identify potential health issues.</li>
          <li><strong>Frequency Patterns:</strong> Shows how often stool observations are recorded.</li>
        </ul>
        <p>Understanding the metrics:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Consistency:</strong> Types 3-4 (soft but formed) are ideal, indicated in green.</li>
          <li><strong>Color:</strong> Brown and yellow are normal colors, indicated in green.</li>
          <li><strong>Quantity:</strong> Should be appropriate for kitten's size and feeding.</li>
        </ul>
        <p className="italic text-amber-600">Tip: Abnormal stool characteristics (red or black colors, very watery consistency) should be reported to a veterinarian.</p>
      </div>
    )
  },
  
  'data-quality': {
    title: 'Data Quality Score',
    icon: <BarChart2 className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>The Data Quality section helps you understand how complete your records are:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Quality Score:</strong> Rates your data collection frequency against recommended standards.</li>
          <li><strong>Measurement Gaps:</strong> Shows the average time between recorded measurements.</li>
          <li><strong>Recommendations:</strong> Provides guidance on improving your data collection.</li>
        </ul>
        <p>Quality levels are determined based on the kitten's age:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Kittens under 5 weeks should be monitored daily.</li>
          <li>Kittens 5-8 weeks should be monitored every 1-2 days.</li>
          <li>Older kittens have less frequent recommended monitoring.</li>
        </ul>
        <p className="italic text-amber-600">Tip: Higher quality data leads to more accurate growth and health insights.</p>
      </div>
    )
  },
  
  'notifications': {
    title: 'Understanding Notifications',
    icon: <AlertTriangle className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>The notification system alerts you to potential issues:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Weight Monitoring:</strong> Alerts if weighing frequency is below recommendations.</li>
          <li><strong>Weight Range:</strong> Notifies if weight is outside expected range for age.</li>
          <li><strong>Stool Monitoring:</strong> Alerts if stool observations are less frequent than recommended.</li>
          <li><strong>Stool Health:</strong> Flags abnormal stool characteristics that may indicate health issues.</li>
        </ul>
        <p>Notification severity levels:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><span className="text-blue-500 font-medium">Info:</span> General information and suggestions</li>
          <li><span className="text-yellow-500 font-medium">Warning:</span> Issues that need attention</li>
          <li><span className="text-red-500 font-medium">Error:</span> Critical issues requiring immediate action</li>
        </ul>
        <p className="italic text-amber-600">Tip: Address warning and error notifications promptly to ensure optimal kitten health.</p>
      </div>
    )
  },
  
  'age-based-metrics': {
    title: 'Age-Based Growth Metrics',
    icon: <Calculator className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>The analytics system provides age-appropriate metrics:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Expected Weight Ranges:</strong> Based on established growth charts for kittens.</li>
          <li><strong>Growth Rate:</strong> Daily weight gain expectations adjust with age.</li>
          <li><strong>Monitoring Frequency:</strong> Recommendations for how often to weigh based on age.</li>
        </ul>
        <p>Age calculation:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Age is calculated in days based on the birth date provided.</li>
          <li>For neonatal kittens (0-8 weeks), precise age tracking is especially important.</li>
          <li>Weight expectations come from veterinary guidelines for kitten development.</li>
        </ul>
        <p className="italic text-amber-600">Tip: The most critical growth period is from birth to 8 weeks, when kittens should approximately double their birth weight each week.</p>
      </div>
    )
  }
};