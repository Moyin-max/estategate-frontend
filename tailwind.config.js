/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      // Colors taken from the Figma "color pallete"
      colors: {
        primary: {
          DEFAULT: "#4327AE", // main buttons, headings accents
          light: "#ECEBF9",   // light lavender backgrounds
          accent: "#604BD7",  // secondary purple
        },
        success: {
          DEFAULT: "#189461", // approved / valid
          light: "#D0EEE2",   // light mint background
          dark: "#1C895C",
        },
        danger: {
          DEFAULT: "#F33C21", // rejected / blocked / expired
          light: "#F5C0BD",
        },
        ink: {
          DEFAULT: "#1E1E1E", // main text
          muted: "#6B7280",   // TODO: confirm secondary text color in Figma
        },
        surface: "#FFFFFF",
        page: "#F7F7FB",      // TODO: confirm page background in Figma
      },
      fontFamily: {
        // TODO: confirm the font used in Figma
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px", // TODO: confirm in Figma
        btn: "12px",  // TODO: confirm in Figma
      },
      maxWidth: {
        app: "480px", // mobile-style container; widen with md:/lg: for desktop
      },
    },
  },
  plugins: [],
};
