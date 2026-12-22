import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Steam-подобная палитра
        pf: {
          dark: '#0a0a0f',
          darker: '#06060a',
          surface: '#13131a',
          'surface-light': '#1a1a24',
          'surface-hover': '#22222e',
          border: '#2a2a3a',
          'border-light': '#3a3a4a',
          accent: '#7c3aed',        // фиолетовый акцент
          'accent-hover': '#6d28d9',
          'accent-light': '#a78bfa',
          spark: '#f59e0b',          // золотой для Sparks
          'spark-light': '#fbbf24',
          positive: '#22c55e',
          negative: '#ef4444',
          text: '#e2e8f0',
          'text-secondary': '#94a3b8',
          'text-muted': '#64748b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(124, 58, 237, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.6)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;