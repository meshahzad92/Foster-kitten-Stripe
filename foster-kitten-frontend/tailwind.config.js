/** @type {import('tailwindcss').Config} */
import tailwindcssAnimate from 'tailwindcss-animate';

export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
      },
      fontFamily: {
        nunito: [
          'Nunito',
          'sans-serif'
        ],
        inter: [
          'Inter',
          'sans-serif'
        ]
      },
      colors: {
        sage: {
          '100': 'oklch(95% 0.02 140)',
          '200': 'oklch(92% 0.03 140)',
          '600': 'oklch(60% 0.06 140)',
          '700': 'oklch(45% 0.05 140)'
        },
        background: 'oklch(var(--background) / <alpha-value>)',
        foreground: 'oklch(var(--foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'oklch(var(--card) / <alpha-value>)',
          foreground: 'oklch(var(--card-foreground) / <alpha-value>)'
        },
        popover: {
          DEFAULT: 'oklch(var(--popover) / <alpha-value>)',
          foreground: 'oklch(var(--popover-foreground) / <alpha-value>)'
        },
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground) / <alpha-value>)'
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground) / <alpha-value>)'
        },
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)'
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground) / <alpha-value>)'
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground) / <alpha-value>)'
        },
        border: 'oklch(var(--border) / <alpha-value>)',
        input: 'oklch(var(--input) / <alpha-value>)',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        
        // Section-specific semantic colors (keeping only the sections that don't include weight, stool, uri)
        section: {
          'diagnosis': {
            border: 'oklch(var(--section-diagnosis-border) / <alpha-value>)',
            bg: 'oklch(var(--section-diagnosis-bg) / <alpha-value>)',
            highlight: 'oklch(var(--section-diagnosis-highlight) / <alpha-value>)',
            text: 'oklch(var(--section-diagnosis-text) / <alpha-value>)'
          },
          'info': {
            border: 'oklch(var(--section-info-border) / <alpha-value>)',
            bg: 'oklch(var(--section-info-bg) / <alpha-value>)',
            highlight: 'oklch(var(--section-info-highlight) / <alpha-value>)',
            text: 'oklch(var(--section-info-text) / <alpha-value>)'
          },
          'status': {
            border: 'oklch(var(--section-status-border) / <alpha-value>)',
            bg: 'oklch(var(--section-status-bg) / <alpha-value>)',
            highlight: 'oklch(var(--section-status-highlight) / <alpha-value>)',
            text: 'oklch(var(--section-status-text) / <alpha-value>)'
          },
          'vitals': {
            border: 'oklch(var(--section-vitals-border) / <alpha-value>)',
            bg: 'oklch(var(--section-vitals-bg) / <alpha-value>)',
            highlight: 'oklch(var(--section-vitals-highlight) / <alpha-value>)',
            text: 'oklch(var(--section-vitals-text) / <alpha-value>)'
          }
        },
        
        // Header colors
        header: {
          'bottom-bg': 'oklch(var(--header-bottom-bg) / <alpha-value>)',
          'bottom-border': 'oklch(var(--header-bottom-border) / <alpha-value>)', 
          'nav-active': 'oklch(var(--header-nav-active) / <alpha-value>)',
          'nav-inactive': 'oklch(var(--header-nav-inactive) / <alpha-value>)'
        }
      },
      padding: {
        safe: 'env(safe-area-inset-top, 1rem)'
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      }
    }
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.pt-safe': {
          paddingTop: 'env(safe-area-inset-top, 1rem)'
        },
        '.pb-safe': {
          paddingBottom: 'env(safe-area-inset-bottom, 0.5rem)'
        },
        '.pr-safe': {
          paddingRight: 'env(safe-area-inset-right, 0px)'
        },
        '.pl-safe': {
          paddingLeft: 'env(safe-area-inset-left, 0px)'
        }
      }
      addUtilities(newUtilities);
    },
    tailwindcssAnimate
  ],
}