/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brown: {
          50: "#FDF8F0",
          100: "#F5EFE0",
          200: "#E8DBC3",
          300: "#D4BE96",
          400: "#C4A574",
          500: "#B08D57",
          600: "#9C7542",
          700: "#8B5A2B",
          800: "#6B4423",
          900: "#4A2F18",
        },
        sage: {
          50: "#F0F4F1",
          100: "#DCE5DE",
          200: "#B9CDBF",
          300: "#8FB099",
          400: "#5E876B",
          500: "#3D5A45",
          600: "#2F4736",
          700: "#243529",
          800: "#19251D",
          900: "#0E1410",
        },
        paper: {
          light: "#FAF7F0",
          DEFAULT: "#F5F0E6",
          dark: "#E8DFCE",
        },
        ink: {
          DEFAULT: "#2C2416",
          light: "#5A4E3D",
        },
        terracotta: {
          500: "#A0522D",
          600: "#8B4520",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "Georgia", "serif"],
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "paper-texture":
          'url(\'data:image/svg+xml,%3Csvg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noise"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100" height="100" filter="url(%23noise)" opacity="0.03"/%3E%3C/svg%3E\')',
      },
    },
  },
  plugins: [],
};
