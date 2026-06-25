/**
 * File: Logo.tsx
 * Path: src/components/common/layout
 */

//src/components/common/layout/Logo.tsx
import React from 'react';
import LogoDay from "@/assets/images/FosterKittenLogo.svg?react";

const LogoComponent: React.FC = () => (
  <div className="w-24 mx-auto" style={{ maxWidth: '100px' }}>
    <LogoDay width="100%" height="100%" />
  </div>
);

export default LogoComponent;