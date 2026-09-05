/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#146B41",
          dark: "#0F5732",
          light: "#E6F2EC",
        },
      },
      fontFamily: {
        display: ["Jost", "sans-serif"],
      },
    },
  },
  plugins: [],
};
