/**
 * File: ConnectButton.tsx
 * Path: src/features/home/components
 */

import React from 'react';
import { MailboxIcon } from 'lucide-react';

const ConnectButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fixed bottom-6 right-6 p-4 bg-green-50 hover:bg-green-100 
               text-green-600 rounded-full shadow-lg transition-colors 
               flex items-center gap-2"
    title="Connect with us"
  >
    <MailboxIcon className="h-6 w-6" />
    <span className="hidden md:inline"></span>
  </button>
);

export default ConnectButton;