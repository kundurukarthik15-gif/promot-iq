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
        brand: {
          50: '#f8fafc',
          100: '#e2e8f0',
          500: '#6366f1', // Indigo
          600: '#4f46e5',
          700: '#4338ca',
          accent: '#10b981', // Emerald Accent
          accentHover: '#059669',
        },
        slatebg: {
          950: '#0b0f19', // Slate ultra-dark for dark mode bg
          900: '#111827', // Card dark bg
          800: '#1f2937', // Inner card / border dark bg
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-indigo': '0 0 15px -3px rgba(99, 102, 241, 0.4)',
        'glow-emerald': '0 0 15px -3px rgba(16, 185, 129, 0.4)',
      },
      animation: {
        'spin-slow': 'spin 8s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
