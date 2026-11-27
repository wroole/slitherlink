/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        gsbg:       '#080810',
        gssurface:  '#10101e',
        gssurface2: '#17172a',
        gsborder:   '#ffffff0f',
        gsborder2:  '#ffffff1a',
        gsaccent:   '#7c5cfc',
        gsaccent2:  '#4f9eff',
        gsgold:     '#f5c842',
        gssilver:   '#a0aec0',
        gsbronze:   '#c47b3a',
        gstext:     '#e8e8f4',
        gsmuted:    '#6b6b8a',
      },
    },
  },
  plugins: [],
}
