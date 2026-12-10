/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  plugins: ["prettier-plugin-tailwindcss"],
  // Tailwind 4 n'a plus de tailwind.config.ts a decouvrir: le plugin doit
  // pointer sur la feuille de style qui porte la configuration.
  tailwindStylesheet: "./src/styles/globals.css",
};
