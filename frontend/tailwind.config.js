/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2F80ED',
          dark: '#1C4F9C'
        },
        status: {
          added: '#34D399',
          modified: '#F59E0B',
          removed: '#F87171'
        }
      }
    }
  },
  plugins: []
};




