/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4F7C8A',
          50: '#E8F0F2',
          100: '#D1E1E5',
          200: '#A3C3CB',
          300: '#75A5B1',
          400: '#4F7C8A',
          500: '#3D6170',
          600: '#2E4B56',
          700: '#1F353D',
          800: '#142025',
          900: '#0A1013',
        },
        accent: {
          DEFAULT: '#E8B87D',
          50: '#FDF5EB',
          100: '#FAEBD3',
          200: '#F5D7A7',
          300: '#F0C37B',
          400: '#E8B87D',
          500: '#D4A05A',
          600: '#B8843E',
          700: '#8C6530',
          800: '#604621',
          900: '#342713',
        },
        danger: {
          DEFAULT: '#D4654A',
          50: '#FBF0ED',
          100: '#F7E1DB',
          200: '#EFC3B7',
          300: '#E7A593',
          400: '#D4654A',
          500: '#B84D35',
          600: '#8C3A28',
          700: '#60281C',
          800: '#34160F',
          900: '#1A0B08',
        },
        surface: {
          DEFAULT: '#F8F9FA',
          dark: '#1A1D23',
          card: '#FFFFFF',
          'card-dark': '#22262E',
        },
      },
      borderRadius: {
        DEFAULT: '12px',
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Noto Serif SC"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
