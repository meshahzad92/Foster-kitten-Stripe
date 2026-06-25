/**
 * File: LandingPageLogo.tsx
 * Path: src/components/logos
 */

// src/components/logos/LandingPageLogo.tsx
import React from 'react';
import LandingPageLogoSvg from "@/assets/images/FosterKittenLogo.svg";

const LandingPageLogo: React.FC = () => (
  <div className="mx-auto">
    <img src={LandingPageLogoSvg} alt="Foster Kitten Logo" className="w-full h-full" />
  </div>
);

export default LandingPageLogo;