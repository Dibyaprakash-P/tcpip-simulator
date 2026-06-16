/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#0f0e0d',
          100: '#171614',
          200: '#1e1c1a',
          300: '#272523',
          400: '#302d2a',
          500: '#3a3633',
        },
        accent: {
          primary: '#c4634f',
          success: '#7d8c6e',
          muted: '#b8a088',
          danger: '#a04040',
        },
        text: {
          primary: '#ede8e3',
          secondary: '#9b9389',
          muted: '#6b6460',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'warm': '0 1px 3px rgba(15, 14, 13, 0.4)',
        'warm-md': '0 4px 12px rgba(15, 14, 13, 0.5)',
        'warm-lg': '0 8px 24px rgba(15, 14, 13, 0.6)',
        'accent': '0 0 0 1px rgba(196, 99, 79, 0.3)',
        'success': '0 0 0 1px rgba(125, 140, 110, 0.3)',
      },
    },
  },
  plugins: [],
}
