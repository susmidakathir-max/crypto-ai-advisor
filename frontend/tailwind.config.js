/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Core palette — dark crypto aesthetic
        navy: {
          950: '#160217',
          900: '#0A0E1A',
          800: '#0F1629',
          700: '#141D35',
        },
        slate: {
          card: '#1E293B',
        },
        brand: {
          blue:  '#3B82F6',
          cyan:  '#06B6D4',
          green: '#10B981',
          red:   '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)',
        'gradient-dark':  'linear-gradient(180deg, #0A0E1A 0%, #020817 100%)',
      },
    },
  },
  plugins: [],
};
