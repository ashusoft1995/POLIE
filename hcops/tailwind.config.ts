import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'deep-navy': '#102A43',
        'police-blue': '#2563EB',
        'royal-blue': '#1D4ED8',
        'gold': '#D4A72C',
        'light-gray': '#F4F7FB',
        'dark-text': '#243B53',
        'success-green': '#15803D',
        'warning-amber': '#D97706',
        'danger-red': '#DC2626',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', '"Cascadia Code"', 'monospace'],
      },
      spacing: {
        'radius-sm': '6px',
        'radius': '10px',
        'radius-lg': '16px',
        'radius-xl': '22px',
      },
    },
  },
  plugins: [],
};

export default config;
