/**
 * File: WeightGuidelines.tsx
 * Path: src/features/analytics/components/tips
 */

import React from 'react';

const WeightGuidelines = () => (
  <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
    <h4 className="text-sm font-medium text-blue-800 mb-2">Weight Monitoring Best Practices</h4>
    <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
      <li>Weigh kittens daily to track progress and identify potential health issues early</li>
      <li>Weigh kittens during the same period daily (evening, for example)</li>
      <li>Use a digital gram scale for precise weight measurements (essential for neonatal kittens)</li>
      <li>Compare weights to guidelines</li>
      <li>Report weight stagnation or loss promptly to a vet or foster care team for guidance</li>
      <li>Ensure a gain of at least 10 grams per day, days 1 - 56, to confirm the kitten's growth and health</li>
    </ul>
  </div>
);

export default WeightGuidelines;