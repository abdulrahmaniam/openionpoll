import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#66FCF1',   // Neon Cyan (Primary buttons, highlights)
          secondary: '#45A29E', // Deep Teal (Accents, borders, active states)
          accent: '#C5C6C7',    // Light Gray (Alerts, muted elements)
        },
        surface: {
          light: {
            bg: '#E8EEF2',      // Unique "Arctic Ice" (Not plain white)
            card: '#FFFFFF',    // Pure white for elevated surfaces
            text: '#0B0C10',    // Near-black for maximum contrast
            muted: '#45A29E',   // Teal for secondary text
            border: '#C5C6C7'   // Soft gray borders
          },
          dark: {
            bg: '#0B0C10',      // Deep void (Matches your image)
            card: '#1F2833',    // Dark slate (Matches your image)
            text: '#FFFFFF',    // Clean white for readability
            muted: '#C5C6C7',   // Light gray (Matches your image)
            border: '#45A29E'   // Teal borders (Matches your image)
          }
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;