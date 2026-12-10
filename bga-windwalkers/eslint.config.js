import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: ["vendor/**", "node_modules/**"],
  },
  js.configs.recommended,
  {
    // Ce fichier de config est un module ES, contrairement au code BGA.
    files: ["eslint.config.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
    },
  },
  {
    files: ["windwalkers.js"],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: "script",
      globals: {
        ...globals.browser,
        // Globales fournies par le framework BGA Studio, pas par le navigateur.
        define: "readonly",
        dojo: "readonly",
        declare: "readonly",
        ebg: "readonly",
        bgagame: "readonly",
        gameui: "readonly",
        // $ est l'alias BGA de document.getElementById (pas jQuery).
        $: "readonly",
        // Fonction de traduction BGA.
        _: "readonly",
        __: "readonly",
        g_gamethemeurl: "readonly",
        g_archive_mode: "readonly",
        g_replayFrom: "readonly",
      },
    },
    rules: {
      // Le code BGA est du JS navigateur classique: on cible les vraies
      // erreurs (variables non definies, code mort, bugs) sans imposer de
      // style, pour garder le diff utile sur un fichier de 7700 lignes.
      "no-unused-vars": ["warn", { args: "none" }],
      "no-console": "off",
      // Redeclarations de `var` dans des branches mutuellement exclusives:
      // inoffensif avec le hoisting, tres repandu dans ce fichier. En
      // avertissement pour que les vraies erreurs restent visibles.
      "no-redeclare": "warn",
      "no-useless-assignment": "warn",
    },
  },
];
