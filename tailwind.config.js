/** @type {import('tailwindcss').Config} */
export default {
  // 'class' strategy allows us to manually toggle dark mode via a button later
  darkMode: 'class', 
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // The "Cream Upgrade" base colors
        cream: '#FFFDD0',
        charcoal: '#121212',
        'charcoal-light': '#1E1E1E',
        
        // Neon Ambient Glows
        violet: {
          DEFAULT: '#8b5cf6',
          glow: '#a78bfa',
        },
        gold: {
          DEFAULT: '#eab308',
          glow: '#facc15',
        },
      },
      // Custom box shadows for the ambient glow effects
      boxShadow: {
        'glow-violet': '0 0 20px rgba(139, 92, 246, 0.5)',
        'glow-gold': '0 0 20px rgba(234, 179, 8, 0.5)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      fontFamily: {
        // We will import a premium font in the next step, but setting the fallback now
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};