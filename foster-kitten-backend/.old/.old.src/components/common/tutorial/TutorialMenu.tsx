/**
 * File: TutorialMenu.tsx
 * Path: src/components/common/tutorial
 */

// src/components/common/tutorial/TutorialMenu.tsx
import React from 'react';
import { BookOpen } from 'lucide-react';

interface TutorialMenuProps {
  topics: {
    id: string;
    title: string;
  }[];
  onSelectTopic: (topicId: string) => void;
}

const TutorialMenu: React.FC<TutorialMenuProps> = ({ topics, onSelectTopic }) => {
  return (
    <div className="p-2">
      <div className="p-2 mb-2 border-b border-purple-100">
        <h3 className="font-medium text-purple-700 flex items-center">
          <BookOpen className="h-4 w-4 mr-2" />
          Help & Tutorials
        </h3>
      </div>
      <ul className="space-y-1">
        {topics.map((topic) => (
          <li key={topic.id}>
            <button
              onClick={() => onSelectTopic(topic.id)}
              className="w-full text-left px-3 py-2 rounded-md text-gray-700 hover:bg-purple-50 transition-colors text-sm"
            >
              {topic.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TutorialMenu;