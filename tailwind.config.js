/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // <--- ESSA LINHA É OBRIGATÓRIA PARA O BOTÃO FUNCIONAR
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
