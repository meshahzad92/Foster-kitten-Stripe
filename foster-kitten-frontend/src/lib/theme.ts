/**
 * File: theme.ts
 * Path: src/lib
 */

import { cn } from './utils';

// Theme object for centralized styling decisions
export const theme = {
  // Entry form accent colors (maintaining this as it might still be used)
  entryAccent: {
    growth: "bg-[var(--color-entry-accent-growth)]",
    stool: "bg-[var(--color-entry-accent-stool)]",
    uri: "bg-[var(--color-entry-accent-uri)]",
    completed: "bg-[var(--color-entry-accent-completed)]"
  },
  
  // Header styling
  header: {
    base: {
      top: "bg-white border-b border-green-100 dark:bg-gray-900 dark:border-gray-800",
      bottom: "bg-header-bottom-bg border-t border-header-bottom-border"
    },
    nav: {
      active: "text-header-nav-active",
      inactive: "text-header-nav-inactive hover:text-header-nav-active",
      hover: "hover:bg-gray-50/50 dark:hover:bg-gray-800/50"
    },
    patientSelector: {
      button: "bg-[var(--color-patient-selector-bg)] hover:bg-[var(--color-patient-selector-hover)] text-[var(--color-patient-selector-text)] border border-[var(--color-patient-selector-border)] dark:bg-[var(--color-patient-selector-bg-dark)] dark:hover:bg-[var(--color-patient-selector-hover-dark)] dark:text-[var(--color-patient-selector-text-dark)] dark:border-[var(--color-patient-selector-border-dark)]",
      dropdown: "bg-[var(--color-patient-selector-dropdown-bg)] rounded-lg shadow-lg border border-[var(--color-patient-selector-border)] dark:bg-[var(--color-patient-selector-dropdown-bg-dark)] dark:border-[var(--color-patient-selector-border-dark)]",
      icon: "text-[var(--color-patient-selector-icon)] dark:text-[var(--color-patient-selector-icon-dark)]",
      iconActive: "text-[var(--color-patient-selector-icon-active)] dark:text-[var(--color-patient-selector-icon-active-dark)]",
      item: {
        hover: "hover:bg-[var(--color-patient-selector-item-hover)] dark:hover:bg-[var(--color-patient-selector-item-hover-dark)]",
        border: "border-[var(--color-patient-selector-item-border)] dark:border-[var(--color-patient-selector-item-border-dark)]"
      }
    },
    manageButton: "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-900/30 dark:hover:bg-indigo-900/30"
  },
  
  // Weight change indicators (maintaining this as it's still used in WeightDisplay)
  growthStatus: {
    increase: "bg-[var(--color-growth-increase)] text-[var(--color-growth-increase-text)] border-[var(--color-growth-increase-border)] dark:bg-[var(--color-growth-increase-dark)] dark:text-[var(--color-growth-increase-text-dark)] dark:border-[var(--color-growth-increase-border-dark)]",
    decrease: "bg-[var(--color-growth-decrease)] text-[var(--color-growth-decrease-text)] border-[var(--color-growth-decrease-border)] dark:bg-[var(--color-growth-decrease-dark)] dark:text-[var(--color-growth-decrease-text-dark)] dark:border-[var(--color-growth-decrease-border-dark)]",
    same: "bg-[var(--color-growth-same)] text-[var(--color-growth-same-text)] border-[var(--color-growth-same-border)] dark:bg-[var(--color-growth-same-dark)] dark:text-[var(--color-growth-same-text-dark)] dark:border-[var(--color-growth-same-border-dark)]",
    earliest: "bg-gray-100 text-gray-500 border-gray-300",
    editing: "bg-muted text-muted-foreground border-muted"
  },
  
  // Stool health status indicators (maintaining this as it might still be used)
  stoolHealthStatus: {
    healthy: "bg-[var(--color-stool-healthy)] text-[var(--color-stool-healthy-text)] border-[var(--color-stool-healthy-border)] dark:bg-[var(--color-stool-healthy-dark)] dark:text-[var(--color-stool-healthy-text-dark)] dark:border-[var(--color-stool-healthy-border-dark)]",
    unhealthy: "bg-[var(--color-stool-unhealthy)] text-[var(--color-stool-unhealthy-text)] border-[var(--color-stool-unhealthy-border)] dark:bg-[var(--color-stool-unhealthy-dark)] dark:text-[var(--color-stool-unhealthy-text-dark)] dark:border-[var(--color-stool-unhealthy-border-dark)]"
  },
  
  // Patient status colors with purple accent for active
  patient: {
    active: "bg-[var(--color-patient-active)] text-[var(--color-patient-active-text)] dark:bg-[var(--color-patient-active-dark)] dark:text-[var(--color-patient-active-text-dark)]",
    completed: "bg-[var(--color-patient-completed)] text-[var(--color-patient-completed-text)] dark:bg-[var(--color-patient-completed-dark)] dark:text-[var(--color-patient-completed-text-dark)]",
    archived: "bg-[var(--color-patient-archived)] text-[var(--color-patient-archived-text)] dark:bg-[var(--color-patient-archived-dark)] dark:text-[var(--color-patient-archived-text-dark)]"
  },
  
  // Analytics feature specific colors
  analytics: {
    // Card styling for analytics components
    card: {
      container: "bg-white rounded-lg border border-fuchsia-400 shadow-sm",
      header: "border-b border-gray-200 px-4 py-3",
      title: "text-lg font-semibold"
    },
    // Data quality colors
    quality: {
      excellent: "bg-[var(--color-quality-excellent)]",
      good: "bg-[var(--color-quality-good)]",
      fair: "bg-[var(--color-quality-fair)]",
      poor: "bg-[var(--color-quality-poor)]"
    },
    // Chart colors for different features
    chart: {
      weight: {
        gain: "var(--color-chart-weight-gain)",
        same: "var(--color-chart-weight-same)",
        loss: "var(--color-chart-weight-loss)"
      },
      stool: {
        colors: {
          brown: "var(--color-stool-brown)",
          mucous: "var(--color-stool-mucous)",
          bloody_red: "var(--color-stool-bloody)",
          black: "var(--color-stool-black)",
          orange: "var(--color-stool-orange)",
          yellow: "var(--color-stool-yellow)",
          green: "var(--color-stool-green)",
          gray: "var(--color-stool-gray)",
          white: "var(--color-stool-white)"
        },
        healthyRange: "var(--color-chart-stool-healthy)",
        multipleEntriesDay: "var(--color-chart-stool-multiple)"
      },
      uri: {
        severity: {
          1: "var(--color-chart-uri-severity-1)",
          2: "var(--color-chart-uri-severity-2)",
          3: "var(--color-chart-uri-severity-3)",
          4: "var(--color-chart-uri-severity-4)"
        },
        multipleEntriesIndicator: "var(--color-chart-uri-multiple)"
      }
    },
    // Colors for filter buttons
    filters: {
      active: "bg-[var(--color-filter-active)] text-[var(--color-filter-active-text)] px-3 py-1 rounded-md",
      inactive: "bg-[var(--color-filter-inactive)] text-[var(--color-filter-inactive-text)] hover:bg-[var(--color-filter-inactive-hover)] px-3 py-1 rounded-md"
    }
  },
  
  // New themed section styles (keeping diagnosis, info, status, vitals, treatment, photo)
  sections: {
    diagnosis: {
      container: "border border-section-diagnosis-border bg-section-diagnosis-bg",
      header: "bg-gradient-to-r from-section-diagnosis-bg to-purple-50 border-b border-section-diagnosis-border",
      title: "text-section-diagnosis-text font-medium",
      inputBorder: "border border-section-diagnosis-border focus:border-section-diagnosis-highlight focus:ring-section-diagnosis-highlight/30",
      text: "text-section-diagnosis-text",
      bg: "bg-section-diagnosis-bg",
      border: "border-section-diagnosis-border",
      highlight: "text-section-diagnosis-highlight bg-section-diagnosis-highlight",
      headerBg: "bg-gradient-diagnosis",
      innerContainer: "border border-purple-400 shadow-sm bg-white/90"
    },
    info: {
      container: "border border-section-info-border bg-section-info-bg",
      header: "bg-gradient-to-r from-section-info-bg to-blue-50 border-b border-section-info-border",
      title: "text-section-info-text font-medium",
      inputBorder: "border border-section-info-border focus:border-section-info-highlight focus:ring-section-info-highlight/30",
      text: "text-section-info-text",
      bg: "bg-section-info-bg",
      border: "border-section-info-border",
      highlight: "text-section-info-highlight bg-section-info-highlight",
      headerBg: "bg-gradient-info",
      innerContainer: "border border-blue-400 shadow-sm bg-white/90"
    },
    status: {
      container: "border border-section-status-border bg-section-status-bg",
      header: "bg-gradient-to-r from-section-status-bg to-purple-50 border-b border-section-status-border",
      title: "text-section-status-text font-medium",
      inputBorder: "border border-section-status-border focus:border-section-status-highlight focus:ring-section-status-highlight/30",
      text: "text-section-status-text",
      bg: "bg-section-status-bg",
      border: "border-section-status-border",
      highlight: "text-section-status-highlight bg-section-status-highlight",
      headerBg: "bg-gradient-status",
      innerContainer: "border border-purple-400 shadow-sm bg-white/90"
    },
    vitals: {
      container: "border border-section-vitals-border bg-section-vitals-bg",
      header: "bg-gradient-to-r from-section-vitals-bg to-amber-50 border-b border-section-vitals-border",
      title: "text-section-vitals-text font-medium",
      inputBorder: "border border-section-vitals-border focus:border-section-vitals-highlight focus:ring-section-vitals-highlight/30",
      text: "text-section-vitals-text",
      bg: "bg-section-vitals-bg",
      border: "border-section-vitals-border",
      highlight: "text-section-vitals-highlight bg-section-vitals-highlight",
      headerBg: "bg-gradient-vitals",
      innerContainer: "border border-amber-400 shadow-sm bg-white/90"
    },
    treatment: {
      container: "border border-purple-300 bg-purple-50",
      header: "bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-300",
      title: "text-purple-800 font-medium",
      inputBorder: "border border-purple-300 focus:border-purple-500 focus:ring-purple-500/30",
      text: "text-purple-800",
      bg: "bg-purple-50",
      border: "border-purple-400",
      highlight: "text-purple-600 bg-purple-500",
      headerBg: "bg-gradient-treatment",
      innerContainer: "border border-purple-400 shadow-sm bg-white/90"
    },
    photo: {
      container: "border border-section-photo-border bg-section-photo-bg",
      header: "bg-gradient-to-r from-section-photo-bg to-purple-50 border-b border-section-photo-border",
      title: "text-section-photo-text font-medium",
      inputBorder: "border border-section-photo-border focus:border-section-photo-highlight focus:ring-section-photo-highlight/30",
      text: "text-section-photo-text",
      bg: "bg-section-photo-bg",
      border: "border-section-photo-border",
      highlight: "text-section-photo-highlight bg-section-photo-highlight",
      headerBg: "bg-gradient-photo",
      innerContainer: "border border-section-photo-border shadow-sm bg-white/90",
      widgetBorder: "border-[var(--section-photo-border)]",
      widgetText: "text-[var(--section-photo-text)]"
    }
  },

  // Button colors
  buttons: {
    primary: "bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)]",
    secondary: "bg-[var(--color-button-secondary)] hover:bg-[var(--color-button-secondary-hover)] text-[var(--color-button-secondary-text)]",
    outline: "border border-[var(--color-button-outline-border)] text-[var(--color-button-outline-text)] hover:bg-[var(--color-button-outline-hover)]",
    green: "bg-[var(--color-button-green)] hover:bg-[var(--color-button-green-hover)] text-[var(--color-button-green-text)]",
    outlinePurple: "border border-[var(--color-button-outline-border)] text-[var(--color-button-outline-text)] hover:bg-[var(--color-button-outline-hover)/80]",
    progressEntry: "bg-[var(--color-button-progress-entry)] hover:bg-[var(--color-button-progress-entry-hover)] text-[var(--color-button-progress-entry-text)] border border-[var(--color-button-progress-entry-border)] dark:bg-[var(--color-button-progress-entry-dark)] dark:hover:bg-[var(--color-button-progress-entry-hover-dark)] dark:text-[var(--color-button-progress-entry-text-dark)] dark:border-[var(--color-button-progress-entry-border-dark)]",
    navButton: "bg-fuchsia-50 hover:bg-fuchsia-100 text-pink-700 border border-fuchsia-200 dark:bg-fuchsia-900/20 dark:text-fuchsia-300 dark:border-fuchsia-900/30 dark:hover:bg-fuchsia-900/30"
  },
  
  // Tab colors
  tabs: {
    inactive: "bg-[var(--color-tab-inactive)] dark:bg-[var(--color-tab-inactive-dark)]",
    inactiveText: "text-[var(--color-tab-inactive-text)] dark:text-[var(--color-tab-inactive-text-dark)]",
    active: "data-[state=active]:bg-[var(--color-tab-active)] dark:data-[state=active]:bg-[var(--color-tab-active-dark)]",
    activeText: "data-[state=active]:text-[var(--color-tab-active-text)] dark:data-[state=active]:text-[var(--color-tab-active-text-dark)]",
    underline: "data-[state=active]:shadow-[inset_0_-2px_0_0_rgb(var(--color-tab-underline-rgb))] dark:data-[state=active]:shadow-[inset_0_-2px_0_0_rgb(var(--color-tab-underline-rgb-dark))]",
    hover: {
      weight: "hover:bg-gray-100 dark:hover:bg-gray-800",
      stool: "hover:bg-gray-100 dark:hover:bg-gray-800",
      uri: "hover:bg-gray-100 dark:hover:bg-gray-800"
    }
  }
};

