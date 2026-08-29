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
          primary: '#3FAF78',   // Signature green (matches static site CTA)
          secondary: '#2F9364', // Deep green (hover / accent text)
          accent: '#52C18D',    // Intelligence green
        },
        surface: {
          light: {
            bg: '#F4F8F4',      // Static site light page
            card: '#FFFFFF',    // Pure white cards
            text: '#102017',    // Static light text-primary
            muted: '#536157',   // Static light text-secondary
            border: '#D4E1D7'   // Static light border-default
          },
          dark: {
            bg: '#0B1510',      // Static site dark page
            card: '#111D16',    // Static site dark surface/card
            text: '#E4F3E4',    // Static dark text-primary
            muted: '#9BAA9E',   // Static dark text-secondary
            border: '#264735'   // Static dark border-default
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