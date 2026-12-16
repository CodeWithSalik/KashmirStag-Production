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
        // 1 PRIMARY — Deep Chinar Emerald (#0F3D2E)
        brand: {
          50: '#EEF5F2',
          100: '#D9EAE3',
          200: '#B2D4C6',
          300: '#7FB29D',
          400: '#498A70',
          500: '#23664C',
          600: '#154F3B',
          700: '#0F3D2E',
          800: '#0A2B20',
          900: '#071F17',
          950: '#04140F',
        },
        // 1 ACCENT — Kashmiri Garnet (#9E1B24, 7.9:1 white contrast)
        accent: {
          50: '#FDF2F3',
          100: '#FCE4E6',
          500: '#B8232D',
          600: '#9E1B24',
          700: '#80141C',
        },
        // Alias crimson to Accent Garnet for seamless consistency
        crimson: {
          50: '#FDF2F3',
          100: '#FCE4E6',
          500: '#B8232D',
          600: '#9E1B24',
          700: '#80141C',
        },
        // Muted Heritage Warmth (legacy token fallback — restrained neutral bronze)
        gold: {
          50: '#F8F5EE',
          100: '#EFE9DA',
          200: '#DED3BB',
          300: '#C8B896',
          400: '#B29B70',
          500: '#967E53',
          600: '#78633E',
          700: '#5C4B2D',
        },
        // 60% Warm Alabaster Canvas & 30% Soft Pashmina Stone Supporting Surfaces
        surface: {
          DEFAULT: '#FAF8F4',
          card: '#FFFFFF',
          secondary: '#EFEBE2',
          tertiary: '#E5DFD3',
          muted: '#E5DFD3',
          inverse: '#111E19',
          50: '#FAF8F4',
          100: '#EFEBE2',
          200: '#E5DFD3',
          300: '#D8D0C1',
          400: '#B2A898',
        },
        // High-Contrast Ink Hierarchy (WCAG AAA / AA+)
        text: {
          DEFAULT: '#111614',
          primary: '#111614',
          secondary: '#3E4742',
          tertiary: '#545F59',
          muted: '#545F59',
          inverse: '#FAF8F4',
          link: '#0F3D2E',
        },
        border: {
          DEFAULT: '#DDD6C8',
          subtle: '#EAE4DA',
          strong: '#C4BCAE',
          focus: '#0F3D2E',
          'surface-100': '#EFEBE2',
          'surface-200': '#DDD6C8',
          'surface-300': '#C4BCAE',
        },
        success: { DEFAULT: '#0F3D2E', light: '#EEF5F2' },
        warning: { DEFAULT: '#925814', light: '#FBF5EB' },
        error: { DEFAULT: '#9E1B24', light: '#FDF2F3' },
        info: { DEFAULT: '#0F3D2E', light: '#EEF5F2' },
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
        elevated: '0 10px 25px -5px rgb(15 61 46 / 0.10), 0 4px 10px -4px rgb(15 61 46 / 0.06)',
        overlay: '0 18px 36px -8px rgb(11 23 19 / 0.18), 0 6px 12px -4px rgb(11 23 19 / 0.08)',
        'brand-tint': '0 6px 18px -4px rgb(15 61 46 / 0.26)',
        'gold-tint': '0 6px 18px -4px rgb(17 30 25 / 0.16)',
        'crimson-tint': '0 6px 16px -4px rgb(158 27 36 / 0.24)',
      },
      animation: {
        'fade-in': 'fadeIn 0.18s ease-out',
        'slide-up': 'slideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
        'menu-pop': 'menuPop 0.12s cubic-bezier(0.16, 1, 0.3, 1)',
        'mask-reveal': 'maskReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-confirm': 'pulseConfirm 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        'liquid-heart': 'liquidHeart 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)',
        handoff: 'handoffFade 0.24s ease-out both',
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
        menuPop: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        maskReveal: {
          '0%': { opacity: '0.75', clipPath: 'inset(6% 0 0 0 round 1rem)' },
          '100%': { opacity: '1', clipPath: 'inset(0% 0 0 0 round 1rem)' },
        },
        pulseConfirm: {
          '0%': { transform: 'scale(0.96)' },
          '50%': { transform: 'scale(1.03)' },
          '100%': { transform: 'scale(1)' },
        },
        liquidHeart: {
          '0%': { transform: 'scale(0.82)' },
          '45%': { transform: 'scale(1.26)' },
          '75%': { transform: 'scale(0.94)' },
          '100%': { transform: 'scale(1)' },
        },
        handoffFade: {
          '0%': { opacity: '0', filter: 'blur(3px)', transform: 'translateY(3px)' },
          '100%': { opacity: '1', filter: 'blur(0px)', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
