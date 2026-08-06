/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B2A4A',
          deep: '#111E35',
          mid: '#243660',
          light: '#2E4275',
        },
        ochre: {
          DEFAULT: '#E8A33D',
          light: '#F0BC6A',
          muted: 'rgba(232, 163, 61, 0.15)',
          faint: 'rgba(232, 163, 61, 0.08)',
        },
        teal: {
          DEFAULT: '#2F8F82',
          light: '#3AADA0',
          muted: 'rgba(47, 143, 130, 0.15)',
          faint: 'rgba(47, 143, 130, 0.08)',
        },
        cream: {
          DEFAULT: '#F7F3EC',
          dark: '#EDE8DF',
        },
        graphite: {
          DEFAULT: '#4A5568',
          light: '#718096',
          faint: '#A0AEC0',
        },
        gold: {
          DEFAULT: '#E8A33D',
          light: '#F0BC6A',
          muted: 'rgba(232, 163, 61, 0.15)',
          faint: 'rgba(232, 163, 61, 0.08)',
        },
        chalk: {
          DEFAULT: '#F7F3EC',
          dark: '#EDE8DF',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.65rem',
      },
      letterSpacing: {
        widest2: '0.25em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'navy-sm': '0 4px 16px -2px rgba(27, 42, 74, 0.08)',
        'navy-md': '0 8px 32px -4px rgba(27, 42, 74, 0.12)',
        'navy-lg': '0 24px 48px -8px rgba(27, 42, 74, 0.16)',
        'ochre-glow': '0 0 24px rgba(232, 163, 61, 0.3)',
        'teal-glow': '0 0 20px rgba(47, 143, 130, 0.25)',
      },
      backgroundImage: {
        'ochre-gradient': 'linear-gradient(135deg, #E8A33D 0%, #F0BC6A 50%, #E8A33D 100%)',
        'navy-gradient': 'linear-gradient(135deg, #1B2A4A 0%, #243660 100%)',
      },
      animation: {
        'float': 'floating 5s ease-in-out infinite',
        'float-slow': 'floating 7s ease-in-out infinite 1s',
        'ochreShimmer': 'ochreShimmer 4s linear infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'fadeIn': 'fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};