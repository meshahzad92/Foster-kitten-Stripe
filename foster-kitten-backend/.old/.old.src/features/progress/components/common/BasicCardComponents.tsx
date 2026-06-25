/**
 * File: BasicCardComponents.tsx
 * Path: src/features/progress/components/common
 */

import React from 'react';
import { Card as ShadcnCard, CardHeader as ShadcnCardHeader, CardContent as ShadcnCardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Card = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <ShadcnCard className={cn("overflow-visible", className)}>
    {children}
  </ShadcnCard>
);

export const CardHeader = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <ShadcnCardHeader className={cn("py-3 px-4", className)}>
    {children}
  </ShadcnCardHeader>
);

export const CardContent = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <ShadcnCardContent className={cn("p-4", className)}>
    {children}
  </ShadcnCardContent>
);

Card.displayName = 'Card';
CardHeader.displayName = 'CardHeader';
CardContent.displayName = 'CardContent';