/**
 * Get growth status-specific tailwind classes for weight changes
 */
export function getGrowthStatusClasses(
  status: 'increase' | 'decrease' | 'same' | 'earliest' | 'editing'
): string {
  return theme.growthStatus[status] || theme.growthStatus.editing;
}

/**
 * Get stool health status-specific tailwind classes
 */
export function getStoolHealthStatusClasses(
  status: 'healthy' | 'unhealthy'
): string {
  return theme.stoolHealthStatus[status] || theme.stoolHealthStatus.unhealthy;
}

/**
 * Get patient status-specific tailwind classes
 */
export function getPatientStatusClasses(
  status: 'active' | 'completed' | 'archived'
): string {
  return theme.patient[status] || theme.patient.active;
}

/**
 * Get CSS classes for a specific patient records section
 * @param sectionType The type of section (diagnosis, info, status, vitals, etc.)
 * @param classType Optional specific class type to return (text, bg, border, etc.)
 * @returns Object containing CSS classes or a specific class string if classType is provided
 */
export function getSectionClasses(sectionType: string, classType?: string) {
  const validSections = ['diagnosis', 'info', 'status', 'vitals', 'treatment', 'photo'];
  const section = validSections.includes(sectionType) ? sectionType : 'info';
  
  // If a specific class type is requested, return that specific class
  if (classType && theme.sections[section]?.[classType]) {
    return theme.sections[section][classType];
  }
  
  // Otherwise return the object with all classes
  return {
    text: `text-section-${section}-text`,
    bg: `bg-section-${section}-bg`,
    border: `border-section-${section}-border`,
    highlight: `bg-section-${section}-highlight`,
    headerBg: `bg-gradient-${section}`,
    innerContainer: theme.sections[section].innerContainer || "border shadow-sm bg-white/90"
  };
}

