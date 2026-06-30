import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Section 8.1 palette
        navy: '#1A2B4A', // headers, primary text, nav bar
        accent: '#2E5C8A', // buttons, links, map accents
        alert: '#C0392B', // serious/death severity, critical actions
        warning: '#B8860B', // minor-injury severity
        safe: '#1E7A46', // near-miss severity, success states
        lightblue: '#EAF1F8', // cards, callouts, section backgrounds
        offwhite: '#F5F8FC', // page background
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        bangla: ['var(--font-bangla)', 'var(--font-inter)', 'sans-serif'],
      },
      minHeight: {
        tap: '56px', // minimum tap target for severity / submit buttons
      },
    },
  },
  plugins: [],
};

export default config;
