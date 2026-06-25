/**
 * File: DayLogo.tsx
 * Path: src/components/logos
 */

// src/components/logos/DayLogo.tsx
import React from 'react';
import DayLogoSvg from "@/assets/images/FosterKittenLogo.svg";

const DayLogo: React.FC = () => (
  <div className="mx-auto">
    <img src={DayLogoSvg} alt="Foster Kitten Logo" className="w-full h-full" loading="eager" decoding="async" />
  </div>
);

export default DayLogo;