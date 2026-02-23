/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['DM Sans', 'system-ui', 'sans-serif'] },
      animation: {
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'breathing': 'breathing 3s ease-in-out infinite',
        'speak': 'speak 0.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-soft': { '0%, 100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
        'breathing': { '0%, 100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.05)' } },
        'speak': { '0%, 100%': { transform: 'scaleY(1)' }, '50%': { transform: 'scaleY(1.2)' } },
      },
    },
  },
  plugins: [],
}