/**
 * Get CSS classes for a diagnosis category
 * @param category The diagnosis category
 * @param classType Optional specific class type to return
 * @returns Object with CSS classes for the category or a specific class string
 */
export function getDiagnosisCategoryClasses(category: string, classType?: string) {
  // Map common diagnosis categories to section types
  const categoryToSection: Record<string, string> = {
    'respiratory': 'info',
    'gastrointestinal': 'diagnosis',
    'parasitic': 'diagnosis',
    'infectious': 'info',
    'nutritional': 'vitals',
    'developmental': 'vitals',
    'neurological': 'status',
    'default': 'diagnosis'
  };
  
  const sectionType = category in categoryToSection ? categoryToSection[category] : 'diagnosis';
  
  return getSectionClasses(sectionType, classType);
}

/**
 * Get analytics card styling classes
 * @param component Optional specific component to return classes for
 * @returns String containing CSS class for the specified component or concatenated classes
 */
export function getAnalyticsCardClasses(component?: 'container' | 'header' | 'title'): string {
  if (component && theme.analytics.card[component]) {
    return theme.analytics.card[component];
  }
  
  // If no component is specified, return concatenated classes
  return Object.values(theme.analytics.card).join(' ');
}

/**
 * Get analytics filter button classes based on active state
 * @param isActive Whether the filter is active
 * @returns CSS class string for the filter button
 */
