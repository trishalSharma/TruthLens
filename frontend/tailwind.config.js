/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#315FE8',
          'blue-light': '#EAF0FF',
          'blue-dark': '#1E3FA0',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          secondary: '#F7F8FA',
          tertiary: '#ECEEF2',
        },
        text: {
          primary: '#17191F',
          secondary: '#687386',
          tertiary: '#9AA3B5',
        },
        border: {
          DEFAULT: '#E7EAF0',
          strong: '#CDD2DE',
        },
        finding: {
          supported: '#16A34A',
          'supported-bg': '#F0FDF4',
          partial: '#D97706',
          'partial-bg': '#FFFBEB',
          contradicted: '#DC2626',
          'contradicted-bg': '#FEF2F2',
          misleading: '#B45309',
          'misleading-bg': '#FEF3C7',
          unverified: '#6B7280',
          'unverified-bg': '#F9FAFB',
          opinion: '#7C3AED',
          'opinion-bg': '#F5F3FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.05)',
        panel: '0 8px 24px 0 rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
};
