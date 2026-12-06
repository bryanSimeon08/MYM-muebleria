import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Efectos visuales de terceros copiados de reactbits.dev (licencia MIT).
    // Se mantienen tal como vienen del autor, así que no se analizan con las
    // reglas del proyecto; el código propio (src/app, src/components/site,
    // src/components/ui, src/data, src/lib) sí se analiza completo.
    "src/components/reactbits/**",
    // Cliente de Prisma generado automáticamente (npm run postinstall).
    "src/generated/**",
  ]),
]);

export default eslintConfig;
