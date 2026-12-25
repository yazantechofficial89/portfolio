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
          violet: '#a855f7',
          lavender: '#c084fc',
          indigo: '#818cf8',
          frost: '#e9d5ff',
          snow: '#f8fafc',
          midnight: '#05030a',
          surface: '#0c0818',
        },
        primary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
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
          '0%, 100%': { filter: 'drop-shadow(0 0 16px rgba(168, 85, 247, 0.55))' },
          '50%': { filter: 'drop-shadow(0 0 6px rgba(168, 85, 247, 0.25))' },
        }
      }
    },
  },
  plugins: [],
}
