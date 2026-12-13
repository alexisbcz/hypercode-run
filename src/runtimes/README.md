# Runtimes

Every course executes code entirely in the browser. `index.ts` exposes
`getRunner(courseId, language)`, which returns:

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

## Layout

| File | What it is |
| --- | --- |
| `index.ts` | `getRunner()`: registry lookup, then fallback by language, then Go |
| `registry.ts` | course id → runner, exactly as registered in production |
| `types.ts` | the `Runner` interface |
| `<language>.ts` | one module per runtime (`go.ts`, `python.ts`, `rust.ts`, `swift.ts`, …) |
| `arm64-emulator.ts` | ARM64 assembler + CPU emulator shared by `arm64.ts` and the C runtime |
| `globals.d.ts`, `modules.d.ts` | ambient types for loader globals and untyped packages |
| `../workers/*.ts` | Rust and Java Web Workers, bundled to `public/workers/` by `scripts/prepare.ts` |

The original source repository was lost, so these modules were **recovered from
the production bundle** of hypercode.run: the module holding the runner
registry was split out of the Turbopack chunks, reduced to the dependency
closure of the registry (scope-aware, so no UI code came along), re-pointed at
real npm packages, then split into one TypeScript module per runtime and typed
until it passes `strict` mode. Local identifiers are still the minifier's
(`e`, `t`, `nQ`…), and internals are typed loosely (`any`); the public surface
(`Runner`) is fully typed. Behavior matches production except where marked
`FIX(<language>)`. Rewriting a runtime into readable code is a welcome
contribution: `npm run test:e2e -- <courseId>` tells you whether the rewrite
still passes every lesson.

## Toolchains

| Courses | Runtime | Where it lives |
| --- | --- | --- |
| python and all Python-based math/physics/finance courses | Pyodide 0.26.2 | jsDelivr CDN |
| go | yaegi compiled to WASM | `public/yaegi.wasm`, `public/wasm_exec.js` |
| c, calculus*, circuits, classical-mechanics, coreutils, kernel, linked-lists, trees | TinyCC (Emscripten) compiling to ARM64, run on the in-house ARM64 emulator | `c.ts`, `arm64-emulator.ts`, `public/tcc/` |
| cpp, raytracer | in-house C++ interpreter | `cpp.ts` |
| rust | Miri compiled to WASM | `public/wasm-rustc/`, `src/workers/rust-worker.ts` |
| java | TeaVM javac in WASM | `public/java/`, `src/workers/java-worker.ts` |
| csharp | WasmSharp (Roslyn on .NET WASM) | `public/wasmsharp/` |
| zig | zig.wasm + stdlib tarball | `public/zig/` |
| gleam | Gleam compiler WASM + precompiled stdlib | `public/gleam/` |
| ruby | ruby.wasm (WASI) | `public/ruby/ruby.wasm.gz`, `@ruby/wasm-wasi` |
| holyc | Aiwnios (Emscripten) | `public/holyc/aiwnios.js` |
| r | webR 0.5.8 | `webr` package (assets from webr.r-wasm.org) |
| postgresql | PGlite | `@electric-sql/pglite` |
| sqlite, mysql | sql.js | `sql.js` (`public/sql-wasm.wasm` copied on install) |
| typescript | TypeScript compiler (`transpileModule`) | `typescript` package |
| kotlin, swift, scala, elixir, fsharp, ocaml, lua, perl | in-house source-to-JS transpilers | `<language>.ts` |
| haskell, lean | in-house interpreters | `haskell.ts`, `lean.ts` |
| arm64, x86 | in-house assemblers + CPU emulators | `arm64.ts`, `arm64-emulator.ts`, `x86.ts` |
| linux | in-house shell + virtual filesystem | `linux.ts` |
| redis | in-house Redis emulator | `redis.ts` |
| html, css, tailwind, threejs | iframe preview (Tailwind / Three.js from CDN) | `html.ts`, `tailwind.ts`, `threejs.ts` |
| javascript, algorithms, compiler, networking, … | native JS | `javascript.ts` |
| music, waves | Web Audio API | `audio.ts` |
