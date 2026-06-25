/**
 * File: NightLogo.tsx
 * Path: src/components/logos
 */

// src/components/logos/NightLogo.tsx
import React from 'react';
import NightLogoSvg from "@/assets/images/FosterKittenLogoNight.svg";

const NightLogo: React.FC = () => (
  <div className="mx-auto">
    <img src={NightLogoSvg} alt="Foster Kitten Logo Night" className="w-full h-full" loading="eager" decoding="async" />
  </div>
);

export default NightLogo;