export function getAnalyticsFilterClasses(isActive: boolean): string {
  return isActive ? theme.analytics.filters.active : theme.analytics.filters.inactive;
}

/**
 * Get analytics quality color based on level
 * @param level Quality level ('excellent', 'good', 'fair', 'poor')
 * @returns CSS class string for the quality level
 */
export function getDataQualityColor(level: 'excellent' | 'good' | 'fair' | 'poor'): string {
  return theme.analytics.quality[level] || theme.analytics.quality.fair;
}

/**
 * Get URI severity color
 * @param score URI severity score (1-4)
 * @returns Hex color code for the severity
 */
export function getUriSeverityColor(score: number): string {
  // Map to the same colors used in UriDisplay component via getSeverityColorClasses
  // Using OKLCH values instead of RGB for better consistency with the app's color system
  switch (score) {
    case 1: return 'oklch(70% 0.12 142)';  // green-600 (matches --color-success-500)
    case 2: return 'oklch(75% 0.15 90)';   // amber-600 (matches --color-warning-500)
    case 3: return 'oklch(65% 0.14 75)';   // orange-600 (--color-orange-500)
    case 4: return 'oklch(70% 0.12 10)';   // red-600 (matches --color-error-500)
    default: return 'oklch(65% 0.02 0)';   // gray-500 (matches --color-neutral-500)
  }
}

