/**
 * File: SaveStatus.tsx
 * Path: src/components/common/ui
 */

import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";

interface SaveStatusProps {
  status: 'idle' | 'saving' | 'saved' | 'error';
  className?: string;
}

export const SaveStatus: React.FC<SaveStatusProps> = ({ status, className }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === 'saving') {
      setProgress(0);
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(timer);
            return 90;
          }
          return prev + 10;
        });
      }, 300);
      
      return () => clearInterval(timer);
    } else if (status === 'saved') {
      setProgress(100);
    }
  }, [status]);

  return (
    <div
      className={cn("flex items-center justify-end space-x-2", className)}
      role="status"
      aria-live="polite"
    >
      {status === 'saving' && (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          <Progress value={progress} className="w-24 h-2" />
        </>
      )}
      {status === 'saved' && (
        <span className="flex items-center text-sm text-green-600">
          <CheckCircle className="h-4 w-4 mr-1" />
          Saved
        </span>
      )}
      {status === 'error' && (
        <span className="flex items-center text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 mr-1" />
          Error saving
        </span>
      )}
      {/* Don't render anything for idle state */}
    </div>
  );
};

export default SaveStatus;