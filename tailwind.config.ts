import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        hockey: {
          blue: "#003366",
          red: "#c8102e",
          ice: "#e8f4f8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
