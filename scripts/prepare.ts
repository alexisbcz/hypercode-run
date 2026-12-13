// Generates the runtime files in public/ that are not committed:
//   - WASM binaries that ship inside npm packages (glue and binary stay in sync)
//   - the Web Workers, bundled from src/workers/*.ts
//   - public/_redirects for Cloudflare Pages (/<course> -> /<course>/introduction)
// Runs on postinstall and before dev/build.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const copies: { pkg: string; file: string; to: string }[] = [
  { pkg: "sql.js", file: "dist/sql-wasm.wasm", to: "public/sql-wasm.wasm" },
];

for (const { pkg, file, to } of copies) {
  const src = join(root, "node_modules", pkg, file);
  if (!existsSync(src)) {
    console.warn(`[prepare] missing ${src}`);
    continue;
  }
  const dest = join(root, to);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log(`[prepare] ${pkg}/${file} -> ${to}`);
}

const workers = ["java-worker", "rust-worker"];
await build({
  entryPoints: workers.map((w) => join(root, "src/workers", `${w}.ts`)),
  outdir: join(root, "public/workers"),
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "none",
  logLevel: "warning",
});
console.log(`[prepare] built ${workers.map((w) => `public/workers/${w}.js`).join(", ")}`);

// The static export can't run the redirect in src/app/[courseId]/page.tsx on
// the server, so Pages does it. One rule per course keeps other paths untouched.
const courseIds = readdirSync(join(root, "content/courses"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -".json".length))
  .sort();
writeFileSync(
  join(root, "public/_redirects"),
  courseIds.map((id) => `/${id} /${id}/introduction 301`).join("\n") + "\n",
);
console.log(`[prepare] wrote public/_redirects (${courseIds.length} courses)`);
