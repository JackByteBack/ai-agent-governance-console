/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        allow: '#10B981',
        deny: '#EF4444',
      },
    },
  },
  plugins: [],
};
