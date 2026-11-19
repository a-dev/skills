import { readFile } from "node:fs/promises";

export const VITE_CONFIG_NAMES = [
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.js",
  "vite.config.mjs",
  "vite.config.cjs",
  "vite.config.cts",
];

const VERIFY_FALLBACK = "node scripts/setup.mjs verify --format human";

export function finding(id, status, detail, expected, actual, verifyCommand) {
  return {
    id,
    status,
    detail,
    ...(expected === undefined ? {} : { expected }),
    ...(actual === undefined ? {} : { actual }),
    ...(verifyCommand === undefined ? {} : { verifyCommand }),
  };
}

export async function readText(filePath) {
  return readFile(filePath, "utf8");
}

// The recorded css:verify command, or the bundled setup verifier.
export function verifyCommandFor(profile) {
  return profile.commands?.["css:verify"] ?? VERIFY_FALLBACK;
}

// The recorded css:verify command, or css:types when no verify command exists.
export function buildCheckCommandFor(profile) {
  return profile.commands?.["css:verify"] ?? profile.commands?.["css:types"];
}
