/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4b5563',
          dark: '#374151',
          light: '#6b7280',
        },
        secondary: '#6b7280',
        accent: '#9ca3af',
      },
    },
  },
  plugins: [],
}

