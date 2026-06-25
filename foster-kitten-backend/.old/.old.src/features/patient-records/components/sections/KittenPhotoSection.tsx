/**
 * File: KittenPhotoSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState, useEffect } from 'react';
import { usePhotoEditor } from '@/features/patient-records/components/sections/kitten-photo/usePhotoEditor';
import type { KittenPhotoSectionProps } from '@/features/patient-records/components/sections/kitten-photo/types';
import { createISO8601Date } from '@/domain/shared/DateType';
import { getAuth } from 'firebase/auth';

// Import shadcn UI components
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

// Import Lucide icons
import { 
  Upload, 
  X, 
  Trash2,
  CheckCircle, 
  Image, 
  ImageOff, 
  RotateCcw, 
  AlertTriangle, 
  ChevronDown, 
  ChevronRight, 
  Pencil,
  Camera as CameraIcon
} from 'lucide-react';

export const KittenPhotoSection: React.FC<KittenPhotoSectionProps> = ({
  patient,
  isUploading,
  onPhotoUpdate,
  onPhotoDelete,
  onRefreshRequest,
  theme = 'indigo',
  defaultExpanded = true,
  className = ''
}) => {
  // State for Collapsible
  const [isOpen, setIsOpen] = useState(defaultExpanded);
  
  // Authentication check state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Check authentication status on mount
  useEffect(() => {
    const auth = getAuth();
    const checkAuth = () => {
      setIsAuthenticated(!!auth.currentUser);
    };
    
    checkAuth();
    
    // Listen for auth state changes
    const unsubscribe = auth.onAuthStateChanged(user => {
      setIsAuthenticated(!!user);
    });
    
    return () => unsubscribe();
  }, []);
  
  const {
    // State
    isEditing,
    setIsEditing,
    scale,
    position,
    adjustmentsLoaded,
    isImageLoaded,
    imageError,
    isDragging,
    
    // Local patient state 
    localPatient,
    
    // Local photo state
    localPhotoUrl,
    photoDeleted,
    pendingOperation,
    resetOperationState,
    
    // Refs
    fileInputRef,
    containerRef,
    
    // Handlers
    handleDoneEditing,
    handleFileSelect,
    handleDeletePhoto,
    handleImageLoaded,
    handleImageError,
    handleMouseDown,
    handleMouseMove,
    handleDragEnd,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleScaleChange,
    handleScaleChangeEnd,
    handleUploadClick
  } = usePhotoEditor({
    patient,
    isUploading,
    onPhotoUpdate,
    onPhotoDelete,
    onRefreshRequest,
    defaultExpanded
  });

  // Create a properly typed patient object for collapsed content
  const collapsedPatient = {...localPatient};
  
  // Only modify the photo property if we have a local state to apply
  if (photoDeleted) {
    collapsedPatient.photo = undefined;
  } else if (localPhotoUrl && localPatient.photo) {
    // If we have an existing photo, just update the URL
    collapsedPatient.photo = {
      ...localPatient.photo,
      url: localPhotoUrl
    };
  } else if (localPhotoUrl) {
    // If there was no existing photo, create a new photo object with all required properties
    // Use the createISO8601Date utility to generate the proper ISO8601Date type
    const isoDate = createISO8601Date(new Date());
    
    collapsedPatient.photo = {
      url: localPhotoUrl,
      path: '',
      uploadedAt: isoDate,
      adjustments: {
        scale: scale,
        position: position
      }
    };
  }

  // Handle cancel button click during pending operations (kept for potential future use)
  const handleCancelOperation = () => {
    resetOperationState();
  };
  
  // Determine if there's a loading state
  const isLoading = isUploading || pendingOperation !== 'none';

  // Content to show when collapsed
  const renderCollapsedContent = () => (
    <div className="flex items-center space-x-2 py-0.5">
      {collapsedPatient.photo?.url && !photoDeleted ? (
        <Avatar className="h-6 w-6 border border-indigo-300">
          <AvatarImage 
            src={collapsedPatient.photo.url} 
            alt={`${collapsedPatient.name}'s photo`}
            style={{
              objectFit: 'cover',
              transform: `scale(${scale}) translate(${
                -(position.x - 50)/scale
              }%, ${
                -(position.y - 50)/scale
              }%)`,
            }}
          />
          <AvatarFallback className="text-xs">
            {imageError ? <AlertTriangle className="h-3 w-3 text-amber-500" /> : collapsedPatient.name.charAt(0)}
          </AvatarFallback>
        </Avatar>
      ) : (
        <Avatar className="h-6 w-6 bg-indigo-50">
          <AvatarFallback><Image className="h-3 w-3 text-indigo-400" /></AvatarFallback>
        </Avatar>
      )}
      <span className="text-sm text-indigo-700">
        {collapsedPatient.photo?.url && !photoDeleted 
          ? (imageError ? "Photo unavailable" : "Photo available") 
          : "No photo"}
      </span>
    </div>
  );

  return (
    <div ref={containerRef} className="w-full">
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full rounded-lg border-2 border-indigo-300 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 via-indigo-100 to-violet-100 border-b border-indigo-200">
          <div className="flex items-center gap-2">
            <CameraIcon className="h-5 w-5 text-indigo-600" />
            <h3 className="text-lg font-medium text-indigo-800">Kitten Photo</h3>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1 text-indigo-700 hover:bg-indigo-100/50"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? (
                <X className="h-5 w-5" />
              ) : (
                <Pencil className="h-5 w-5" />
              )}
            </Button>
            
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="p-1 text-indigo-700 hover:bg-indigo-100/50">
                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>
        
        {/* Display collapsed content if the section is closed */}
        {!isOpen && (
          <div className="px-4 pb-4 pt-0">
            {renderCollapsedContent()}
          </div>
        )}
        
        <CollapsibleContent>
          <div className="bg-gradient-to-b from-indigo-50/30 to-white p-4">
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
        />


        {/* Content container with responsive padding */}
        <Card className="border border-indigo-200 shadow-sm">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-center space-y-4 sm:space-y-6 w-full">
              {!isAuthenticated && (
                <Alert variant="default" className="border-2 border-violet-200 bg-gradient-to-r from-indigo-50/70 to-violet-50/70 text-indigo-800">
                  <AlertTriangle className="h-4 w-4 text-violet-600" />
                  <AlertTitle>Authentication Required</AlertTitle>
                  <AlertDescription>
                    Please sign in to manage kitten photos
                  </AlertDescription>
                </Alert>
              )}
              
              {/* Photo display in a centered container with min-height to prevent layout shifts */}
              <div className="w-full flex justify-center min-h-[10rem] sm:min-h-[12rem] transition-all duration-300">
                <div 
                  className={`relative w-32 md:w-40 h-32 md:h-40 rounded-full overflow-hidden 
                    border-4 ${isDragging ? 'border-violet-400' : 'border-indigo-300'} 
                    ${isEditing && localPhotoUrl && !imageError ? 'cursor-move' : ''}
                    transition-all duration-300`}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleDragEnd}
                  onMouseLeave={handleDragEnd}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  {/* Photo or placeholder */}
                  {localPhotoUrl && !photoDeleted ? (
                    <>
                      <img
                        src={localPhotoUrl}
                        alt={`${patient.name}'s photo`}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${imageError ? 'hidden' : ''}`}
                        style={{
                          transform: `scale(${scale}) translate(${
                            -(position.x - 50)/scale
                          }%, ${
                            -(position.y - 50)/scale
                          }%)`,
                          transformOrigin: 'center',
                          willChange: 'transform',
                          transition: isDragging ? 'none' : 'transform 0.05s ease-out',
                        }}
                        draggable="false"
                        referrerPolicy="no-referrer"
                        onLoad={handleImageLoaded}
                        onError={handleImageError}
                      />
                      
                      {/* Loading state */}
                      {!isImageLoaded && !imageError && (
                        <div className="absolute inset-0 flex items-center justify-center bg-muted">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                      )}
                      
                      {/* Error state */}
                      {imageError && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
                          <ImageOff className="h-8 w-8 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">Photo unavailable</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Image className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                  )}
                  
                  {/* Error message overlay */}
                  {imageError && (
                    <div className="absolute bottom-0 left-0 right-0 bg-destructive/10 p-3 text-center">
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => {
                          // Force refresh both the auth token and try a new approach to loading
                          const auth = getAuth();
                          if (auth.currentUser) {
                            auth.currentUser.getIdToken(true)
                              .then(() => {
                                handleImageLoaded();
                                if (onRefreshRequest) {
                                  onRefreshRequest(patient.id);
                                }
                              })
                              .catch(console.error);
                          }
                        }}
                        className="w-full"
                      >
                        <RotateCcw className="h-3 w-3 mr-1" /> Reload Photo
                      </Button>
                    </div>
                  )}
                </div>
              </div>


              {/* Collapsible container with smooth height transition */}
              <div className={`w-full overflow-hidden transition-all duration-500 ease-in-out ${isEditing ? 'h-[140px] sm:h-[160px]' : 'h-0'}`}>
                <div className="w-full space-y-4 transition-opacity duration-300">
                  {/* Zoom slider - Only show if photo is available and not errored */}
                  {localPhotoUrl && !photoDeleted && !imageError && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">Zoom</span>
                        <span className="text-xs text-muted-foreground">{Math.round(scale * 100)}%</span>
                      </div>
                      <Slider
                        value={[scale]}
                        min={1}
                        max={3}
                        step={0.05}
                        onValueChange={(value) => handleScaleChange({ target: { value: value[0] } } as any)}
                        onValueCommit={handleScaleChangeEnd}
                        disabled={isLoading}
                      />
                      <p className="text-xs text-center text-muted-foreground mt-1">
                        {localPhotoUrl && !photoDeleted && !imageError && "Drag photo to position"}
                      </p>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <Button
                      onClick={handleUploadClick}
                      disabled={isLoading}
                      variant="outline"
                      className="flex items-center justify-center"
                      aria-label="Upload photo"
                    >
                      <Upload className="w-4 h-4" />
                    </Button>
                    
                    {localPhotoUrl && !photoDeleted ? (
                      <Button
                        onClick={handleDeletePhoto}
                        disabled={isLoading}
                        variant="ghost"
                        size="icon"
                        className="flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    ) : (
                      <div className="hidden sm:block"></div>
                    )}
                    
                    <Button
                      onClick={handleDoneEditing}
                      disabled={isLoading}
                      className="flex items-center bg-purple-500 hover:bg-purple-600 text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Done
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Hidden loading indicator - no visible UI */}
              <div className="hidden">
                {isLoading && (
                  <div className="invisible">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  </div>
                )}
              </div>
              
              {/* Show error alert */}
              {imageError && (
                <Alert variant="destructive" className="mt-2 border-2 border-red-200 bg-red-50/50">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <AlertTitle className="text-red-700">Unable to load photo</AlertTitle>
                  <AlertDescription className="text-red-600">
                    <ul className="list-disc pl-5 text-sm mt-1">
                      <li>Ensure you're signed in</li>
                      <li>Check your internet connection</li>
                      <li>The photo might have been deleted</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default KittenPhotoSection;