export const VITE_CONFIG_NAMES = [
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.js",
  "vite.config.mjs",
  "vite.config.cjs",
  "vite.config.cts",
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
export const BUILD_ADAPTERS = {
  "vite-react": {
    label: "Vite",
    configId: "vite.config",
    configNames: VITE_CONFIG_NAMES,
    defineConfigModule: "vite",
  },
  astro: {
    label: "Astro",
    configId: "astro.config",
    configNames: ASTRO_CONFIG_NAMES,
    defineConfigModule: "astro/config",
    viteKey: "vite",
    inlineLayerOrder: true,
  },
};

export const APP_CONFIG_NAMES = new Set(
  Object.values(BUILD_ADAPTERS).flatMap(({ configNames }) => configNames),
);
