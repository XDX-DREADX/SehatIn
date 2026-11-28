/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#F2F5F2',
          100: '#EEF2EE',
          200: '#E4EBE4',
          300: '#C5D3C6',
          400: '#A0B5A2',
          500: '#7A907C',
          600: '#677C69',
          700: '#556657',
          800: '#445146',
          900: '#364039',
        },
        canvas: '#F7F7F4',
        surface: '#FFFFFF',
        border: '#E6E6E0',
        // Semantic status colors
        status: {
          online: '#15803D',
          'online-bg': '#DCFCE7',
          offline: '#DC2626',
          'offline-bg': '#FEE2E2',
          observation: '#BE123C',
          'observation-bg': '#FFE4E6',
          consultation: '#78716C',
          'consultation-bg': '#F5F5F4',
          referred: '#1F2937',
        },
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
