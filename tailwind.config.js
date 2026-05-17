/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        secondary: '#48CAE4',
        sage: '#52B788',
        warning: '#F4A261',
        danger: '#E76F51',
        'bg-light': '#F8F9FF',
        'bg-dark': '#0F0F1A',
        'card-dark': '#1A1A2E',
        dark: '#0F0F1A',
      },
    },
  },
  plugins: [],
}


