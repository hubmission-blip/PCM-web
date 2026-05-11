import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f7ff",
          100: "#e8edff",
          500: "#5b6bff",
          600: "#4a59f0",
          700: "#3a47d6",
          900: "#1a2375",
        },
        ink: {
          900: "#0f0f12",
          700: "#2a2a31",
          500: "#5a5a64",
          300: "#bdbdc6",
          100: "#f3f3f5",
        },
      },
      fontFamily: {
        sans: ["Pretendard", "system-ui", "sans-serif"],
        serif: ["'Noto Serif KR'", "serif"],
      },
      boxShadow: {
        card: "0 4px 16px rgba(15,15,18,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
