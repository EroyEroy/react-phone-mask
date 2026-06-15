import { access, copyFile, readFile, writeFile } from "node:fs/promises";

const esmTypesPath = new URL("../dist/index.d.ts", import.meta.url);
const cjsTypesPath = new URL("../dist/index.d.cts", import.meta.url);

const esmTypesMapPath = new URL("../dist/index.d.ts.map", import.meta.url);
const cjsTypesMapPath = new URL("../dist/index.d.cts.map", import.meta.url);

const stylesTypesPath = new URL("../dist/styles.css.d.ts", import.meta.url);

const esmTypes = await readFile(esmTypesPath, "utf8");

await writeFile(
  cjsTypesPath,
  esmTypes.replace(
    "sourceMappingURL=index.d.ts.map",
    "sourceMappingURL=index.d.cts.map",
  ),
);

try {
  await access(esmTypesMapPath);
  await copyFile(esmTypesMapPath, cjsTypesMapPath);
} catch {
  // Declaration map is optional.
}

await writeFile(
  stylesTypesPath,
  ["declare const stylesheet: string;", "export default stylesheet;", ""].join(
    "\n",
  ),
);
