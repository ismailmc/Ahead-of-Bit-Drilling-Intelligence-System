/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mineral: {
          50: '#faf9f6',
          100: '#f5f4ef',
          150: '#eeede6',
          200: '#e5e3dc',
          300: '#d5d2c7',
          400: '#aba698',
          500: '#7d7768',
          600: '#5c574c',
          700: '#433f37',
          800: '#2c2924',
          900: '#1b1a17',
        },
        petroleum: {
          50: '#f0f7f4',
          100: '#dbede4',
          600: '#1e6b52',
          700: '#16523e',
          800: '#103d2e',
        },
        ochre: {
          50: '#fdf9f0',
          100: '#f9eed2',
          600: '#b87c1c',
          700: '#8f5e11',
          800: '#69430a',
        },
        rust: {
          50: '#fdf4f2',
          100: '#f9ded9',
          500: '#c24b32',
          600: '#a73b24',
          700: '#832c19',
        },
        slateeng: {
          50: '#f3f6f9',
          100: '#e3eaf1',
          600: '#345579',
          700: '#26405c',
        }
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'monospace'],
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        none: '0px',
        xs: '2px',
        sm: '3px',
      }
    },
  },
  plugins: [],
}
