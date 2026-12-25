/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        winter: {
          ice: '#38bdf8',
          frost: '#7dd3fc',
          aurora: '#2dd4bf',
          indigo: '#818cf8',
          snow: '#f0f9ff',
          midnight: '#040a14',
          surface: '#091526',
        },
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'gradient': 'gradient 8s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'frost-pulse': 'frost-pulse 2.5s ease-in-out infinite',
      },
      keyframes: {
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'frost-pulse': {
          '0%, 100%': { filter: 'drop-shadow(0 0 16px rgba(56, 189, 248, 0.6))' },
          '50%': { filter: 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.3))' },
        }
      }
    },
  },
  plugins: [],
}
