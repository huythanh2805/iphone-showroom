/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        background: "#F7F7F5",
        surface: "#FFFFFF",
        foreground: "#171717",
        muted: "#737373",
        border: "#E5E5E5",
        accent: "#0071E3",
        "accent-hover": "#0060C4",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'Inter'",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)",
      },
      maxWidth: {
        container: "1280px",
      },
    },
  },
};
