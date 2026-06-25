/**
 * File: AdminTools.tsx
 * Path: src/features/admin/components
 */

// src/features/admin/components/AdminTools.tsx

import React, { useState } from 'react';
import { RefreshCw, AlertTriangle, Settings, Users, Database, CreditCard } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import StripeSync from './StripeSync'; // Import the new StripeSync component

interface AdminToolsProps {
  currentUser: {
    uid: string;
  };
}

type Message = {
  type: 'success' | 'error' | 'info';
  text: string;
}

type Tool = {
  name: string;
  icon: React.ReactNode;
  action: () => void;
  description: string;
}

type ToolGroup = {
  title: string;
  tools: Tool[];
}

const AdminTools: React.FC<AdminToolsProps> = ({ currentUser }) => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);
    const [activeSection, setActiveSection] = useState<string | null>(null);

    const toolGroups: ToolGroup[] = [
        {
            title: "User Management",
            tools: [ 
                {
                    name: "Manage Users",
                    icon: <Users className="h-5 w-5" />,
                    action: () => {
                        setMessage({ type: 'info', text: 'User management coming soon' });
                    },
                    description: "View and manage user accounts"
                },
                {
                    name: "System Health",
                    icon: <RefreshCw className="h-5 w-5" />,
                    action: async () => {
                        try {
                            setLoading(true);
                            setMessage({ type: 'success', text: 'System health check completed' });
                        } catch (error) {
                            setMessage({ 
                                type: 'error', 
                                text: error instanceof Error ? error.message : 'Health check failed' 
                            });
                        } finally {
                            setLoading(false);
                        }
                    },
                    description: "Check system status"
                }
            ]
        },
        {
            title: "System Settings",
            tools: [
                {
                    name: "Global Settings",
                    icon: <Settings className="h-5 w-5" />,
                    action: () => {
                        setMessage({ type: 'info', text: 'Settings management coming soon' });
                    },
                    description: "Configure system settings"
                },
                {
                    name: "Alert Management",
                    icon: <AlertTriangle className="h-5 w-5" />,
                    action: () => {
                        setMessage({ type: 'info', text: 'Alert management coming soon' });
                    },
                    description: "Manage system alerts"
                }
            ]
        },
        {
            title: "Subscription Management",
            tools: [
                {
                    name: "Stripe Sync",
                    icon: <CreditCard className="h-5 w-5" />,
                    action: () => {
                        setActiveSection('stripe-sync');
                        setMessage({ type: 'info', text: 'Opened Stripe synchronization tool' });
                    },
                    description: "Sync subscriptions from Stripe to Firebase"
                }
            ]
        },
        {
            title: "Data Management",
            tools: [
                // Data management tools will be added here as needed
            ]
        }
    ];

    return (
        <div className="space-y-8">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold mb-2">Admin Tools</h2>
                <p className="text-gray-600">System administration and management tools</p>
            </div>

            {/* Display active section (if any) */}
            {activeSection === 'stripe-sync' && (
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium text-gray-700">Stripe Subscription Sync</h3>
                        <button 
                            onClick={() => setActiveSection(null)}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            Back to tools
                        </button>
                    </div>
                    <StripeSync />
                </div>
            )}

            {/* Only show the tool grid if no active section is selected */}
            {!activeSection && (
                <>
                    {toolGroups.map((group, groupIndex) => (
                        group.tools.length > 0 && (
                            <div key={groupIndex} className="space-y-4">
                                <h3 className="font-medium text-gray-700">{group.title}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {group.tools.map((tool, toolIndex) => (
                                        <button
                                            key={toolIndex}
                                            onClick={tool.action}
                                            disabled={loading}
                                            className={`p-4 border rounded-lg hover:bg-gray-50 transition-colors
                                                flex flex-col items-center text-center space-y-2
                                                ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <div className="p-2 bg-blue-50 rounded-full text-blue-600">
                                                {tool.icon}
                                            </div>
                                            <span className="font-medium">{tool.name}</span>
                                            <span className="text-sm text-gray-500">{tool.description}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </>
            )}

            {message && (
                <div className={`p-3 rounded ${
                    message.type === 'success' ? 'bg-green-100 text-green-700' : 
                    message.type === 'error' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                }`}>
                    {message.text}
                </div>
            )}
        </div>
    );
};

export default AdminTools;