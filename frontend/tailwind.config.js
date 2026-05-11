/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { outfit: ["Outfit", "sans-serif"] },
      colors: {
        primary: { 400: "#2dd4bf", 500: "#14b8a6", 600: "#0d9488" },
        accent: { 400: "#38bdf8", 500: "#0ea5e9" },
        dark: { 900: "#0a0f1e", 800: "#0d1526", 700: "#111827", 600: "#1a2236" },
      },
    },
  },
  plugins: [],
};
