/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#062B23',
        forest: '#29493D',
        leaf: '#17634F',
        graphite: '#202624',
        cream: '#F5F1E8',
        paper: '#E1D5BC',
        arcade: '#FFAD20',
        gold: '#C6A05D',
        stamp: '#9C4039',
        lavender: '#A49ABF',
        cyan: '#22DCCB',
      },
      fontFamily: {
        title: ['"Barlow Condensed"', 'Impact', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 2px rgba(34,220,203,.55), 0 0 18px rgba(34,220,203,.35)',
        'glow-orange': '0 0 0 2px rgba(255,173,32,.7), 0 0 18px rgba(255,173,32,.35)',
        card: '0 2px 0 rgba(0,0,0,.25), 0 8px 18px rgba(0,0,0,.25)',
      },
    },
  },
  plugins: [],
};
