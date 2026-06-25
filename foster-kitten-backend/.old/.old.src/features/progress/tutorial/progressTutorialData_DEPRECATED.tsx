/**
 * File: progressTutorialData_DEPRECATED.tsx
 * Path: src/features/progress/tutorial
 */

// src/features/progress/tutorial/progressTutorialData.tsx
import React, { ReactNode } from 'react';
import { 
  Scale, 
  FileText, 
  Cat, 
  Edit2, 
  BarChart2,
  Info,
  Thermometer
} from 'lucide-react';
import type { TutorialStep } from '@/components/common/tutorial/TutorialContent';

// Define the tutorial topics available in the progress feature
export const progressTutorialTopics = [
  {
    id: 'add-kitten',
    title: 'Adding a new kitten'
  },
  {
    id: 'weight-entry',
    title: 'Recording weight'
  },
  {
    id: 'stool-entry',
    title: 'Recording stool data'
  },
  {
    id: 'uri-entry',
    title: 'Recording URI symptoms'
  },
  {
    id: 'editing-entries',
    title: 'Editing or deleting entries'
  },
  {
    id: 'reading-data',
    title: 'Understanding the data'
  }
];

// Define interface for the tutorial content map
interface TutorialMap {
  [key: string]: TutorialStep;
}

// Create the tutorial content for each topic
export const progressTutorials: TutorialMap = {
  'add-kitten': {
    title: 'Adding a New Kitten',
    icon: <Cat className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>To add a new kitten to your records:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Click the "<span className="font-medium">Select Kitten</span>" button at the top of the screen</li>
          <li>In the dropdown, click "<span className="font-medium">+ New</span>"</li>
          <li>Fill out the kitten's details on the form</li>
          <li>Click "<span className="font-medium">Save</span>" to create the kitten's record</li>
        </ol>
        <p className="italic text-amber-600">Tip: Make sure to enter an accurate birth date, as this is used to calculate age-based metrics.</p>
      </div>
    )
  },
  
  'weight-entry': {
    title: 'Recording Weight Data',
    icon: <Scale className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>To track your kitten's growth:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Make sure a kitten is selected at the top of the screen</li>
          <li>Ensure you're on the "<span className="font-medium">Weight</span>" tab</li>
          <li>Click the "<span className="font-medium">Add Entry</span>" button</li>
          <li>Enter the weight measurement in ounces</li>
          <li>Verify the date and time are correct</li>
          <li>Add any notes if needed</li>
          <li>Click "<span className="font-medium">Done</span>" to save the entry</li>
        </ol>
        <p className="italic text-amber-600">Tip: Regular weight measurements (ideally daily for young kittens) help track growth patterns accurately.</p>
      </div>
    )
  },
  
  'stool-entry': {
    title: 'Recording Stool Data',
    icon: <FileText className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>To track your kitten's digestive health:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Make sure a kitten is selected at the top of the screen</li>
          <li>Switch to the "<span className="font-medium">Stool</span>" tab</li>
          <li>Click the "<span className="font-medium">Add Entry</span>" button</li>
          <li>Select the appropriate consistency, color, and quantity</li>
          <li>Verify the date and time are correct</li>
          <li>Add any additional observations if needed</li>
          <li>Click "<span className="font-medium">Done</span>" to save the entry</li>
        </ol>
        <p className="italic text-amber-600">Tip: Green-highlighted indicators show healthy values, while amber indicators suggest monitoring may be needed.</p>
      </div>
    )
  },

  'uri-entry': {
    title: 'Recording URI Symptoms',
    icon: <Thermometer className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>To track your kitten's upper respiratory infection symptoms:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Make sure a kitten is selected at the top of the screen</li>
          <li>Switch to the "<span className="font-medium">URI</span>" tab</li>
          <li>Click the "<span className="font-medium">Add Entry</span>" button</li>
          <li>Select relevant symptoms by clicking "<span className="font-medium">Add Symptom</span>"</li>
          <li>For each symptom, select the appropriate severity level</li>
          <li>Add any notes about individual symptoms if needed</li>
          <li>Verify the date and time are correct</li>
          <li>Click "<span className="font-medium">Done</span>" to save the entry</li>
        </ol>
        <p className="italic text-amber-600">Tip: The system will automatically calculate the overall severity and provide care recommendations based on symptoms.</p>
      </div>
    )
  },
  
  'editing-entries': {
    title: 'Editing or Deleting Entries',
    icon: <Edit2 className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>To edit or delete an existing entry:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Find the entry you want to modify in the list</li>
          <li>Click the <Edit2 className="h-4 w-4 inline" /> icon to edit the entry</li>
          <li>Make your changes to the data</li>
          <li>Click "<span className="font-medium">Done</span>" to save your changes</li>
          <li>To delete an entry, click "<span className="font-medium">Delete</span>" at the bottom of the expanded entry</li>
          <li>Confirm the deletion when prompted</li>
        </ol>
        <p className="italic text-amber-600">Tip: Entries are automatically sorted by date, with the most recent entries appearing at the top.</p>
      </div>
    )
  },
  
  'reading-data': {
    title: 'Understanding the Data',
    icon: <BarChart2 className="h-8 w-8" />,
    content: (
      <div className="space-y-4">
        <p>How to interpret your kitten's health data:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Weight entries:</strong> Show the weight measurement with color-coded indicators for growth trends.</li>
          <li><strong>Stool entries:</strong> Display the consistency and color with indicators to show healthy values.</li>
          <li><strong>URI entries:</strong> Show symptoms and their severity levels with an overall assessment.</li>
          <li><strong>Green indicators:</strong> Represent healthy values or positive growth.</li>
          <li><strong>Amber indicators:</strong> Suggest monitoring may be needed or values are outside normal ranges.</li>
          <li><strong>Red indicators:</strong> May indicate a need for veterinary attention, especially for URI symptoms.</li>
        </ul>
        <p>For more detailed analysis, visit the Analytics page where you can view growth charts and health trends over time.</p>
        <p className="italic text-amber-600">Tip: Consult with your veterinarian if you notice consistently abnormal values or concerning trends.</p>
      </div>
    )
  }
};