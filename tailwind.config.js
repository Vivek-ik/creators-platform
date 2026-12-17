/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] },
      colors: { ink: "#19191d", muted: "#777780", line: "#e9e9ec", canvas: "#f7f7f8", brand: "#5b35e8" },
      boxShadow: { panel: "0 8px 28px rgba(20,20,30,.06)", soft: "0 2px 8px rgba(20,20,30,.05)" }
    }
  },
  plugins: []
};