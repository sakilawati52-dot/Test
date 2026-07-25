import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        void: "#05060a",
        abyss: "#0a0c14",
        panel: "#0e1120",
        neon: {
          blue: "#3ecbff",
          violet: "#9b5cff",
          pink: "#ff5cf1",
        },
        border: "rgba(255,255,255,0.08)",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 20%, rgba(62,203,255,0.15), transparent 40%), radial-gradient(circle at 80% 30%, rgba(155,92,255,0.18), transparent 45%), radial-gradient(circle at 50% 90%, rgba(255,92,241,0.10), transparent 40%)",
      },
      boxShadow: {
        glow: "0 0 30px rgba(62,203,255,0.25)",
        "glow-violet": "0 0 30px rgba(155,92,255,0.28)",
      },
      animation: {
        float: "float 8s ease-in-out infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite",
        drift: "drift 24s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        drift: {
          "0%": { transform: "translate(0,0) rotate(0deg)" },
          "100%": { transform: "translate(-40px,-30px) rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
