/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cabinet: {
          darkest: '#0B1329',   // 1. Bleu nuit très sombre (fond principal ou sidebar)
          deepBlue: '#112B48',  // 2. Bleu profond / marine
          cobalt: '#1E6091',    // 3. Bleu cobalt / intermédiaire (boutons secondaires, liens)
          redVibrant: '#C81D25',// 4. Rouge vif / carmin (bouton principal, alertes, actions clés)
          burgundy: '#5C1D24',  // 5. Bordeaux / rouge sombre (contrastes, en-têtes élégants)
        }
      },
    },
  },
  plugins: [],
}