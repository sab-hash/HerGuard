import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Arial",
          "Noto Sans Ethiopic",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
      colors: {
        brand: {
          50: "#FBECE7",
          100: "#F5DDD4",
          200: "#F2C9BE",
          300: "#CCA097",
          400: "#B18882",
          500: "#A45338",
          600: "#9B4428",
          700: "#7D351E",
          800: "#502213",
          900: "#2D1810",
        },
        surface: {
          cream: "#F4F0EA",
          ivory: "#FFFFFB",
          stone: "#F5F4EF",
          border: "#EAE2DC",
          muted: "#6E5A53",
        },
      },
    },
  },
  plugins: [],
};

export default config;
