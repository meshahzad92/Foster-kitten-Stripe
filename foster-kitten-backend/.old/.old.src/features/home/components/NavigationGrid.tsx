/**
 * File: NavigationGrid.tsx
 * Path: src/features/home/components
 */

import React from 'react';
import { BookHeart, Eye, CassetteTape, Library } from 'lucide-react';

const NavCard = ({ title, description, onClick, icon, colors }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center p-6 bg-white hover:bg-opacity-90 
               rounded-xl shadow-sm transition-all hover:shadow-md w-full aspect-square
               border border-gray-200"
    style={{
      backgroundColor: colors.bgColor,
    }}
  >
    <div className={`p-3 rounded-xl mb-2`} style={{ backgroundColor: colors.iconBgColor }}>
      {React.cloneElement(icon, { 
        className: "h-8 w-8",
        color: colors.iconColor 
      })}
    </div>
    <div className="text-center">
      <h2 className="text-lg font-semibold" style={{ color: colors.titleColor }}>{title}</h2>
      <p className="text-sm mt-1 line-clamp-2" style={{ color: colors.descriptionColor }}>{description}</p>
    </div>
  </button>
);

const NavigationGrid = ({ setCurrentPage }) => {
  const navItems = [
    {
      title: "logs",
      description: "",
      icon: <BookHeart />,
      onClick: () => setCurrentPage('progress'),
      colors: {
        bgColor: '#EEF2FF',          // Indigo-50
        iconBgColor: '#C7D2FE',      // Indigo-200
        iconColor: '#4F46E5',        // Indigo-600
        titleColor: '#1E1B4B',       // Indigo-950
        descriptionColor: '#4338CA'   // Indigo-700
      }
    },
    {
      title: "patterns",
      description: "",
      icon: <Eye />,
      onClick: () => setCurrentPage('analytics'),
      colors: {
        bgColor: '#F0FDF4',          // Green-50
        iconBgColor: '#BBF7D0',      // Green-200
        iconColor: '#16A34A',        // Green-600
        titleColor: '#052E16',       // Green-950
        descriptionColor: '#15803D'   // Green-700
      }
    },
    {
      title: "records",
      description: "",
      icon: <CassetteTape />,
      onClick: () => setCurrentPage('patientRecords'),
      colors: {
        bgColor: '#FFF7ED',          // Orange-50
        iconBgColor: '#FFEDD5',      // Orange-200
        iconColor: '#EA580C',        // Orange-600
        titleColor: '#431407',       // Orange-950
        descriptionColor: '#C2410C'   // Orange-700
      }
    },
    {
      title: "library",
      description: "",
      icon: <Library />,
      onClick: () => setCurrentPage('library'),
      colors: {
        bgColor: '#EFF6FF',          // Blue-50
        iconBgColor: '#BFDBFE',      // Blue-200
        iconColor: '#2563EB',        // Blue-600
        titleColor: '#172554',       // Blue-950
        descriptionColor: '#1D4ED8'   // Blue-700
      }
    }
  ];

  /*In Tailwind CSS, the width scale from smallest to largest for max-w classes goes:

max-w-xs (20rem / 320px)
max-w-sm (24rem / 384px)
max-w-md (28rem / 448px)
max-w-lg (32rem / 512px)
max-w-xl (36rem / 576px)
max-w-2xl (42rem / 672px)

*/

  return (
    <div className="grid grid-cols-2 gap-4 md:gap-6 max-w-sm mx-auto">
      {navItems.map((item, index) => (
        <NavCard
          key={index}
          {...item}
        />
      ))}
    </div>
  );
};

export default NavigationGrid;