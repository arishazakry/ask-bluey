/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        umich: {
          blue: "#00274C",
          maize: "#FFCB05",
          "blue-light": "#1A3A5C",
        },
      },
    },
  },
  plugins: [],
}

