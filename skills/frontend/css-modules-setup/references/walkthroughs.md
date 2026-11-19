# Setup walkthroughs

Load this reference for a worked example of a first compact setup, admitting the first shared module, or migrating a legacy profile.

Inspect, review, apply, then verify. Complete package installation and Vite, TypeScript, package, and CI integration yourself; the planner does not install packages or merge existing integration files.

## Minimal compact start

1. Put the versioned compact example in `compact-profile.json` inside the project root (`--profile-source` resolves inside `--root`), then inspect:

   ```sh
   node <css-modules-setup-skill>/scripts/audit.mjs \
     --root <project-root> --format human --check
   ```

2. Review the no-write plan. For a new Vite + React target, use `bootstrap` with `--profile-source compact-profile.json`. With `sharedApi.modules` omitted and `colors: false`, it needs no template values and creates helpers, a usable empty barrel, global layer setup, and verification configuration without a placeholder class.

3. Apply only after reviewing the exact write set:

   ```sh
   node <css-modules-setup-skill>/scripts/setup.mjs bootstrap \
     --root <project-root> --profile-source compact-profile.json \
     --format human --apply
   ```

4. Complete the printed agent-owned Vite/TypeScript/package integration, then inspect the resolved result with `show-config`. Run the actual recorded generation/typecheck command, the bundled `check.mjs --run-declarations` when enforcement is enabled, the relevant build, and a final read-only audit. Generated declarations/maps are reported separately from authored edits.

## Admit the first shared module later

When project review identifies the first reusable style, add it in a scoped edit:

1. Add its `name`, optional `export`, CSS `path`, and resolved `layer` to `sharedApi.modules` in the authored compact profile (normally `.agents/css-modules.json`). Keep the selected `sharedApi.admissionRule`, such as `project-review`.
2. Author the real `.module.css` file, publish it from the existing shared entry point, and update the intended consumer. Review these module, barrel, and consumer edits explicitly; `align` does not generate their contents.
3. Run `align` to validate the updated profile and write set, then run the recorded `css:generate` and `css:types` commands, the relevant build, and the bundled source checker. The generated declaration exposes the ordinary public classes when `publicClasses` is omitted.
4. Add `publicClasses` only when the project wants a frozen API. The checker then rejects both an authored class not on the list and a listed class removed from the module with `css-modules/shared-public-class`.

## Advanced choices and migration

Add `helpers`, `layers`, `sharedApi.modules`, `styles.entryPoint`, `styles.globalStylesheet`, `runtimeVerification`, `exceptions`, or `enforcement` only when the project needs them. An enabled `colors` object must name every palette/semantic file, theme owner, attribute, mode, and custom `modeMapping`; values are supplied through reviewed `--inputs` data. Set `lintEngine` only to override the discovered engine, for example `"oxlint"` in a project with no linter yet or in one that runs both linters.

For an existing legacy profile, first inspect and review the migration candidate. Apply only this explicit command:

```sh
node <css-modules-setup-skill>/scripts/setup.mjs migrate \
  --root <project-root> --to compact --authorize-migrate \
  --format human --apply
```

Read `references/migrations.md` for what the migration preserves, deletes, and blocks on.

Read `references/resolved-contract.md` for the complete field map, provenance labels, exact-one-owner rule, and static evidence limits. Read `adapters/vite-react.md` for the narrow integration steps required to make aliases, declaration generation, and production builds executable.
