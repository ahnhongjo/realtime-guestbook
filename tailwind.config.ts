import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#f6ecd4",
        apricot: "#f6b26b",
        blush: "#efc7b8",
        mint: "#bdd9bf",
        sky: "#b7d6e6",
        ink: "#2f241f",
        wall: "#f3eadf",
      },
      boxShadow: {
        note: "0 18px 38px rgba(81, 55, 34, 0.16)",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Georgia", "serif"],
      },
      backgroundImage: {
        cork:
          "radial-gradient(circle at 20% 20%, rgba(117, 87, 61, 0.08), transparent 28%), radial-gradient(circle at 80% 15%, rgba(117, 87, 61, 0.08), transparent 22%), linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0.1))",
      },
    },
  },
  plugins: [],
};

export default config;
