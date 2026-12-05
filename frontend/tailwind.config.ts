import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf4f6",
          100: "#fbe8ec",
          600: "#9f1239",
          700: "#881337",
          900: "#4c0519",
        },
      },
    },
  },
  plugins: [],
};

export default config;
