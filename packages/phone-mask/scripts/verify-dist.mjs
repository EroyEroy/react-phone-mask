import { readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const distRoot = join(packageRoot, "dist");

const requiredFiles = [
  "index.js",
  "index.cjs",
  "index.d.ts",
  "index.d.cts",
  "styles.css",
  "styles.css.d.ts",
];

const forbiddenPatterns = [
  /__tests__/,
  /\.test\.d\.[cm]?ts$/,
  /src[\\/]test/,
  /dev-check\.d\.[cm]?ts$/,
  /vite\.config\.d\.[cm]?ts$/,
  /vitest\.config\.d\.[cm]?ts$/,
];

async function fileExists(path) {
  try {
    const fileStat = await stat(path);
    return fileStat.isFile();
  } catch {
    return false;
  }
}

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectFiles(entryPath)));
      continue;
    }

    files.push(entryPath);
  }

  return files;
}

for (const requiredFile of requiredFiles) {
  const exists = await fileExists(join(distRoot, requiredFile));

  if (!exists) {
    throw new Error(`Missing required dist file: ${requiredFile}`);
  }
}

const distFiles = await collectFiles(distRoot);
const forbiddenFiles = distFiles
  .map((file) => relative(distRoot, file))
  .filter((file) => forbiddenPatterns.some((pattern) => pattern.test(file)));

if (forbiddenFiles.length > 0) {
  throw new Error(
    `Forbidden files were emitted to dist:\n${forbiddenFiles.join("\n")}`,
  );
}

console.log("dist verification passed");
