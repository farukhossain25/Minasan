/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          light: '#e3e8ef',
          dark: '#202631',
        },
        ink: {
          light: '#2d3748',
          dark: '#e8edf5',
        },
        muted: {
          light: '#6f7b8f',
          dark: '#9aa7b8',
        },
        accent: '#ea5350',
        success: '#2fb5a3',
      },
      borderRadius: {
        neu: '28px',
      },
      fontFamily: {
        bangla: ['Bangladeshi', 'Ami Bangladeshi', 'Hind Siliguri', 'Noto Sans Bengali', 'sans-serif'],
        jp: ['Noto Sans JP', 'sans-serif'],
      },
      boxShadow: {
        'neu-light': '9px 9px 18px #c3ccd8, -9px -9px 18px #ffffff',
        'neu-dark': '9px 9px 18px #151a22, -9px -9px 18px #2b3442',
        'neu-sm-light': '5px 5px 10px #c3ccd8, -5px -5px 10px #ffffff',
        'neu-sm-dark': '5px 5px 10px #151a22, -5px -5px 10px #2b3442',
        'neu-inset-light': 'inset 5px 5px 10px #c3ccd8, inset -5px -5px 10px #ffffff',
        'neu-inset-dark': 'inset 5px 5px 10px #151a22, inset -5px -5px 10px #2b3442',
      },
    },
  },
  plugins: [],
};
