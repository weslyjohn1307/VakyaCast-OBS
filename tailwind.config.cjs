/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/template/body.html',
    './src/modules/**/*.js',
    './src/core/**/*.js',
    './src/features/**/*.js',
    './src/surfaces/**/*.js',
    './vendor/vakyacast_shader_engine.js'
  ],
  theme: {
    extend: {}
  },
  plugins: []
};
