/**
 * File: StoolGuidelines.tsx
 * Path: src/features/analytics/components/tips
 */

import React from 'react';

const StoolGuidelines = () => (
  <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
    <h4 className="text-sm font-medium text-blue-800 mb-2">Stool Monitoring Best Practices</h4>
    <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
      <li>Examine stool daily. Healthy kittens typically poop 1-4 times a day</li>
      <li>Record consistency. Soft and formed stool is normal; diarrhea or hard stool requires prompt attention</li>
      <li>Record stool color. Healthy stool is brown or yellowish; green, gray, or other unusual colors indicate problems</li>
      <li>Seek veterinary care for constipation if a kitten hasn't defecated in 36-48 hours</li>
      <li>Look for visible parasites. Report any worms or irregularities to a vet immediately</li>
    </ul>
  </div>
);

export default StoolGuidelines;