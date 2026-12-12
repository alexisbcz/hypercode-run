// Copies runtime binaries that ship inside npm packages into public/,
// so their JS glue and WASM always come from the same version.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
const root = join(dirname(new URL(import.meta.url).pathname), "..");

const copies = [
  { pkg: "sql.js", file: "dist/sql-wasm.wasm", to: "public/sql-wasm.wasm" },
];

for (const { pkg, file, to } of copies) {
  const src = join(root, "node_modules", pkg, file);
  if (!existsSync(src)) {
    console.warn(`[copy-runtimes] missing ${src}`);
    continue;
  }
  const dest = join(root, to);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log(`[copy-runtimes] ${pkg}/${file} -> ${to}`);
}
