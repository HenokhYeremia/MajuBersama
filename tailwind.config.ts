import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#f5c400",
          green: "#123d2f",
          leaf: "#1e6b4f",
          ink: "#111111",
          mist: "#f7f8f2",
        },
      },
      boxShadow: {
        soft: "0 18px 45px rgba(17, 17, 17, 0.10)",
      },
    },
  },
  plugins: [],
} satisfies Config;
