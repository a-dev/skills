# Disposable Vite + React reference fixture

Run these checks from the repository root after changing templates, audits, adapters, or runtime behavior. The stack fixtures live in `tests/css-modules/fixtures/`. See the [stack adapters](../../skills/frontend/css-modules-setup/adapters/) for their scope.

The Vite + React fixture is in `fixtures/vite-react/`. Verification copies it to a temporary directory before Vite generates declarations. Thus the canonical fixture and the target project do not change.

Run the deterministic build and type contract:

```sh
npm run css:fixture
```

It must:

- Generate declarations and declaration maps for every fixture CSS Module.
- Pass `tsc --noEmit` against the generated class interface.
- Pass a Vite production build, including external `composes` through the alias.
- Prove that typechecking fails for a CSS class lookup that is invalid on purpose.

The generated-project tests also follow the actual setup path for two custom cases:

1. A compact profile with zero shared modules. Setup creates the helpers, the global layers, and an empty barrel with no placeholder CSS. Then the test:
   - admits a real shared module through an explicit project review
   - runs the real declaration CLI, TypeScript, the build, and the source checks
   - verifies the inferred public classes
   - adds classes to and removes classes from a frozen list
2. A custom legacy profile that `migrate --to compact` migrates. The test compares the resolved choices before and after, keeps the aliases, helpers, and topology, and runs alignment again with no changes.

These tests record static-audit uncertainty separately from the stronger evidence of generated declarations, typechecking, and builds. They do not copy the maintained fixture into a target.

Install the Astro, Vue, Nuxt, and Next.js fixture dependencies as described in the [repository README](../../README.md) before running the browser assertions.

```sh
npm run css:browser
```

The spec in `browser-tests/reference.spec.mjs` covers the runtime behaviors that setup step 6 must prove:

- light, dark, and system semantic mappings
- Tab focus and Enter or Space activation
- disabled and loading suppression, and deterministic completion
- a pressed toggle with a meaningful false value
- caller classes and custom properties
- reduced motion
- a forced-colors rule that belongs to a component

Its disposable mutation controls remove the reduced-motion rule or the forced-colors rule. The related assertion must then fail. The spec reports DOM ARIA evidence separately from screen-reader announcement evidence. These browser tests do not claim screen-reader evidence.

The same spec builds the fixture with its real `vite.config.ts` and serves the production output. In a disposable copy, it reverses the fixture import order. Then it checks alias composition and the selected precedence of local styles over shared styles. The test helper closes and removes every temporary copy and server.

Do not copy the fixture into the production source of a target application. The fixture is evidence for the adapter. It is not a starter component for an application.
