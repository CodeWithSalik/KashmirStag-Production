/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary Action & Brand Authority — Deep Chinar Emerald (#0F3D2E)
        brand: {
          50: '#F2F7F5',
          100: '#DCE9E3',
          200: '#B8D3C7',
          300: '#84B4A0',
          400: '#4F8F75',
          500: '#2B6E53',
          600: '#16523E',
          700: '#0F3D2E',
          800: '#0B3024',
          900: '#072219',
          950: '#041610',
        },
        // Heritage Highlight — Warm Saffron Gold (#C68B2C)
        gold: {
          50: '#FBF7EE',
          100: '#F5EBD6',
          200: '#E8D2A3',
          300: '#D9B468',
          400: '#CE9E43',
          500: '#C68B2C',
          600: '#A8711D',
          700: '#855615',
        },
        // Urgency & Sale Accent — Rich Crimson (#B91C1C)
        crimson: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          600: '#B91C1C',
          700: '#991B1B',
        },
        // 60% Warm Alabaster Canvas & 30% Soft Pashmina Stone Structural Surfaces
        surface: {
          DEFAULT: '#FAF9F6',
          card: '#FFFFFF',
          secondary: '#F2EFE9',
          tertiary: '#EAE4DA',
          muted: '#EAE4DA',
          inverse: '#0B1713',
          50: '#FAF9F6',
          100: '#F2EFE9',
          200: '#EAE4DA',
          300: '#DDD5C7',
          400: '#B7AEA0',
        },
        // WCAG AA+ Contrast Text Hierarchy
        text: {
          DEFAULT: '#141B18',
          primary: '#141B18',
          secondary: '#44504A',
          tertiary: '#5C6862',
          muted: '#5C6862',
          inverse: '#FAF9F6',
          link: '#0F3D2E',
        },
        border: {
          DEFAULT: '#E4DFD5',
          subtle: '#EDE9E0',
          strong: '#CEC6B8',
          focus: '#0F3D2E',
          'surface-100': '#F2EFE9',
          'surface-200': '#E4DFD5',
          'surface-300': '#CEC6B8',
        },
        success: { DEFAULT: '#15803D', light: '#DCFCE7' },
        warning: { DEFAULT: '#C68B2C', light: '#FBF7EE' },
        error: { DEFAULT: '#B91C1C', light: '#FEF2F2' },
        info: { DEFAULT: '#0F3D2E', light: '#F2F7F5' },
      },
      fontFamily: {
        sans: [
          'var(--font-sans)',
          'Plus Jakarta Sans',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'sans-serif',
        ],
        serif: [
          'var(--font-serif)',
          'Playfair Display',
          'Georgia',
          'serif',
        ],
        display: [
          'var(--font-serif)',
          'Playfair Display',
          'Georgia',
          'serif',
        ],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(15 61 46 / 0.05), 0 1px 2px -1px rgb(15 61 46 / 0.04)',
        elevated: '0 10px 25px -5px rgb(15 61 46 / 0.09), 0 4px 10px -4px rgb(15 61 46 / 0.05)',
        overlay: '0 18px 36px -8px rgb(11 23 19 / 0.16), 0 6px 12px -4px rgb(11 23 19 / 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'slide-in-right': 'slideInRight 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
