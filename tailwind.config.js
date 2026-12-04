/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        headline: ['Epilogue', 'Plus Jakarta Sans', 'sans-serif'],
        'serif-display': ['Fraunces', 'Georgia', 'serif'],
        poster: ['Fredoka', 'Plus Jakarta Sans', 'sans-serif'],
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
