# Hypercode

**Learn programming by doing, entirely in your browser.**

Hypercode is a collection of 96 interactive courses (1,538 lessons, 5,494 tests).
Every lesson pairs a written explanation with an editor and a test suite, and
every language runs **client-side** through WebAssembly or in-browser
interpreters: no server, no account, nothing to install.

- **Languages:** Go, Rust, C, C++, Zig, Java, C#, Kotlin, Swift, Scala, Python,
  Ruby, R, TypeScript, JavaScript, Haskell, OCaml, F#, Elixir, Gleam, Lua, Perl,
  Lean, HolyC, ARM64 and x86-64 assembly
- **Systems:** Linux shell, coreutils, kernel primitives, a C compiler, networking,
  distributed systems
- **Data:** PostgreSQL (PGlite), SQLite, MySQL, Redis
- **Web:** HTML, CSS, Tailwind, Three.js
- **Math & science:** calculus, linear algebra, number theory, real analysis,
  quantum mechanics, relativity, cosmology, thermodynamics and 30+ more
- **Quant & AI:** options pricing, portfolio theory, risk, time series, neural
  networks, a GPT from scratch

Progress and your code are saved in `localStorage`.

## Quick start

```bash
npm install        # also runs scripts/prepare.ts (see below)
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

Requires Node.js 22.18+ (the scripts are TypeScript, run directly by Node).

`scripts/prepare.ts` runs on install and before `dev`/`build`. It copies
`sql-wasm.wasm` out of the `sql.js` package and bundles the Web Workers in
`src/workers/` into `public/workers/` with esbuild.

Type-check everything with `npm run typecheck`.

## How it works

```
content/
  catalog.json            home page sections and course order
  courses/<id>.json       one file per course: chapters, lessons, tests
src/
  app/                    Next.js App Router pages (all statically generated)
  components/             lesson shell, Monaco editor, output panel, sidebar
  lib/                    content loading, progress store, metadata, types
  runtimes/               one module per language runtime (see src/runtimes/README.md)
  workers/                Rust and Java Web Workers (bundled into public/workers/)
public/                   self-hosted WASM toolchains
scripts/
  prepare.ts              copies npm-shipped WASM, builds the workers
  verify-solutions.ts     runs every reference solution in a headless browser
```

Everything in the repository is TypeScript except the third-party toolchains
vendored in `public/` (dotnet, Gleam stdlib, Go's `wasm_exec.js`, TinyCC…),
which are served as-is.

Every page is pre-rendered at build time. Lesson Markdown (GFM, KaTeX math,
Shiki-highlighted code) is rendered on the server; only the editor and the
runtime run in the browser.

When you press **Run**, the lesson shell calls the course's runner:

1. `run(code)` executes the program and returns its output.
2. `runTests(code, tests)` runs the lesson's tests. A test either compares the
   program's output, or embeds your code into a harness (`{{FUNC}}` is replaced
   with your definitions) and compares that output with `expected`.

When every test passes, the lesson is marked complete.

### Lesson format

```jsonc
{
  "id": "generic-types",
  "title": "Generic Types",
  "chapterId": "generics",
  "content": "## Generic Structs\n\n...markdown...",
  "starterCode": "package main\n...",
  "solution": "package main\n...",
  "tests": [
    {
      "name": "Push and Pop ints",
      "code": "package main\n\nimport \"fmt\"\n\n{{FUNC}}\n\nfunc main() { ... }",
      "expected": "20 true\n10 true\n"
    }
  ]
}
```

To add a lesson, add an entry to the course's `lessons` array. To add a course,
create `content/courses/<id>.json`, list it in `content/catalog.json`, and make
sure `getRunner` in `src/runtimes/index.ts` resolves a runner for it (courses
without a dedicated runner fall back to the one for their `language`).

## Verifying the courses

```bash
npm run build && PORT=3000 npm start &
npm run test:e2e                 # all courses
node scripts/verify-solutions.ts go rust python    # a subset
```

The script opens each course in headless Chromium, waits for the runtime to
load, runs every lesson's reference solution through `runTests`, and writes a
report to `test-results.json`.

## Deployment

`npm run build` produces a static export in `out/` (1,831 pages, about 7,600
files), served as Cloudflare Workers static assets (`wrangler.jsonc`, no
Worker code, free plan):

```sh
npm run build
npm start        # wrangler dev: serve out/ locally with the same headers and redirects
npm run deploy   # wrangler deploy
```

Cloudflare reads two files that `public/` copies into `out/`:

- `_headers` sets `Cross-Origin-Embedder-Policy: credentialless` and
  `Cross-Origin-Opener-Policy: same-origin`, which several WASM runtimes need
  for `SharedArrayBuffer`. `next dev` sets the same headers from `next.config.ts`.
- `_redirects` sends `/<course>` to `/<course>/introduction`. It is generated
  by `scripts/prepare.ts`.

Cloudflare limits a single asset to 25 MiB, so the three files above that size
(`ruby/ruby.wasm`, Miri's `miri.opt.*.wasm` and `libcore-*.rlib`) are stored as
`.gz` and inflated in the browser with `DecompressionStream`. Any static host
works if it sends those two headers and serves `.gz` files without a
`Content-Encoding` header.

Set `NEXT_PUBLIC_SITE_URL` to your domain for correct sitemap, canonical and
Open Graph URLs. It defaults to `https://hypercode.alexisbouchez.com`, the
original deployment's domain.

