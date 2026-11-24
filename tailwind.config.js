/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      // TODO: replace every hex below with the exact values from Figma (Dev Mode > color palette)
      colors: {
        primary: { DEFAULT: "#4F3CC9", dark: "#3B2BA3", light: "#EDEAFB" },
        success: { DEFAULT: "#1E9E5A", light: "#E3F5EB" },
        danger: { DEFAULT: "#E5352B", light: "#FDE8E7" },
        surface: "#FFFFFF",
        page: "#F7F7FB",
        ink: { DEFAULT: "#1A1A1A", muted: "#6B7280" },
      },
      fontFamily: {
        // TODO: confirm the font used in Figma
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
      },
      maxWidth: {
        app: "480px", // mobile-style container; widen with md:/lg: for desktop
      },
    },
  },
  plugins: [],
};
