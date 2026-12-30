/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Remapped to the dreamy blush-pink romantic palette
        cream: '#FFF7F8',
        beige: '#FCEEF1',
        kraft: '#D989A0',
        brown: '#641C36',
        rose: '#D989A0',
        sage: '#C97B92',
        gold: '#D8BD86',
        burgundy: '#641C36',
        'burgundy-deep': '#4A1226',
        'brown-dark': '#4A1226',
        blush: '#F8DDE3',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Lora"', 'Georgia', 'serif'],
        hand: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        paper: '0 10px 28px -8px rgba(100, 28, 54, 0.14), 0 2px 8px rgba(217, 137, 160, 0.12)',
        polaroid: '0 14px 30px -8px rgba(100, 28, 54, 0.18), 0 4px 12px -2px rgba(217, 137, 160, 0.2)',
        wax: '0 6px 16px rgba(100, 28, 54, 0.38), inset 0 2px 4px rgba(255, 240, 244, 0.4)',
      },
    },
  },
  plugins: [],
};
