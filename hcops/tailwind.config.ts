import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './styles/**/*.css',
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
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
