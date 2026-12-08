const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'),
        surface: c('surface'),
        ink: c('ink'),
        muted: c('muted'),
        line: c('line'),
        brand: c('brand'),
        'brand-soft': c('brand-soft'),
        accent: c('accent'),
        navy: c('navy'),
        sun: c('sun'),
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(18px)' }, to: { opacity: 1, transform: 'none' } },
        float: { '50%': { transform: 'translateY(-10px)' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        lineUp: { from: { transform: 'translateY(110%)' }, to: { transform: 'translateY(0)' } },
        popIn: { '0%': { opacity: 0, transform: 'scale(.4)' }, '70%': { transform: 'scale(1.15)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        slideIn: { from: { opacity: 0, transform: 'translateX(-24px)' }, to: { opacity: 1, transform: 'none' } },
        gradientMove: { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        blob: { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '33%': { transform: 'translate(40px,-30px) scale(1.1)' }, '66%': { transform: 'translate(-30px,25px) scale(.95)' } },
        shine: { from: { transform: 'skewX(-20deg) translateX(-100%)' }, to: { transform: 'skewX(-20deg) translateX(450%)' } },
      },
      animation: {
        fadeUp: 'fadeUp .6s ease-out both',
        tick: 'fadeUp .45s ease-out both',
        float: 'float 5s ease-in-out infinite',
        'float-slow': 'float 7s ease-in-out infinite',
        fadeIn: 'fadeIn .8s ease-out both',
        lineUp: 'lineUp .8s cubic-bezier(.16,1,.3,1) both',
        popIn: 'popIn .5s cubic-bezier(.16,1,.3,1) both',
        slideIn: 'slideIn .6s cubic-bezier(.16,1,.3,1) both',
        gradient: 'gradientMove 6s ease-in-out infinite',
        blob: 'blob 14s ease-in-out infinite',
      },
      boxShadow: {
        card: '0 4px 20px -4px rgb(var(--ink) / 0.06), 0 12px 32px -12px rgb(var(--brand) / 0.14)',
      },
    },
  },
  plugins: [],
};