/** Colours recovered from the compiled NativeWind styles in the APK. */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2b8cee', soft: '#e8f2fd' },
        background: { DEFAULT: '#f6f7f8', dark: '#101922' },
        card: { DEFAULT: '#ffffff', dark: '#1c2630' },
        main: { DEFAULT: '#0d141b', dark: '#e0e6ed' },
        sub: { DEFAULT: '#4c739a', dark: '#94a3b8' },
      },
      fontFamily: { sans: ['Lexend_400Regular'] },
    },
  },
  plugins: [],
};
