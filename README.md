# Skills

This repository has agent skills and the scripts that test how they behave. The sources are in `skills/`, grouped by domain.

## Catalog

### Frontend

#### CSS Modules

Background article: [Atoms, layers, types, tokens: a new CSS methodology built on CSS Modules](https://dev.to/a-dev/atoms-layers-types-tokens-a-new-css-methodology-built-on-css-modules-35ke)

| Skill                                                             | Invocation                   | Purpose                                                                    |
| ----------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------- |
| [`css-modules-setup`](skills/frontend/css-modules-setup/SKILL.md) | manual                       | read-only audit, plus explicit bootstrap, align, migrate, and verify modes |
| [`css-modules`](skills/frontend/css-modules/SKILL.md)             | model-invoked after adoption | styling edits that follow the project profile                              |

## Install skills

List the available skills:

```sh
npx skills add a-dev/skills --list
```

### Frontend CSS Modules

When you apply the plan, `css-modules-setup` creates a project profile and installs its schemas in the harness folder:

```text
.agents/
  css-modules.json
  css-modules-harness/
    assets/
      css-modules.compact.schema.json  # compact profile
      css-modules.schema.json          # legacy profile
```

`css-modules.json` records the decisions of your project, in the compact `css-modules-compact` format or in the supported legacy format. Edit this file. The skills and the harness read it.

The schemas define the profile structure for editor validation and autocomplete. Setup installs both schemas in `css-modules-harness/assets/`, also when checks are off. It points the `$schema` of the profile at the matching file, so editors can read the schemas offline. The audit and the checker ignore the `$schema` value. They read the schemas bundled with their own scripts. `show-config` shows the resolved contract and does not write it.

`audit` and `verify` do not write the profile or the schemas.

[`adapters/hosts.md`](skills/frontend/css-modules-setup/adapters/hosts.md) lists where each host keeps its skills, for the [`skills` CLI](https://www.skills.sh/). It also covers catalog verification, the shadow-copy rules, and the discovery check. That check rejects a copy when the copy drifts or shadows another install.

## Frontend CSS Modules harness

Only the two skill directories under `skills/frontend/` are needed for installation. The [tests and build fixtures](tests/css-modules/README.md) and [evaluations](evals/css-modules.md) run from a repository checkout.

The methodology is portable. Each stack adapter connects it to one framework and has its own declaration, build, contract, and browser fixtures. The browser tests run each fixture in the development server and in a production build.

| Adapter                                                                  | Preset         | Scope                                                      | Declarations                           |
| ------------------------------------------------------------------------ | -------------- | ---------------------------------------------------------- | -------------------------------------- |
| [Vite + React](skills/frontend/css-modules-setup/adapters/vite-react.md) | `vite-react@1` | reference adapter; TanStack Start included                 | `vite-css-modules` (`patchCssModules`) |
| [Astro](skills/frontend/css-modules-setup/adapters/astro.md)             | `astro@1`      | static `.astro` pages; no framework islands                | `vite-css-modules` (`patchCssModules`) |
| [Vite + Vue](skills/frontend/css-modules-setup/adapters/vite-vue.md)     | `vite-vue@1`   | Vue 3 single-page app with `<script setup lang="ts">`      | `vite-css-modules` (`patchCssModules`) |
| [Nuxt](skills/frontend/css-modules-setup/adapters/nuxt.md)               | `nuxt@1`       | Nuxt 4 with the `app/` directory and server-side rendering | `vite-css-modules` (`patchCssModules`) |
| [Next.js](skills/frontend/css-modules-setup/adapters/next.md)            | `next@1`       | Next.js 16 with the App Router and Turbopack               | `typed-css-modules`                    |

All adapters use the same baseline layers (`reset, base, atoms, ui`) and the same default helpers (`cx` and `cssVars`). Each adapter file lists what it does not cover, for example monorepos.

Some differences between adapters:

- **Next.js** writes local class names in camelCase, because Turbopack does not convert kebab-case keys. All other adapters write kebab-case classes.
- **Astro, Vue, and Nuxt**: the lint rules read script files only. Class access in `.astro` and `.vue` templates gets no lint coverage. For Vue and Nuxt, the typecheck still rejects an unknown class key.
- **Astro, Vue, and Nuxt**: the type checkers (`@astrojs/check` and `vue-tsc`) do not run with TypeScript 7 yet. Use TypeScript 6 for these projects.

[`versions.json`](skills/frontend/css-modules-setup/versions.json) records each adapter version and the dependency versions that its fixture was tested against. Another stack needs its own adapter and equivalent fixtures before the skills support it.

### Adoption flow

1. Install both skills into the project.
2. Start `css-modules-setup` in `audit` mode.
3. Review the choices that the audit found and any ambiguity.
4. Select `bootstrap` for an app with no decisions yet, or `align` for a compatible existing app.
5. Review the mutation plan before any file changes.
6. Verify `.agents/css-modules.json`, the configured commands, the real generated-project scenarios, and the disposable reference fixture.
7. Make sure that a second setup dry run proposes no changes.

Migration needs an explicit request. Audit and verification do not change authored source or configuration.

### Project contract

Setup creates a profile for one app. Later styling edits follow that profile. The profile records the aliases, the helpers, the shared API, the layer topology, optional semantic colors, and the CSS verification commands of the project.

The profile does not define spacing, sizing, typography, or shape scales. For those choices, follow the existing conventions of the project.

The profile versions three contracts separately: the portable methodology, the JSON schema, and the stack adapter. [`versions.json`](skills/frontend/css-modules-setup/versions.json) also records the skill package version and the oldest dependency versions that the adapter was tested against. The audit reads that manifest. It reports an unsupported version and does not rewrite it. A version change needs a migration plan that you request explicitly.

### Mechanical checks

If you turn on `enforcement` in the profile, setup installs a checker that runs ESLint, Stylelint, and the contract rules. The checker keeps your existing lint configuration.

```sh
node .agents/css-modules-harness/scripts/check.mjs \
  --root . \
  --run-declarations
```

The command runs these checks in this order:

1. the recorded declaration generator
2. the CSS typecheck
3. the TSX rules
4. the CSS rules
5. the contract checks that span files

You can start every rule at warning severity and change it to error when the project is ready. Rule IDs never change, so this change edits only the severity.

Review still decides which styles belong in the shared API, which semantics to couple, if the page looks right, and which spacing policy to use.

### Read-only audit

From this repository, run:

```sh
node skills/frontend/css-modules-setup/scripts/audit.mjs \
  --root /path/to/project \
  --format human
```

The audit only inspects files. It does not import Vite configuration, install packages, generate declarations, or write to the target project.

Use `--format json` for machine-readable output. Without `--check`, the audit only reports. It exits with `0` when it finishes, and with `2` only when it cannot run.

Add `--check` when CI runs the audit. The audit still does not write, but it changes the findings into exit codes:

- `0`: aligned, or only behavior remains to verify
- `1`: missing or drifted configuration
- `2`: ambiguity, an invalid profile, or an audit failure

### Setup planner

The bundled planner supports `audit`, `bootstrap`, `align`, `migrate`, `verify`, and `show-config`. By default, it prints a dry run. Writes need explicit flags.

```sh
node skills/frontend/css-modules-setup/scripts/setup.mjs bootstrap \
  --root /path/to/project \
  --profile-source /path/to/project/selected-profile.json \
  --inputs /path/to/project/setup-inputs.json
```

Only `bootstrap`, `align`, and an explicitly authorized `migrate` plan accept `--apply`. In `bootstrap` and `align`, an existing file with different content is a conflict. `migrate` can replace only the files in its reviewed plan, and only while their content still matches the baseline.

### Development checks

Use these commands when you develop this repository. Projects that use the skills do not need them.

Install the pinned development dependencies, then run all checks:

```sh
npm ci
npx playwright install chromium
npm run css:verify
```

For faster, narrower runs, use `css:check`, `css:oxlint`, `css:audit-fixture`, `css:eval:fixtures`, `css:evaluate`, `css:eval:grader`, `css:eval:run`, `css:fixture`, or `css:browser`.

Before running `css:browser` separately, run `npm run css:astro:install`, `npm run css:vue:install`, `npm run css:nuxt:install`, and `npm run css:next:install`. The full `css:verify` command includes these steps.

The fixtures cover:

- npm, pnpm, Yarn, and Bun
- the Vite + React, Astro, Vite + Vue, Nuxt, and Next.js adapters
- Vite config variants, and layer maps that use the reference names or rename them
- Codex and Claude Code discovery paths, duplicate installs, ownership, CI, and version drift
- safe repeated setup
- ESLint, Oxlint, Stylelint, and the contract rules
- declarations, TypeScript, alias composition, and semantic colors
- DOM state, accessibility behavior, and the cascade as Chromium computes it

The evaluation scenarios are in `evals/`. `evals/css-modules.json` and `evals/scripts/evaluate.mjs` are deterministic scorer tests over checked-in sample responses. Their pass count does not measure if models follow the skills.

The behavioral evaluation files are in these locations:

- behavioral cases: `evals/cases`
- immutable task blueprints and fixture preparation: `evals/fixtures`
- the run-record schema and template: `evals/schemas` and `evals/templates`
- grading from artifacts: `evals/scripts/grade-evaluation.mjs`

Live comparison evidence is a separate workflow (Task 31) that needs explicit permission. It is still pending. CI never calls models.

## Feedback and bugs

Your feedback helps. Please [open an issue](https://github.com/a-dev/skills/issues) when:

- a skill does something wrong or ignores the project profile
- the audit or the setup planner reports a wrong result
- an adapter does not work with your stack or your dependency versions
- you want an adapter for a different stack
- the documentation is unclear

For a bug, include the skill name, the host (for example Codex or Claude Code), the adapter, and the output of the audit:

```sh
node skills/frontend/css-modules-setup/scripts/audit.mjs \
  --root /path/to/project \
  --format json
```

Remove private paths or code from the output before you post it.
