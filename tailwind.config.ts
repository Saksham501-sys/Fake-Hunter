import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0B0E14",
        surface: "#131824",
        surfaceElevated: "#182032",
        text: "#E6EAF2",
        muted: "#94A3B8",
        border: "#1F2937",
        accent: {
          DEFAULT: "#38BDF8",
          secondary: "#818CF8",
          hover: "#7DD3FC",
          pass: "#34D399",
          fail: "#FB7185",
          flaky: "#FBBF24",
        },
        pass: "#34D399",
        fail: "#FB7185",
        flaky: "#FBBF24",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
}

export default config
