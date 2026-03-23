/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        kannada: ['Noto Sans Kannada', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#f0fdf9',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488', // This is what prompt called primary
          700: '#0f766e', // This is what prompt called primary-dark
          800: '#115e59',
          900: '#134e4a', // This is what prompt called text-primary
          950: '#042f2e',
        },
        earth: {
          50:  '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#d97706',
          600: '#b45309',
          700: '#92400e',
          800: '#78350f',
          900: '#451a03',
        },
        forest: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          500: '#166534',
          600: '#15803d',
          700: '#14532d',
        },
        sky: {
          50:  '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
        }
      },
      backgroundImage: {
        'green-gradient': 'linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%)', // Teal gradient
        'soft-green': 'linear-gradient(180deg, #f0fdf9 0%, #ffffff 100%)', // Soft teal
        'card-hover': 'linear-gradient(135deg, #f0fdf9 0%, #ccfbf1 100%)', // Teal hover
      },
      boxShadow: {
        'card': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 4px 25px -5px rgba(13, 148, 136, 0.15), 0 10px 40px -5px rgba(13, 148, 136, 0.08)', // Teal shadow
        'green': '0 4px 14px 0 rgba(13, 148, 136, 0.39)', // Teal shadow
        'float': '0 8px 30px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-green': 'pulseGreen 2s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
        'wave': 'wave 1.2s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGreen: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(22, 163, 74, 0.4)' },
          '50%': { boxShadow: '0 0 0 15px rgba(22, 163, 74, 0)' },
        },
        wave: {
          '0%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
          '100%': { transform: 'scaleY(0.3)' },
        },
      },
    },
  },
  plugins: [],
}
