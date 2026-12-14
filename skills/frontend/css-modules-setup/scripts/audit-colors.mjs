import path from "node:path";

import { escapeRegExp, exists, resolveInside } from "./lib.mjs";
import { tokenizeJavaScript } from "./vite-analysis.mjs";
import { finding, readText, verifyCommandFor } from "./audit-shared.mjs";

async function readExistingFiles(root, projectPaths) {
  const texts = [];
  for (const projectPath of projectPaths) {
    const filePath = resolveInside(root, projectPath);
    if (await exists(filePath)) {
      texts.push(await readText(filePath));
    }
  }
  return texts;
}

// Inspect only direct writes in the recorded owner. A string elsewhere in
// the file (for example a preference list) says nothing about the assignment.
function ownerSchemes(source) {
  const tokens = tokenizeJavaScript(source);
  const schemes = new Set();
  let dynamic = false;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].value !== "." || tokens[i + 1]?.value !== "style" || tokens[i + 2]?.value !== ".")
      continue;
    const property = tokens[i + 3]?.value;
    let start;
    if (
      property === "colorScheme" &&
      tokens[i + 4]?.value === "=" &&
      tokens[i + 5]?.value !== "="
    ) {
      start = i + 5;
    } else if (
      property === "setProperty" &&
      tokens[i + 4]?.value === "(" &&
      tokens[i + 5]?.type === "string" &&
      tokens[i + 5].value === "color-scheme" &&
      tokens[i + 6]?.value === ","
    ) {
      start = i + 7;
    } else continue;
    const value = tokens[start];
    const next = tokens[start + 1];
    const complete =
      property === "setProperty" ? next?.value === ")" : !next || [";", "}"].includes(next.value);
    if (value?.type === "string" && complete) {
      if (["light", "dark", "light dark"].includes(value.value)) schemes.add(value.value);
    } else dynamic = true;
  }
  return { schemes, dynamic };
}

function themeModeFindings(colorTokens, globalCss, owner, profile) {
  const { schemes, dynamic } = ownerSchemes(owner);
  const css = globalCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const cssScheme = /(?:^|[;{])\s*color-scheme\s*:/m.test(css);
  const findings = [
    cssScheme || schemes.size || dynamic
      ? finding(
          "colors.color-scheme",
          "aligned",
          cssScheme ? profile.globalStylesheet : colorTokens.themeOwner,
        )
      : finding("colors.color-scheme", "missing", "color-scheme mapping is absent"),
  ];
  for (const mode of colorTokens.modes.filter((mode) => mode !== "system")) {
    const id = `colors.theme-mode.${mode}`;
    const selector = new RegExp(
      `\\[${escapeRegExp(colorTokens.themeAttribute)}\\s*=\\s*["']${escapeRegExp(mode)}["']\\]`,
    );
    if (selector.test(css)) findings.push(finding(id, "aligned", profile.globalStylesheet));
    else if (schemes.has(colorTokens.modeMapping?.[mode] ?? mode))
      findings.push(finding(id, "aligned", colorTokens.themeOwner));
    else if (dynamic)
      findings.push(
        finding(
          id,
          "not-verifiable",
          `Verify ${mode} at runtime in ${colorTokens.themeOwner}`,
          undefined,
          undefined,
          verifyCommandFor(profile),
        ),
      );
    else
      findings.push(
        finding(id, "missing", "Neither global CSS nor the theme owner maps this mode", mode),
      );
  }
  return findings;
}

async function scanComponentModules({ root, sourceFiles, colorTokens }, paletteTokens) {
  const moduleFiles = sourceFiles.filter((filePath) => filePath.endsWith(".module.css"));
  const paletteViolations = [];
  const themeSelectorViolations = [];
  const themeSelector = new RegExp(`\\[${escapeRegExp(colorTokens.themeAttribute)}(?:\\s*=|\\])`);

  for (const moduleFile of moduleFiles) {
    const css = await readText(moduleFile);
    const relativeModule = path.relative(root, moduleFile);
    if (
      [...paletteTokens].some((token) =>
        new RegExp(`var\\(\\s*${escapeRegExp(token)}(?:\\s*[,)]|\\s*$)`).test(css),
      )
    ) {
      paletteViolations.push(relativeModule);
    }
    if (themeSelector.test(css)) {
      themeSelectorViolations.push(relativeModule);
    }
  }

  return { scannedModules: moduleFiles.length > 0, paletteViolations, themeSelectorViolations };
}

function boundaryFindings(profile, scan) {
  // An empty scan proves nothing; only a scan that actually read component
  // modules may report these boundaries as aligned.
  const unscanned = (id) =>
    finding(
      id,
      "not-verifiable",
      `No component modules were found under ${profile.sourceFiles}`,
      undefined,
      undefined,
      profile.commands?.["css:check"] ?? profile.commands?.["css:types"],
    );
  return [
    !scan.scannedModules
      ? unscanned("colors.palette-boundary")
      : scan.paletteViolations.length === 0
        ? finding("colors.palette-boundary", "aligned", "Component modules avoid palette tokens")
        : finding(
            "colors.palette-boundary",
            "drifted",
            "Component modules consume primitive palette tokens",
            "semantic color roles only",
            scan.paletteViolations,
          ),
    !scan.scannedModules
      ? unscanned("colors.theme-ownership")
      : scan.themeSelectorViolations.length === 0
        ? finding(
            "colors.theme-ownership",
            "aligned",
            "Component modules do not own theme selectors",
          )
        : finding(
            "colors.theme-ownership",
            "drifted",
            "Component modules contain the application theme selector",
            profile.colorTokens.themeOwner,
            scan.themeSelectorViolations,
          ),
  ];
}

export async function auditColorTokens({ root, profile, sourceFiles, globalCss }) {
  const { colorTokens } = profile;
  if (!colorTokens.enabled) {
    return { findings: [] };
  }

  const [owner = ""] = await readExistingFiles(root, [colorTokens.themeOwner]);
  const findings = themeModeFindings(colorTokens, globalCss, owner, profile);

  const paletteTokens = new Set();
  for (const paletteCss of await readExistingFiles(root, colorTokens.paletteFiles)) {
    for (const match of paletteCss.matchAll(/(--[\w-]+)\s*:/g)) {
      paletteTokens.add(match[1]);
    }
  }
  findings.push(
    paletteTokens.size > 0
      ? finding(
          "colors.palette-definitions",
          "aligned",
          `${paletteTokens.size} palette tokens found`,
        )
      : finding("colors.palette-definitions", "missing", "No palette token definitions found"),
  );

  const semanticTexts = await readExistingFiles(root, colorTokens.semanticFiles);
  findings.push(
    semanticTexts.some((css) => /light-dark\s*\(/.test(css))
      ? finding("colors.semantic-mapping", "aligned", "light-dark semantic mapping found")
      : finding("colors.semantic-mapping", "missing", "No light-dark semantic mapping found"),
  );

  const scan = await scanComponentModules({ root, sourceFiles, colorTokens }, paletteTokens);
  findings.push(...boundaryFindings(profile, scan));
  return { findings };
}
