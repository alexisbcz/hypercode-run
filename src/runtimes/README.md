# Runtimes

Every course executes code entirely in the browser. `index.ts` exposes
`getRunner(courseId)`, which returns:

```ts
interface Runner {
  init(): Promise<void>;          // load the toolchain (WASM, CDN script, worker...)
  isReady(): boolean;
  run(code): Promise<RunResult>;  // { stdout, stderr, error, generatedCode?, previewHtml? }
  runTests(code, tests): Promise<TestResult[]>;
}
```

Tests come from the lesson JSON. A test with `code` is a harness in which
`{{FUNC}}` is replaced by the learner's code (each runner extracts the relevant
functions/definitions first). A test without `code` compares the program's own
output with `expected`.

## `recovered/runners.js`

The original source repository was lost, so this file was **recovered from the
production bundle** of hypercode.run: the module holding the runner registry
was split out of the Turbopack chunks, reduced to the dependency closure of
the registry (scope-aware, so no UI code came along), re-pointed at real npm
packages and machine-formatted. Identifiers are still minified; behavior is
byte-for-byte what production ran. Rewriting a runner into readable TypeScript
is a welcome contribution: `scripts/verify-solutions.mjs` tells you whether
the rewrite still passes every lesson.

## Toolchains

| Courses | Runtime | Where it lives |
| --- | --- | --- |
| python and all Python-based math/physics/finance courses | Pyodide 0.26.2 | jsDelivr CDN |
| go | yaegi compiled to WASM | `public/yaegi.wasm`, `public/wasm_exec.js` |
| c, calculus*, circuits, classical-mechanics, coreutils, kernel, linked-lists, trees | TinyCC (Emscripten) | `public/tcc/` |
| cpp, raytracer | in-house C++ interpreter | `recovered/runners.js` |
| rust | Miri compiled to WASM | `public/wasm-rustc/`, `public/workers/rust-worker.js` |
| java | TeaVM javac in WASM | `public/java/`, `public/workers/java-worker.js` |
| csharp | WasmSharp (Roslyn on .NET WASM) | `public/wasmsharp/` |
| zig | zig.wasm + stdlib tarball | `public/zig/` |
| gleam | Gleam compiler WASM + precompiled stdlib | `public/gleam/` |
| ruby | ruby.wasm (WASI) | `public/ruby/ruby.wasm`, `@ruby/wasm-wasi` |
| holyc | Aiwnios (Emscripten) | `public/holyc/aiwnios.js` |
| r | webR 0.5.8 | `webr` package (assets from webr.r-wasm.org) |
| postgresql | PGlite | `@electric-sql/pglite` |
| sqlite, mysql | sql.js | `sql.js` (`public/sql-wasm.wasm` copied on install) |
| typescript | TypeScript compiler (`transpileModule`) | `typescript` package |
| kotlin, swift, scala, elixir, fsharp, ocaml, lua, perl | in-house source-to-JS transpilers | `recovered/runners.js` |
| haskell, lean | in-house interpreters | `recovered/runners.js` |
| arm64, x86 | in-house assemblers + CPU emulators | `recovered/runners.js` |
| linux | in-house shell + virtual filesystem | `recovered/runners.js` |
| redis | in-house Redis emulator | `recovered/runners.js` |
| html, css, tailwind, threejs | iframe preview (Tailwind / Three.js from CDN) | `recovered/runners.js` |
| javascript, algorithms, compiler, networking, … | native JS | `recovered/runners.js` |
| music, waves | Web Audio API | `recovered/runners.js` |

`src/workers-src/` holds the original TypeScript sources of the Java and Rust
workers (they survived as build assets) for reference.
