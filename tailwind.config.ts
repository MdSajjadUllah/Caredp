import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter Variable'", "Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        ink: { DEFAULT: "#0F1B2D", 700: "#26364D", 600: "#3B4A60", 500: "#566378", 400: "#606C80" },
        line: { DEFAULT: "#DDE3EB", soft: "#EAEEF3" },
        paper: { DEFAULT: "#F5F7FA", card: "#FFFFFF", tint: "#EEF3F9" },
        brand: { DEFAULT: "#1B4F8A", dark: "#123A66", deep: "#0E2A4D", light: "#EAF1FA", sky: "#A9C8EC" },
        teal: { DEFAULT: "#0F766E", light: "#E2F2F0" },
        privacy: { DEFAULT: "#006AA6", light: "#E3F0F8" },
        fairness: { DEFAULT: "#A3497E", base: "#CC79A7", light: "#F7EAF2" },
        efficiency: { DEFAULT: "#00785A", base: "#009E73", light: "#E2F3EE" },
        explain: { DEFAULT: "#8E5A00", base: "#E69F00", light: "#FBF1DE" },
        validation: { DEFAULT: "#1F6C99", base: "#56B4E9", light: "#E7F3FB" },
        ours: { DEFAULT: "#1B4F8A", base: "#1B4F8A", light: "#EAF1FA" },
        ok: { DEFAULT: "#1A7340", light: "#E3F3E9" },
        warn: { DEFAULT: "#8A5A00", light: "#FBF1DE" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,27,45,0.04), 0 1px 3px rgba(15,27,45,0.06)",
        lift: "0 4px 16px rgba(15,27,45,0.08)",
      },
      maxWidth: { page: "1180px" },
    },
  },
  plugins: [],
};

export default config;
