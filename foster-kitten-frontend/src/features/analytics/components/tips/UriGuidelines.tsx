/**
 * File: UriGuidelines.tsx
 * Path: src/features/analytics/components/tips
 */

// src/features/analytics/components/tips/UriGuidelines.tsx

import React from 'react';

const UriGuidelines = () => (
  <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
    <h4 className="text-sm font-medium text-blue-800 mb-2">URI Monitoring Best Practices</h4>
    <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
      <li>Monitor for URI symptoms daily, especially in kittens under 8 weeks</li>
      <li>Document all symptoms, even mild ones, to track progression or improvement</li>
      <li>Watch for changes in severity - worsening symptoms often require veterinary attention</li>
      <li>For severe symptoms (difficulty breathing, not eating/drinking), seek immediate veterinary care</li>
      <li>Monitor body temperature if possible - temperature outside normal range is a warning sign</li>
      <li>Continue monitoring for 7-10 days after symptoms resolve to catch any relapses</li>
      <li>Be especially vigilant with very young kittens (0-4 weeks), as they are at higher risk for complications</li>
    </ul>

    <h4 className="text-sm font-medium text-blue-800 mt-4 mb-2">Age-Based Risk Levels</h4>
    <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
      <li><span className="font-medium">Younger than 4 weeks:</span> Highest risk - requires most careful monitoring and earliest intervention</li>
      <li><span className="font-medium">4-5 weeks:</span> High risk - requires close monitoring</li>
      <li><span className="font-medium">6-8 weeks:</span> Moderate risk - vigilant monitoring needed</li>
      <li><span className="font-medium">Older than 8 weeks:</span> Lower risk - standard monitoring protocols</li>
    </ul>
  </div>
);

export default UriGuidelines;