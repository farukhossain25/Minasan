/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Foreground colors follow the active theme; fill colors stay dark
        // enough for white text in both light and dark mode.
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'accent-fill': 'rgb(var(--accent-fill-rgb) / <alpha-value>)',
        success: 'rgb(var(--success-rgb) / <alpha-value>)',
        'success-fill': 'rgb(var(--success-fill-rgb) / <alpha-value>)',
        base: { light: '#f5f6f8', dark: '#11161c' },
        ink: { light: '#202936', dark: '#edf1f6' },
        muted: { light: '#5f6b78', dark: '#9aa7b6' },
      },
      borderRadius: {
        sm: '10px',
        md: '14px',
        lg: '20px',
        xl: '26px',
        neu: '20px',
      },
      fontFamily: {
        sans: ['Hind Siliguri', 'Noto Sans Bengali', 'Noto Sans JP', 'sans-serif'],
        bangla: ['Bangladeshi', 'Ami Bangladeshi', 'Hind Siliguri', 'Noto Sans Bengali', 'sans-serif'],
        jp: ['Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'sans-serif'],
      },
      boxShadow: {
        soft: 'var(--shadow-sm)',
        card: 'var(--shadow-md)',
        dialog: 'var(--shadow-lg)',
        'neu-light': 'var(--shadow-sm)',
        'neu-dark': 'var(--shadow-sm)',
        'neu-sm-light': 'var(--shadow-sm)',
        'neu-sm-dark': 'var(--shadow-sm)',
        'neu-inset-light': 'none',
        'neu-inset-dark': 'none',
      },
      maxWidth: { '8xl': '88rem' },
    },
  },
  plugins: [],
};
