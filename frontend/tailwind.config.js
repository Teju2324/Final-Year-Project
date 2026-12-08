/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#16202B',
        paper: '#F4F6F8',
        seal: { DEFAULT: '#0E6B63', dark: '#0A514B', soft: '#E3F1EF' },
        line: '#D8DEE4',
        valid: '#16794C',
        invalid: '#B3261E',
        revoked: '#A15C07',
        missing: '#4A5868',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
