/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#135bec", 50: "#eff6ff", 100: "#dbeafe", 200: "#bfdbfe", 700: "#1d4ed8" },
        "background-light": "#f6f6f8",
        "background-dark": "#101622",
        "surface-light": "#ffffff",
        "surface-dark": "#1f2937",
      },
      fontFamily: { display: ["Lexend", "sans-serif"] },
    },
  },
  plugins: [],
};
