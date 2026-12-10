// TypeScript 7 verifie les imports a effet de bord, et Next ne declare que
// '*.module.css'. On declare les feuilles de style globales importees pour
// leur effet de bord (ex: `import "~/styles/globals.css"` dans layout.tsx).
declare module "*.css";
