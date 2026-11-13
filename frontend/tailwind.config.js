/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        leaf: {
          50: '#f0f9eb', 100: '#dcf2cc', 200: '#bbe5a0', 300: '#95d370',
          400: '#6dbf45', 500: '#4ea528', 600: '#3a8a1c', 700: '#2e6e18',
          800: '#265617', 900: '#1f4718', 950: '#0d2808',
        },
        sun: {
          50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d',
          400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
          800: '#92400e', 900: '#78350f', 950: '#451a03',
        },
        coral: {
          50: '#fff5f3', 100: '#ffe8e2', 200: '#ffd0c5', 300: '#ffb0a0',
          400: '#ff8266', 500: '#ff5a3c', 600: '#f03a1a', 700: '#c72c12',
          800: '#a52714', 900: '#882518', 950: '#4a0e06',
        },
        sky: {
          50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd',
          400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8',
          800: '#1e40af', 900: '#1e3a8a', 950: '#172554',
        },
        bark: {
          50: '#faf6f0', 100: '#f0e6d6', 200: '#e0cdae', 300: '#caa478',
          400: '#b5855a', 500: '#a06d42', 600: '#8b5a35', 700: '#714530',
          800: '#5d3a2b', 900: '#4f3225', 950: '#2c1a13',
        },
      },
    },
  },
  plugins: [],
};
