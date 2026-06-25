/**
 * File: TreatmentProtocolsSection.tsx
 * Path: src/features/patient-records/components/sections
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardActions, Typography } from "@mui/material";
import { Button, TextField } from "@mui/material";
import { Plus, X, FileText, ClipboardList } from "lucide-react";
import { Chip } from '@mui/material';
import { ThemedSection } from './ThemedSection';
import { getSectionClasses } from '@/lib/theme';
import { useTreatmentProtocols } from '@/features/patient-records/hooks/useTreatmentProtocols';

interface TreatmentProtocolsSectionProps {
  patientId: string;
  className?: string;
}

export const TreatmentProtocolsSection: React.FC<TreatmentProtocolsSectionProps> = ({ patientId, className }) => {
  const sectionType = 'treatment';
  const sectionClasses = getSectionClasses(sectionType);

  const [isAdding, setIsAdding] = useState(false);
  const [newProtocol, setNewProtocol] = useState({ 
    name: '', 
    description: '', 
    instructions: '', 
    duration: '', 
    frequency: '' 
  });

  // This hook would need to be implemented - simplified version for now
  const { 
    protocols = [],
    addProtocol,
    removeProtocol,
    isLoading
  } = useTreatmentProtocols(patientId);

  const handleAddProtocol = async () => {
    if (newProtocol.name.trim()) {
      await addProtocol(newProtocol);
      setNewProtocol({ name: '', description: '', instructions: '', duration: '', frequency: '' });
      setIsAdding(false);
    }
  };

  const handleRemoveProtocol = async (id: string) => {
    await removeProtocol(id);
  };

  const renderCollapsedContent = () => (
    <div className={`text-sm ${sectionClasses.text}`}>
      <span className="font-semibold">{protocols.length} treatment protocols</span>
    </div>
  );

  const renderHeaderContent = () => null;

  return (
    <ThemedSection
      title="Treatment Protocols"
      sectionType="treatment"
      icon={<ClipboardList className="h-5 w-5" />}
      isEditing={false}
      className={className}
      collapsedContent={renderCollapsedContent()}
      headerContent={renderHeaderContent()}
    >
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Current Treatment Protocols</h3>
          <Button 
            onClick={() => setIsAdding(true)} 
            size="small"
            variant="contained"
            startIcon={<Plus className="h-4 w-4" />}
            sx={{
              bgcolor: '#7c3aed',
              '&:hover': {
                bgcolor: '#6d28d9'
              },
              whiteSpace: 'nowrap'
            }}
          >
            Add Protocol
          </Button>
        </div>

        {isAdding && (
          <Card 
            variant="outlined"
            sx={{
              border: '1px dashed #d1d5db',
              bgcolor: '#f9fafb80'
            }}
          >
            <CardHeader sx={{ pb: 1 }}>
              <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                Add New Treatment Protocol
              </Typography>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Protocol Name *
                  </label>
                  <TextField
                    value={newProtocol.name}
                    onChange={(e) => setNewProtocol(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter protocol name"
                    fullWidth
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <TextField
                    value={newProtocol.description}
                    onChange={(e) => setNewProtocol(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the protocol"
                    fullWidth
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <TextField
                    value={newProtocol.instructions}
                    onChange={(e) => setNewProtocol(prev => ({ ...prev, instructions: e.target.value }))}
                    placeholder="Detailed instructions for the treatment"
                    fullWidth
                    multiline
                    rows={3}
                    size="small"
                    variant="outlined"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                    <TextField
                      value={newProtocol.duration}
                      onChange={(e) => setNewProtocol(prev => ({ ...prev, duration: e.target.value }))}
                      placeholder="e.g. 7 days, 2 weeks"
                      fullWidth
                      size="small"
                      variant="outlined"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                    <TextField
                      value={newProtocol.frequency}
                      onChange={(e) => setNewProtocol(prev => ({ ...prev, frequency: e.target.value }))}
                      placeholder="e.g. Daily, Twice daily"
                      fullWidth
                      size="small"
                      variant="outlined"
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end space-x-2">
                  <Button 
                    variant="outlined"
                    size="small" 
                    onClick={() => {
                      setIsAdding(false);
                      setNewProtocol({ name: '', description: '', instructions: '', duration: '', frequency: '' });
                    }}
                    sx={{
                      borderColor: '#d1d5db',
                      color: 'text.secondary',
                      '&:hover': {
                        borderColor: '#9ca3af',
                        bgcolor: '#f9fafb'
                      }
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddProtocol} 
                    size="small"
                    variant="contained"
                    disabled={!newProtocol.name.trim()}
                    sx={{
                      bgcolor: '#7c3aed',
                      '&:hover': {
                        bgcolor: '#6d28d9'
                      },
                      '&:disabled': {
                        bgcolor: '#d1d5db',
                        color: '#9ca3af'
                      }
                    }}
                  >
                    Save Protocol
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {protocols.length > 0 ? (
          <div className="grid gap-4">
            {protocols.map((protocol) => (
              <Card key={protocol.id} sx={{ bgcolor: 'white' }}>
                <CardHeader sx={{ pb: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: '1.125rem' }}>
                    {protocol.name}
                  </Typography>
                  {protocol.description && (
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                      {protocol.description}
                    </Typography>
                  )}
                </CardHeader>
                <CardContent>
                  {protocol.instructions && (
                    <div className="mb-3">
                      <h4 className="font-medium text-sm text-gray-600 mb-1">Instructions</h4>
                      <p className="text-sm text-gray-800">{protocol.instructions}</p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-4">
                    {protocol.duration && (
                      <div>
                        <h4 className="font-medium text-xs text-gray-600">Duration</h4>
                        <p className="text-sm">{protocol.duration}</p>
                      </div>
                    )}
                    {protocol.frequency && (
                      <div>
                        <h4 className="font-medium text-xs text-gray-600">Frequency</h4>
                        <p className="text-sm">{protocol.frequency}</p>
                      </div>
                    )}
                    {protocol.startDate && (
                      <div>
                        <h4 className="font-medium text-xs text-gray-600">Started</h4>
                        <p className="text-sm">{new Date(protocol.startDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardActions sx={{ pt: 0, justifyContent: 'flex-end' }}>
                  <Button 
                    variant="text" 
                    size="small" 
                    onClick={() => handleRemoveProtocol(protocol.id)}
                    startIcon={<X className="h-4 w-4" />}
                    sx={{
                      color: '#9ca3af',
                      '&:hover': {
                        color: '#ef4444',
                        bgcolor: 'transparent'
                      }
                    }}
                  >
                    Remove
                  </Button>
                </CardActions>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 border border-dashed border-gray-300 rounded-lg bg-gray-50">
            <ClipboardList className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No treatment protocols added yet</p>
            <Button 
              onClick={() => setIsAdding(true)} 
              variant="outlined" 
              size="small"
              sx={{
                mt: 1,
                borderColor: '#d1d5db',
                color: 'text.secondary',
                '&:hover': {
                  borderColor: '#9ca3af',
                  bgcolor: '#f9fafb'
                }
              }}
            >
              Add Protocol
            </Button>
          </div>
        )}
      </div>
    </ThemedSection>
  );
};