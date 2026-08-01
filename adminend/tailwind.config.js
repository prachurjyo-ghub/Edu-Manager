/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "#f8fafc",
        "on-background": "#0f172a",
        surface: "#f8fafc",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f1f5f9",
        "surface-container": "#e2e8f0",
        "surface-container-high": "#e2e8f0",
        "surface-variant": "#e2e8f0",
        "on-surface": "#0f172a",
        "on-surface-variant": "#64748b",
        primary: "#0052cc",
        "on-primary": "#ffffff",
        "primary-container": "#deebff",
        "on-primary-container": "#003d99",
        secondary: "#475569",
        "on-secondary": "#ffffff",
        "secondary-container": "#f1f5f9",
        "on-secondary-container": "#334155",
        outline: "#94a3b8",
        "outline-variant": "#e2e8f0",
        error: "#dc2626",
        "error-container": "#fee2e2",
        "on-error-container": "#991b1b",
        success: "#16a34a",
        "success-container": "#dcfce7",
        "on-success-container": "#166534",
        warning: "#d97706",
        "warning-container": "#fef3c7",
        "on-warning-container": "#92400e",
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
      maxWidth: {
        "container-max": "1280px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        jakarta: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        ambient: "0 8px 24px rgba(0, 82, 204, 0.08)",
        lift: "0 12px 32px rgba(0, 82, 204, 0.12)",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.4s infinite",
      },
    },
  },
  plugins: [],
};

module.exports = config;