/**
 * Get button style classes
 * @param style The button style to use (primary, secondary, outline, green, outlinePurple, progressEntry, navButton)
 * @returns CSS class string for the button style
 */
export function getButtonClasses(style: keyof typeof theme.buttons): string {
  return theme.buttons[style] || theme.buttons.primary;
}

/**
 * Get weight change color
 * @param status Weight change status ('gain'/'increase', 'same', 'loss'/'decrease', 'earliest')
 * @returns Hex color code for the status
 */
export function getWeightChangeColor(status: 'gain' | 'same' | 'loss' | 'increase' | 'decrease' | 'earliest'): string {
  // Map to consistent terminology between WeightChart and WeightDisplay
  const statusMap = {
    'gain': 'increase',
    'loss': 'decrease',
    'same': 'same',
    'increase': 'increase',
    'decrease': 'decrease',
    'earliest': 'earliest'
  };

  // Map the input status to our normalized status
  const normalizedStatus = statusMap[status] as 'increase' | 'same' | 'decrease' | 'earliest';
  
  // Return the appropriate color from the growth status classes
  switch (normalizedStatus) {
    case 'increase':
      return 'rgb(34, 197, 94)'; // green-600 to match WeightDisplay
    case 'decrease':
      return 'rgb(234, 88, 12)';  // orange-600 to match WeightDisplay
    case 'same':
      return 'rgb(217, 119, 6)';  // amber-600 to match WeightDisplay
    case 'earliest':
      return 'rgb(107, 114, 128)'; // gray-500 for first entry with no comparison
    default:
      return 'rgb(107, 114, 128)'; // gray-500 for unknown status
  }
}

/**
 * Get stool color by type
 * @param color Stool color type
 * @returns Hex color code for the stool type
 */
export function getStoolColor(color: string): string {
  return theme.analytics.chart.stool.colors[color] || theme.analytics.chart.stool.colors.brown;
}

/**
 * Get tab-related styling classes
 * @param component Optional component of the tab to get styling for (active, inactive, underline, hover, inactiveText, activeText)
 * @returns CSS class string for the tab component
 */
export function getTabClasses(
  component?: 'active' | 'inactive' | 'underline' | 'hover' | 'inactiveText' | 'activeText'
): string {
  if (component && component !== 'hover' && typeof theme.tabs[component] === 'string') {
    return theme.tabs[component] as string;
  }
  
  if (component === 'hover') {
    return theme.tabs.hover.weight; // Using generic hover styling for all tabs
  }
  
  // If no component is specified, return concatenated classes
  return Object.values(theme.tabs)
    .filter(value => typeof value === 'string')
    .join(' ');
}

/**
 * Get header-specific styling classes
 * @param component Component of the header (base, nav, patientSelector, manageButton)
 * @param element Specific element within that component
 * @returns CSS class string for the header element
 */
export function getHeaderClasses(
  component: 'base' | 'nav' | 'patientSelector' | 'manageButton',
  element?: string
): string {
  if (element && component === 'patientSelector' && element === 'item') {
    return Object.values(theme.header.patientSelector.item).join(' ');
  }
  
  if (element && theme.header[component]?.[element]) {
    return theme.header[component][element];
  }
  
  if (component === 'manageButton') {
    return theme.header.manageButton;
  }
  
  return '';
}

/**
 * Get specific photo widget styling classes
 * @returns CSS classes for photo widget styling
 */
export function getPhotoWidgetClasses(): {
  card: string;
  border: string;
  ageText: string;
} {
  return {
    card: "shadow-sm bg-white dark:bg-card",
    border: "",
    ageText: "text-purple-600 dark:text-purple-400"
  };
}

/**
 * Combine tailwind classes with conditional application
 */
export function clsx(...classes: (string | boolean | undefined | null)[]): string {
  return cn(...classes);
}

export default theme;