/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        space: { 950: '#07080c', 900: '#0b0d12', 800: '#12151d', 700: '#1a1e29' },
        // Accent of this app: a cool periwinkle, readable on dark glass (8.9:1 on space-900).
        accent: { DEFAULT: '#8ab4ff', strong: '#a9c8ff', soft: 'rgba(138,180,255,0.16)' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: { glass: '28px' },
      boxShadow: {
        glass: 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px -30px rgba(0,0,0,0.7)',
        lift: '0 40px 90px -35px rgba(0,0,0,0.85)',
      },
      keyframes: {
        drift: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(4%, -3%, 0) scale(1.08)' } },
      },
      animation: { drift: 'drift 22s ease-in-out infinite' },
    },
  },
  plugins: [],
};
