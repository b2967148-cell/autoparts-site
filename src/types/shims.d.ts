/* The project is built by the hosted builder, which resolves these at bundle
   time but ships no type packages. Declaring them here keeps `tsc --noEmit`
   useful: it cannot type-check React itself, but it does catch the things that
   actually break a page — undefined identifiers, wrong arity, missing imports. */
declare module '@instinct/files';

declare module '*.css';
declare module '*.webp' { const url: string; export default url; }
declare module '*.png' { const url: string; export default url; }
declare module '*.jpg' { const url: string; export default url; }
declare module '*.svg' { const url: string; export default url; }
declare module '*.zip' { const url: string; export default url; }
declare module '*.json' { const value: any; export default value; }