## A note on how this repository was rebuilt

The original source repository was lost. This repository was reconstructed
from the last production deployment:

- **Content:** every course, lesson, test, introduction and "what's next" page
  was extracted from the pre-rendered pages, with nothing rewritten.
- **UI:** rewritten from scratch to match the original design.
- **Runtimes:** the language runners were recovered from the production
  JavaScript bundle, split into one TypeScript module per runtime and typed
  until they pass `strict` mode. Local identifiers are still the minifier's,
  so giving them real names is the main cleanup left; `verify-solutions.ts`
  is there to check that a rewrite didn't break anything.
- **Workers:** the Java worker's original TypeScript source survived; the Rust
  worker (Miri on an in-memory WASI filesystem) was recovered from its bundle
  and converted to TypeScript the same way.

## Status

`scripts/verify-solutions.ts` runs every lesson's reference solution. Today
**1,532 of 1,538 lessons (99.6%) pass**, more than in the original deployment.
Rebuilding the site turned up runtimes that were broken in production, now
fixed (look for `FIX(` comments in the code):

| Course(s) | Problem in production | Fix |
| --- | --- | --- |
| 8 Python finance/math courses | not registered, so they ran with the Go runtime | runner falls back by language |
| OCaml | generated program never returned its output | return the output buffer |
| Ruby | runtime prelude declared `class __HypercodeIO` (syntax error) | renamed |
| Rust | compiler warnings mixed into stdout | `#![allow(warnings)]` |
| Java | `onDiagnostic().destroy()` threw, so nothing ran; some programs hung forever | null-safe call; 30 s timeout + worker restart |
| C# | missing modules, bogus satellite DLLs, no implicit usings, trimmed BCL (`Math.PI`, `Sum()`…) | fixed boot config, vendored comlink, BCL shims |
| C (classical-mechanics…) | tests dropped the solution's `#include`s, so `cos`/`sqrt` had no prototype | includes are hoisted into the test program |
| HolyC | Aiwnios ignores programs with `for (I64 i = …)` and `auto` | declarations hoisted, `auto` inferred from literals |
| Swift | transpiler lacked closures, implicit `self`, `if let`, switch… (7/15 passed) | transpiler rewritten, 15/15 |
| Haskell | expression/pattern handling too naive (3/16 passed) | precedence parser + pattern compiler, 16/16 |
| Three.js | CDN build `three@0.169.0/build/three.min.js` no longer exists | pinned the last UMD build (0.159.0) |
| Math-heavy lessons | LaTeX escapes (`\frac`, `\right`…) were eaten, so formulas rendered as raw text | escapes repaired before rendering |
| 46 courses | (rebuild bug) course ids shown as titles, broken descriptions | titles/descriptions re-extracted from production |

Known failures, all caused by the bundled toolchain binaries:

- **Java (3):** TeaVM class library lacks `Throwable.getMessage()` and `Integer::sum`; `generics` hangs the compiler (now times out)
- **Go (1):** yaegi evaluates `defer` arguments inside loops incorrectly
- **Zig (1):** printing floats needs the `__multi3` compiler-rt intrinsic, which the in-browser compiler doesn't link
- **HolyC (1):** Aiwnios float formatting (`floating-point`)

## Differences from the original deployment

Checked page by page against a mirror of the last production deployment
(1,731 pages): every page exists, titles/descriptions/canonical/Open Graph
tags match on all of them, and visible text matches except for:

- **Removed:** the Discord link (its invite has expired) and the PalmFrame
  feedback widget.
- **Changed:** the GitHub link points to this repository (the original repo
  is gone).
- **Fixed:** math and Markdown that production rendered broken (see above).

## License

Hypercode's own code and course content are released under the [MIT License](LICENSE).

The toolchains bundled in `public/` and loaded from CDNs are third-party
software under their own licenses, including: Pyodide (MPL-2.0), yaegi
(Apache-2.0), TinyCC (LGPL-2.1), Miri / Rust standard library (MIT/Apache-2.0),
TeaVM (Apache-2.0), .NET runtime and Roslyn (MIT), WasmSharp (MIT), Zig (MIT),
Gleam (Apache-2.0), ruby.wasm (MIT) and Ruby (Ruby License / BSD-2-Clause),
Aiwnios (see upstream), webR (MIT), PGlite (Apache-2.0 / PostgreSQL License),
sql.js (MIT), Three.js (MIT) and Monaco Editor (MIT).
