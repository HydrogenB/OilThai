import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Fuel price structure colors
        'fuel-exrefinery': '#3B82F6',      // blue
        'fuel-excise': '#EF4444',          // red
        'fuel-municipal': '#F97316',       // orange
        'fuel-conservation': '#22C55E',    // green
        'fuel-oilfund': '#A855F7',         // purple
        'fuel-vat': '#EAB308',             // yellow
        'fuel-marketing': '#6B7280',       // gray
        // Brand colors
        'brand-primary': '#1E40AF',
        'brand-secondary': '#3B82F6',
        'brand-accent': '#F59E0B',
        // Status colors
        'status-positive': '#10B981',
        'status-negative': '#EF4444',
        'status-warning': '#F59E0B',
        'status-info': '#3B82F6',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Thai', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
  // Dark mode via class strategy
  darkMode: 'class',
};

export default config;
