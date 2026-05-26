/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bw: {
          bg:       '#0a0e17',
          surface:  '#111827',
          border:   '#1f2937',
          accent:   '#00d4ff',
          danger:   '#ff3d57',
          warning:  '#ffb800',
          success:  '#00e676',
          muted:    '#4b5563',
          text:     '#e2e8f0',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
