import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageDir = resolve(__dirname, "..");
const repoRoot = resolve(packageDir, "../..");
const defaultSpecPath = resolve(repoRoot, "../t-learn-backend/api/openapi.bundled.yaml");
const outputPath = resolve(packageDir, "src/api/schema.d.ts");

const args = process.argv.slice(2);
const isCheckMode = args.includes("--check");
const positionalSpec = args.find((arg) => !arg.startsWith("--"));

const rawSpec = positionalSpec || process.env.OPENAPI_SPEC || defaultSpecPath;
const isRemoteUrl = /^https?:\/\//i.test(rawSpec);

function resolveLocalSpec(specArg) {
  const candidates = [
    process.env.INIT_CWD ? resolve(process.env.INIT_CWD, specArg) : null,
    resolve(repoRoot, specArg),
    resolve(process.cwd(), specArg),
  ].filter(Boolean);

  return candidates.find((candidate) => existsSync(candidate)) ?? candidates[0];
}

const specTarget = isRemoteUrl ? rawSpec : resolveLocalSpec(rawSpec);

if (!isRemoteUrl && !existsSync(specTarget)) {
  console.error(
    [
      `OpenAPI specification not found at: ${specTarget}`,
      "Pass a path or URL via OPENAPI_SPEC=<path-or-url> or CLI argument:",
      "  pnpm api:generate <path-to-openapi.bundled.yaml>",
    ].join("\n"),
  );
  process.exit(1);
}

function readSpecVersion(filePath) {
  if (process.env.OPENAPI_SPEC_VERSION) return process.env.OPENAPI_SPEC_VERSION.trim();
  if (isRemoteUrl) return "remote";
  try {
    const content = readFileSync(filePath, "utf8");
    const match = content.match(
      /^info:\s*\r?\n(?:[ \t]+.+\r?\n)*?[ \t]+version:\s*["']?([^\r\n"']+)["']?/m,
    );
    return match?.[1]?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

function readSpecCommit(filePath) {
  if (process.env.OPENAPI_SPEC_COMMIT) return process.env.OPENAPI_SPEC_COMMIT.trim();
  if (isRemoteUrl) return "remote";
  const specDir = dirname(filePath);
  for (const gitArgs of [
    ["-C", specDir, "log", "-n", "1", "--format=%H", "--", filePath],
    ["-C", specDir, "rev-parse", "HEAD"],
  ]) {
    try {
      const sha = execFileSync("git", gitArgs, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (sha) return sha;
    } catch {
      // ignore and try fallback
    }
  }
  return "unknown";
}

function normalizeLineEndings(content) {
  return content.replace(/\r\n/g, "\n");
}

function stripBannerComments(content) {
  return normalizeLineEndings(content).replace(/^(?:\/\/.*\n)+/, "");
}

function extractBannerValue(content, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = normalizeLineEndings(content).match(new RegExp(`^// ${escaped}:\\s*(.+)$`, "m"));
  return match?.[1]?.trim() ?? null;
}

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("openapi-typescript/package.json"));
const cliEntry = resolve(pkgDir, "bin/cli.js");

const specVersion = readSpecVersion(specTarget);
const specCommit = readSpecCommit(specTarget);

const banner = [
  "// Auto-generated from OpenAPI specification. Do not edit manually.",
  "// Regenerate via: pnpm api:generate",
  `// Spec version: ${specVersion}`,
  `// Spec commit: ${specCommit}`,
  "",
].join("\n");

if (isCheckMode) {
  if (!existsSync(outputPath)) {
    console.error(`Generated schema file not found at: ${outputPath}`);
    process.exit(1);
  }

  const tempDir = mkdtempSync(join(tmpdir(), "t-learn-openapi-"));
  const tempOutputPath = join(tempDir, "schema.d.ts");
  try {
    execFileSync(process.execPath, [cliEntry, specTarget, "-o", tempOutputPath], {
      stdio: "inherit",
    });

    const expectedBody = stripBannerComments(readFileSync(tempOutputPath, "utf8"));
    const currentRaw = readFileSync(outputPath, "utf8");
    const currentBody = stripBannerComments(currentRaw);
    const currentVersion = extractBannerValue(currentRaw, "Spec version");

    if (expectedBody !== currentBody || currentVersion !== specVersion) {
      console.error(
        [
          "OpenAPI types in packages/shared/src/api/schema.d.ts are out of date.",
          `Expected spec version: ${specVersion} (current: ${currentVersion ?? "missing"})`,
          "Run `pnpm api:generate` and commit the updated schema.d.ts.",
        ].join("\n"),
      );
      process.exit(1);
    }

    console.log(`OpenAPI types are up to date (spec version ${specVersion}).`);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
} else {
  mkdirSync(dirname(outputPath), { recursive: true });
  execFileSync(process.execPath, [cliEntry, specTarget, "-o", outputPath], {
    stdio: "inherit",
  });

  const generated = normalizeLineEndings(readFileSync(outputPath, "utf8"));
  writeFileSync(outputPath, `${banner}${generated}`, "utf8");
  console.log(
    `Generated OpenAPI types: ${outputPath} (spec version ${specVersion}, commit ${specCommit})`,
  );
}
