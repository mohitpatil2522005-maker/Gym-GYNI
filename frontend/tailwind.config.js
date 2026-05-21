/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          DEFAULT: "#fafafa",
          muted: "#f4f4f5",
          border: "#e4e4e7",
        },
        ink: {
          DEFAULT: "#18181b",
          muted: "#71717a",
        },
        accent: {
          DEFAULT: "#27272a",
          hover: "#3f3f46",
        },
      },
    },
  },
  plugins: [],
};
