import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}', '!./src/**/*.test.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-dark': '#0F172A',
        surface: '#151F32',
        'text-primary': '#F8FAFC',
        'text-secondary': '#94A3B8',
        'text-tertiary': '#CBD5E1',
        // Brighter green: readable on the dark background (WCAG AA), unlike the old #257718
        'accent-green': '#22C55E',
        'accent-green-dark': '#16A34A',
        'border-dark': '#1E293B',
      },
      fontFamily: {
        logo: ['"Style Script"', 'cursive'],
        body: ['"Open Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        logo: '30px',
      },
      maxWidth: {
        content: '72rem',
      },
    },
  },
  plugins: [typography],
};
