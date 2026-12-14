This repository contains Agent Skills plus executable harness artifacts. `package.json` runs the audit/setup/evaluation tests, disposable Vite + React, Astro, Vite + Vue, Nuxt, and Next.js build fixtures, and Playwright browser checks; there is no production application.

`skills/frontend/css-modules/SKILL.md` - per-edit CSS Modules conventions; model-invocable while styling.
`skills/frontend/css-modules-setup/SKILL.md` - explicitly invoked one-time bootstrap + alignment audit (`disable-model-invocation: true`; host command behavior varies).

The Astro fixture has its own `package.json` and lockfile, because `@astrojs/check` does not accept the root TypeScript 7. Install it with `npm run css:astro:install` before `css:browser`.

The Vite + Vue fixture has its own `package.json` and lockfile for the same reason: `vue-tsc` does not run with TypeScript 7. Install it with `npm run css:vue:install` before `css:browser`.

The Nuxt fixture has its own `package.json` and lockfile for the same reason. Install it with `npm run css:nuxt:install` before `css:browser`.

The Next.js fixture has its own `package.json` and lockfile, so that Next.js and `typed-css-modules` stay out of the root dependencies. It runs on TypeScript 7. Install it with `npm run css:next:install` before `css:browser`.

The canonical project-profile schema, version contract, stack/host adapters, templates, and audit/setup/source-check scripts live under `skills/frontend/css-modules-setup/`. Keep maintainer tooling outside the installable skills. Evaluations live under `evals/` and tests, build fixtures, and browser checks live under `tests/css-modules/`. Keep executable claims in the Markdown synchronized with those artifacts.
