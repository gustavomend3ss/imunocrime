/** @type {import('tailwindcss').Config} */
// Identidade visual: "dossiê de campo". Cores-base do pack de recursos (verde floresta, papel,
// carimbo e dourado), mais um violeta "lâmina" para tudo que é laudo/imunologia.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // variantes de botão montadas dinamicamente em ui.tsx (btn-${variant})
  safelist: ['btn-ouro', 'btn-papel', 'btn-linha', 'btn-carimbo', 'btn-lamina'],
  theme: {
    extend: {
      colors: {
        mata: '#1C3129',
        breu: '#14231D',
        floresta: '#29493D',
        musgo: '#3C6553',
        papel: '#F5F1E8',
        kraft: '#D9C49C',
        tinta: '#26332D',
        carimbo: '#9C4039',
        ouro: '#C6A05D',
        brilho: '#E5C88A',
        lamina: '#6E5BA8',
        confirma: '#2F6B4A',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
        typed: ['"Special Elite"', '"Courier New"', 'monospace'],
      },
      fontSize: {
        // escala modular 1,25 a partir de 16 px
        xs: ['12px', '16px'],
        sm: ['14px', '20px'],
        base: ['16px', '24px'],
        lg: ['20px', '26px'],
        xl: ['25px', '30px'],
        '2xl': ['31px', '34px'],
        '3xl': ['39px', '40px'],
        '4xl': ['49px', '48px'],
        '5xl': ['61px', '58px'],
      },
      boxShadow: {
        folha: '0 1px 0 rgba(0,0,0,.18), 0 14px 28px -16px rgba(0,0,0,.65)',
        botao: 'inset 0 -3px 0 rgba(0,0,0,.22)',
        pino: '0 3px 0 #7d6233, 0 6px 14px rgba(0,0,0,.45)',
      },
    },
  },
  plugins: [],
};
