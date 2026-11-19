export const VITE_CONFIG_NAMES = [
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.js",
  "vite.config.mjs",
  "vite.config.cjs",
  "vite.config.cts",
];

export const NUXT_CONFIG_NAMES = [
  "nuxt.config.ts",
  "nuxt.config.mts",
  "nuxt.config.js",
  "nuxt.config.mjs",
];

export const ASTRO_CONFIG_NAMES = [
  "astro.config.mjs",
  "astro.config.js",
  "astro.config.ts",
  "astro.config.mts",
  "astro.config.cjs",
  "astro.config.cts",
];

// Each build adapter owns where its Vite settings live. Astro passes Vite
// options through the `vite` key of its own config, so the static analysis
// reads one level deeper there. Astro also bundles page CSS in import order,
// so a page that imports a module before its layout emits that module's layer
// first; inlineLayerOrder requires an inline layer statement in a layout head.
// styleTypesModule names the package whose CSSProperties type the cssVars
// helper returns. Vue SFC `<style module>` blocks get no generated declarations
// and bypass the module audits, so forbidStyleModuleBlocks rejects them.
// Nuxt emits the `css` config array before any component CSS, so
// globalStylesheetKey requires the global stylesheet there and nowhere else;
// srcDir is where `~/` and `@/` resolve. The declaration shim imports the Nuxt
// config outside Nuxt, so defineConfigName must be an explicit import.
export const BUILD_ADAPTERS = {
  "vite-react": {
    label: "Vite",
    configId: "vite.config",
    configNames: VITE_CONFIG_NAMES,
    defineConfigModule: "vite",
    styleTypesModule: "react",
  },
  "vite-vue": {
    label: "Vite",
    configId: "vite.config",
    configNames: VITE_CONFIG_NAMES,
    defineConfigModule: "vite",
    styleTypesModule: "vue",
    forbidStyleModuleBlocks: true,
  },
  astro: {
    label: "Astro",
    configId: "astro.config",
    configNames: ASTRO_CONFIG_NAMES,
    defineConfigModule: "astro/config",
    viteKey: "vite",
    inlineLayerOrder: true,
    styleTypesModule: "react",
  },
  nuxt: {
    label: "Nuxt",
    configId: "nuxt.config",
    configNames: NUXT_CONFIG_NAMES,
    defineConfigModule: "nuxt/config",
    defineConfigName: "defineNuxtConfig",
    viteKey: "vite",
    styleTypesModule: "vue",
    forbidStyleModuleBlocks: true,
    globalStylesheetKey: "css",
    srcDir: "app",
  },
};

export const APP_CONFIG_NAMES = new Set(
  Object.values(BUILD_ADAPTERS).flatMap(({ configNames }) => configNames),
);
