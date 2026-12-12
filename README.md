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
npm install        # also copies sql-wasm.wasm into public/
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

Requires Node.js 20+.

## How it works

```
content/
  catalog.json            home page sections and course order
  courses/<id>.json       one file per course: chapters, lessons, tests
src/
  app/                    Next.js App Router pages (all statically generated)
  components/             lesson shell, Monaco editor, output panel, sidebar
  lib/                    content loading, progress store, types
  runtimes/               language runners (see src/runtimes/README.md)
public/                   self-hosted WASM toolchains and workers
scripts/
  verify-solutions.mjs    runs every reference solution in a headless browser
```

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
node scripts/verify-solutions.mjs go rust python   # a subset
```

The script opens each course in headless Chromium, waits for the runtime to
load, runs every lesson's reference solution through `runTests`, and writes a
report to `test-results.json`.

## Deployment

Any Node host that runs Next.js works. Vercel works with no configuration.
The app sets `Cross-Origin-Embedder-Policy: credentialless` and
`Cross-Origin-Opener-Policy: same-origin` (see `next.config.ts`), which some
WASM runtimes need for `SharedArrayBuffer`. Keep these headers if you deploy
elsewhere or behind a CDN.

Set `NEXT_PUBLIC_SITE_URL` to your domain for correct sitemap and canonical URLs.

## A note on how this repository was rebuilt

The original source repository was lost. This repository was reconstructed
from the last production deployment:

- **Content:** every course, lesson, test, introduction and "what's next" page
  was extracted from the pre-rendered pages, with nothing rewritten.
- **UI:** rewritten from scratch to match the original design.
- **Runtimes:** the language runners were recovered from the production
  JavaScript bundle and are kept in `src/runtimes/recovered/runners.js`. That
  file is machine-formatted and still uses minified identifiers. Rewriting it
  as readable, per-language TypeScript modules is the main cleanup left, and
  `verify-solutions.mjs` is there to check that a rewrite didn't break anything.

## Status

`scripts/verify-solutions.mjs` runs every lesson's reference solution. Today
**1,504 of 1,538 lessons (97.8%) pass**, which is more than in the original
deployment. Rebuilding the site turned up several runtimes that were broken in
production, now fixed (look for `FIX(` comments in the code):

| Course(s) | Problem in production | Fix |
| --- | --- | --- |
| 8 Python finance/math courses | not registered, so they ran with the Go runtime | runner falls back by language |
| OCaml | generated program never returned its output | return the output buffer |
| Ruby | runtime prelude declared `class __HypercodeIO` (syntax error) | renamed |
| Rust | compiler warnings mixed into stdout | `#![allow(warnings)]` |
| Java | `onDiagnostic().destroy()` threw, so nothing ran | null-safe call |
| C# | missing modules, bogus satellite DLL references, no implicit usings | fixed boot config, vendored comlink |
| Three.js | CDN build `three@0.169.0/build/three.min.js` no longer exists | pinned the last UMD build (0.159.0) |
| Haskell | `do` blocks lost their indentation after the first line | keep indentation |

Known failures, all present in the original deployment too:

- **Swift (8 lessons), Haskell (8):** constructs the in-house transpilers don't handle yet
- **HolyC (6):** Aiwnios runtime output issues
- **classical-mechanics (5):** `sqrt`/`sin`/`cos` return wrong values in the ARM64 emulator used for C
- **Java (3):** TeaVM class-library gaps; `generics` hangs the compiler
- **C# (2):** `Math.PI` and some LINQ overloads are missing from WasmSharp's references
- **Zig (1):** `__multi3` compiler intrinsic missing
- **Go (1):** yaegi evaluates `defer` arguments inside loops incorrectly

## License

Hypercode's own code and course content are released under the [MIT License](LICENSE).

The toolchains bundled in `public/` and loaded from CDNs are third-party
software under their own licenses, including: Pyodide (MPL-2.0), yaegi
(Apache-2.0), TinyCC (LGPL-2.1), Miri / Rust standard library (MIT/Apache-2.0),
TeaVM (Apache-2.0), .NET runtime and Roslyn (MIT), WasmSharp (MIT), Zig (MIT),
Gleam (Apache-2.0), ruby.wasm (MIT) and Ruby (Ruby License / BSD-2-Clause),
Aiwnios (see upstream), webR (MIT), PGlite (Apache-2.0 / PostgreSQL License),
sql.js (MIT), Three.js (MIT) and Monaco Editor (MIT).
