# Mechanical enforcement

Load this reference when the project enables checks in `.agents/css-modules.json`, when adding `css:check`, or when a checker finding needs an exception. Legacy `enforcement` and compact `checks` resolve to the same checker settings.

## One aggregate command

The project command recorded as `commands["css:check"]` should invoke the bundled checker with declaration verification:

```sh
node .agents/css-modules-harness/scripts/check.mjs \
  --root . \
  --run-declarations
```

The command runs the recorded `css:generate` and `css:types` commands once, reports those generated declaration outputs separately from authored edits, and then:

1. the `css-modules/*` TSX rules for state, class lookup, and inline styles, on the resolved lint engine (ESLint or Oxlint);
2. Stylelint rules for selectors, colors, layers, and `!important`;
3. cross-file checks for semantic tokens, shared exports/public classes, layer-ownership ambiguity, and external `composes` paths.

It never invokes `commands["css:check"]` recursively. It does not add generic application lint, test, build, or development commands to the CSS profile.

## Lint engine

The TSX rules use the compact profile's `lintEngine` when set. Otherwise, setup checks the project's lint config files and package scripts, then its dependencies. It selects ESLint when both engines appear or neither does. For Oxlint, setup installs `oxlint` and `oxc-parser`. For ESLint, it installs `eslint`, `@babel/eslint-parser`, and `@babel/core`. Both engines use Stylelint and the cross-file checks.

`check.mjs` loads ESLint and its Babel parser only for the ESLint engine. With Oxlint it runs the rules through `check-oxlint.mjs` and uses `oxc-parser` for the shared-export analysis, so an Oxlint project never needs ESLint installed. A project that runs both linters stays on ESLint unless the profile sets `lintEngine`.

## Oxlint adapter

With the Oxlint engine, the aggregate command already runs this adapter. For a faster TSX-only loop, run it on its own:

```sh
node .agents/css-modules-harness/scripts/check-oxlint.mjs \
  --root .
```

The adapter loads `harness/oxlint-plugin.mjs`, reads helper names, private boolean attributes, severity, and exceptions from the same project profile, and reports the same `css-modules/*` rule IDs as the ESLint adapter. On its own it covers only the TSX rules; `css:check` adds Stylelint and the cross-file contract checks.

Oxlint JavaScript plugins are currently alpha. Install the exact `oxlint` and `oxc-parser` versions recorded in the bundled `versions.json` and update them only through an explicit harness migration. Switching an installed project from Oxlint to ESLint is a `migrate` run; it removes the unused Oxlint adapter files.

## Migration severity

Start an existing project with:

```json
{
  "enforcement": {
    "severity": "warning",
    "privateBooleanAttributes": ["data-loading"]
  }
}
```

Warnings are reported but do not fail the command. Move to `error` only after the baseline is reviewed. Rule definitions and IDs do not change between the two levels.

Severity applies to the `css-modules/*` rules only. A file that fails to parse is reported as an error by both adapters and fails the command at either level, because no rule ran against it.

## Narrow exceptions

Record an exception only when an objective rule cannot model a required integration:

```json
{
  "kind": "rule",
  "rule": "css-modules/custom-property-style-only",
  "scope": "src/integrations/floating-menu.tsx",
  "match": "floatingStyles",
  "reason": "Floating UI owns computed positioning at this integration boundary."
}
```

The checker requires the rule ID and file glob. `match` narrows the exception to one diagnostic in that file. Keep the reason specific enough for a reviewer to decide whether the exception still exists.

## Rules at a glance

A matching narrow exception is the only suppression mechanism. Do not turn an analysis limit into a blanket exception. Read `references/rules.md` for what each rule proves and leaves unproven.

| Rule | Valid | Invalid |
| --- | --- | --- |
| `no-computed-key` | `styles.root`, `styles["root"]`, `SIZE_CLASS[size]` | `styles[key]`, `` styles[`size-${size}`] `` |
| `no-boolean-state-class` | `cx(styles.root, VARIANT_CLASS[variant])` | `cx(loading && styles.loading)` |
| `custom-property-style-only` | `style={{ "--_progress": progress }}`, `style={cssVars(...)}` | `style={{ opacity: progress }}` |
| `no-duplicate-state` | `disabled` alone | `disabled` plus `data-disabled` |
| `data-boolean-presence` | `data-loading={loading \|\| undefined}` | `data-loading={loading ?? undefined}`, `data-loading={false}` |
| `class-pattern` | `.button-icon` | `.buttonIcon` |
| `no-palette-in-component` | `var(--color-action-fg)` | a palette variable in a component module |
| `no-raw-color-in-component` | `currentColor`, `transparent`, `var(--role)` | `color: red`, `background: #fff` |
| `no-local-theme-selector` | theme selector in the recorded owner | `[data-theme="dark"]` in a component module |
| `layer-by-profile` | rules in the recorded layer | rules in another or extra layer |
| `keyframes-layer-by-profile` | shared `@keyframes` in the recorded layer | shared `@keyframes` outside it |
| `no-descendant-type` | `.root .title`, `.root h2.title` | `.root h2` |
| `no-important` | no `!important` | `!important` without an exception |
| `state-selector-shape` | `[aria-pressed="true"]`, `[data-loading]` | `[aria-pressed]`, `[data-loading="true"]` |
| `semantic-token-resolves` | `var(--role)` declared in a semantic file | `var(--missing-role)` in a color position |
| `shared-entry-export` | recorded export re-exports its CSS Module | missing, type-only, or wrong-module export |
| `shared-public-class` | class on the `publicClasses` list | unlisted class, or listed class removed |
| `layer-ownership-ambiguous` | one matching ownership glob | two matching ownership globs |
| `composes-path-resolves` | `composes: x from "#styles/atoms.module.css"` | a missing or outside path |

All IDs carry the `css-modules/` prefix.

The checker exposes unsupported export analysis as `uncertainties` and uses `status: "uncertain"` only when no warning or error finding exists. Uncertainty remains present alongside ordinary warnings; it exits successfully like other static limitations. `passed` means the supported checks found no violation, not exhaustive semantic proof.

## Judgment remains review work

The checker intentionally does not decide:

- whether two consumers are semantically related enough to share a class;
- whether a new public abstraction belongs in the project API;
- whether spacing or sizing values should use a scale;
- whether a local visual difference is desirable;
- which project boundary or composition strategy should be adopted.

The agent applies those decisions from the project profile and reports ambiguity. A linter must not silently turn a reference default into project architecture.
