/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        sidebar: '#111118',
        card: '#16161f',
        border: '#1e1e2e',
        accent: {
          purple: '#534AB7',
          'purple-light': '#7B6FD4',
          'purple-dark': '#3D3589',
        },
        teal: {
          DEFAULT: '#1D9E75',
          light: '#26C48F',
          dark: '#157A5A',
        },
        text: {
          primary: '#F0F0FF',
          secondary: '#8B8BA7',
          muted: '#4A4A6A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glow-purple': 'radial-gradient(ellipse at center, rgba(83,74,183,0.3) 0%, transparent 70%)',
        'glow-teal': 'radial-gradient(ellipse at center, rgba(29,158,117,0.3) 0%, transparent 70%)',
      },
      animation: {
        'float': 'float 8s ease-in-out infinite',
        'float-delayed': 'float 10s ease-in-out infinite 2s',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'count-up': 'countUp 1.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'typing': 'typing 1.2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '33%': { transform: 'translateY(-20px) translateX(10px)' },
          '66%': { transform: 'translateY(10px) translateX(-15px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(83,74,183,0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(83,74,183,0.8), 0 0 60px rgba(83,74,183,0.4)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
