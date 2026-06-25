/**
 * File: KittenNewsWidget.tsx
 * Path: src/features/patient-records/components
 */

import React, { useState, useMemo } from 'react';
import { useNotifications } from '@/features/analytics/hooks/useNotifications';
import { RuleEvaluation } from '@/features/analytics/rules/types';
import { formatDate } from '@/utils/dates/dateUtils';

// Import shadcn UI components
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from "@/components/ui/tabs";
import {
  Alert,
  AlertTitle,
  AlertDescription
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  AlertTriangle, 
  Info, 
  Scale, 
  Droplet, 
  Activity,
  Sparkles,
  AlertCircle,
  Bell,
  Calendar
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface KittenNewsWidgetProps {
  maxHeight?: number;
  className?: string;
}

export const KittenNewsWidget: React.FC<KittenNewsWidgetProps> = ({ 
  maxHeight = 400,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'weight' | 'stool' | 'uri'>('weight');
  const { isLoading, error, notifications, patients } = useNotifications();
  
  // Count notifications for badge display
  const notificationCounts = useMemo(() => ({
    weight: notifications.weight.length,
    stool: notifications.stool.length,
    uri: notifications.uri.length,
    total: notifications.weight.length + notifications.stool.length + notifications.uri.length
  }), [notifications]);
  
  // Function to get notification icon based on context and severity
  const getNotificationIcon = (notification: RuleEvaluation) => {
    const { context, severity } = notification;
    
    if (severity === 'error') {
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    }
    
    if (context === 'weight') {
      return <Scale className="h-5 w-5 text-amber-500" />;
    } else if (context === 'stool') {
      return <Droplet className="h-5 w-5 text-emerald-500" />;
    } else if (context === 'uri') {
      return <Activity className="h-5 w-5 text-blue-500" />;
    }
    
    return <Info className="h-5 w-5 text-gray-500" />;
  };
  
  const getNotificationColor = (context: string, severity: string) => {
    if (severity === 'error') {
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        text: 'text-red-800'
      };
    }
    
    if (context === 'weight') {
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-800'
      };
    } else if (context === 'stool') {
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-800'
      };
    } else if (context === 'uri') {
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-800'
      };
    }
    
    return {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-800'
    };
  };
  
  // Function to render notifications for a specific context
  const renderNotifications = (contextNotifications: RuleEvaluation[]) => {
    if (!contextNotifications || contextNotifications.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-center py-8 text-gray-500">
          <Sparkles className="h-12 w-12 mb-2 text-gray-300" />
          <div className="text-lg font-medium">All Clear!</div>
          <p className="text-sm">No notifications for this category.</p>
        </div>
      );
    }
    
    return (
      <div className="space-y-3">
        {contextNotifications.map((notification, index) => {
          const colors = getNotificationColor(notification.context, notification.severity);
          
          // Safely access patient name with proper null checking and type guards
          let patientName = 'Unknown';
          if (notification.metadata) {
            if ('patientName' in notification.metadata && notification.metadata.patientName) {
              patientName = String(notification.metadata.patientName);
            } else if ('patientId' in notification.metadata && notification.metadata.patientId) {
              const patientId = String(notification.metadata.patientId);
              const patient = patients.find(p => p.id.toString() === patientId);
              patientName = patient?.name || 'Unknown';
            }
          }
          
          return (
            <Alert 
              key={`${notification.ruleId}-${index}`}
              className={`${colors.bg} ${colors.border} ${colors.text}`}
            >
              <div className="flex items-center">
                {getNotificationIcon(notification)}
                <div className="ml-3 w-full">
                  <div className="flex justify-between items-start">
                    <AlertTitle className="font-medium">{patientName}</AlertTitle>
                    {notification.metadata && (
                      <div className="text-xs flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {(() => {
                          let dateValue: string | Date | null = null;
                          
                          if (notification.context === 'weight' && 
                              'lastWeightDate' in notification.metadata && 
                              notification.metadata.lastWeightDate) {
                            dateValue = String(notification.metadata.lastWeightDate);
                          } else if (notification.context === 'stool' && 
                                    'lastStoolDate' in notification.metadata && 
                                    notification.metadata.lastStoolDate) {
                            dateValue = String(notification.metadata.lastStoolDate);
                          } else if (notification.context === 'uri' && 
                                    'lastUriDate' in notification.metadata && 
                                    notification.metadata.lastUriDate) {
                            dateValue = String(notification.metadata.lastUriDate);
                          }
                          
                          return dateValue ? formatDate(new Date(dateValue), {
                            month: 'short',
                            day: 'numeric'
                          }) : 'N/A';
                        })()}
                      </div>
                    )}
                  </div>
                  <AlertDescription>
                    {notification.message || 'No details available'}
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          );
        })}
      </div>
    );
  };
  
  return (
    <Card className={`border shadow-md ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center">
            <Bell className="h-5 w-5 mr-2 text-purple-500" />
            Kitten News
            {notificationCounts.total > 0 && (
              <Badge className="ml-2 bg-purple-100 text-purple-800 hover:bg-purple-200">
                {notificationCounts.total}
              </Badge>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Error loading notifications: {error.message}
            </AlertDescription>
          </Alert>
        ) : (
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'weight' | 'stool' | 'uri')}>
            <TabsList className="w-full bg-gray-100">
              <TabsTrigger value="weight" className="flex-1 relative">
                <Scale className="h-4 w-4 mr-1.5" />
                <span>Weight</span>
                {notificationCounts.weight > 0 && (
                  <Badge className="ml-1.5 text-xs h-5 min-w-5 p-0 flex items-center justify-center bg-amber-100 text-amber-800">
                    {notificationCounts.weight}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="stool" className="flex-1 relative">
                <Droplet className="h-4 w-4 mr-1.5" />
                <span>Stool</span>
                {notificationCounts.stool > 0 && (
                  <Badge className="ml-1.5 text-xs h-5 min-w-5 p-0 flex items-center justify-center bg-emerald-100 text-emerald-800">
                    {notificationCounts.stool}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="uri" className="flex-1 relative">
                <Activity className="h-4 w-4 mr-1.5" />
                <span>URI</span>
                {notificationCounts.uri > 0 && (
                  <Badge className="ml-1.5 text-xs h-5 min-w-5 p-0 flex items-center justify-center bg-blue-100 text-blue-800">
                    {notificationCounts.uri}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
            
            <ScrollArea className="w-full" style={{ maxHeight: `${maxHeight - 120}px` }}>
              <div className="pt-3 pb-1">
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : (
                  <>
                    <TabsContent value="weight" className="mt-0">
                      {renderNotifications(notifications.weight)}
                    </TabsContent>
                    <TabsContent value="stool" className="mt-0">
                      {renderNotifications(notifications.stool)}
                    </TabsContent>
                    <TabsContent value="uri" className="mt-0">
                      {renderNotifications(notifications.uri)}
                    </TabsContent>
                  </>
                )}
              </div>
            </ScrollArea>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};