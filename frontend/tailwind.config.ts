import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#F7F8F6',
        surface: '#FFFFFF',
        rule: '#DDE2DC',
        ink: {
          DEFAULT: '#14181F',
          muted: '#525B68',
          subtle: '#76808E',
        },
        cobalt: {
          DEFAULT: '#1E40AF',
          hover: '#1D358F',
          soft: '#EFF4FF',
        },
        sage: {
          DEFAULT: '#15803D',
          soft: '#ECFDF3',
        },
      },
    },
  },
  plugins: [],
};

export default config;
