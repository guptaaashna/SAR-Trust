/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        space: {
          950: '#070B14',
          900: '#0B1221',
          800: '#111D30',
          700: '#17263E',
          600: '#213554',
        },
        cyan: {
          accent: '#00D9FF',
        },
        purple: {
          accent: '#8B5CF6',
        },
        status: {
          secure: '#10B981',
          warning: '#F59E0B',
          threat: '#EF4444',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        panel: '0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        cyanGlow: '0 0 20px rgba(0, 217, 255, 0.25)',
        purpleGlow: '0 0 20px rgba(139, 92, 246, 0.25)',
        threatGlow: '0 0 20px rgba(239, 68, 68, 0.28)',
      },
    },
  },
  plugins: [],
};
