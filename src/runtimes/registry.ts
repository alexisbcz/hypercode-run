/**
 * Course id -> runtime, as registered in the production build. Courses that
 * are not listed here fall back by language (see index.ts) and then to Go.
 */
import type { Runner } from "./types";
import { arm64Runner } from "./arm64";
import { audioRunner } from "./audio";
import { cRunner } from "./c";
import { cppRunner } from "./cpp";
import { csharpRunner } from "./csharp";
import { elixirRunner } from "./elixir";
import { fsharpRunner } from "./fsharp";
import { gleamRunner } from "./gleam";
import { haskellRunner } from "./haskell";
import { holycRunner } from "./holyc";
import { htmlRunner, cssRunner } from "./html";
import { javaRunner } from "./java";
import { javascriptRunner } from "./javascript";
import { kotlinRunner } from "./kotlin";
import { leanRunner } from "./lean";
import { linuxRunner } from "./linux";
import { luaRunner } from "./lua";
import { mysqlRunner } from "./mysql";
import { ocamlRunner } from "./ocaml";
import { perlRunner } from "./perl";
import { postgresqlRunner } from "./postgresql";
import { pythonRunner } from "./python";
import { rRunner } from "./r";
import { redisRunner } from "./redis";
import { rubyRunner } from "./ruby";
import { rustRunner } from "./rust";
import { scalaRunner } from "./scala";
import { sqliteRunner } from "./sqlite";
import { swiftRunner } from "./swift";
import { tailwindRunner } from "./tailwind";
import { threejsRunner } from "./threejs";
import { typescriptRunner } from "./typescript";
import { x86Runner } from "./x86";
import { zigRunner } from "./zig";

export const runners: Record<string, Runner> = {
  postgresql: postgresqlRunner,
  zig: zigRunner,
  arm64: arm64Runner,
  c: cRunner,
  gleam: gleamRunner,
  r: rRunner,
  holyc: holycRunner,
  coreutils: cRunner,
  trees: cRunner,
  kernel: cRunner,
  "linked-lists": cRunner,
  calculus: cRunner,
  calculus2: cRunner,
  calculus3: cRunner,
  circuits: cRunner,
  "classical-mechanics": cRunner,
  linux: linuxRunner,
  javascript: javascriptRunner,
  typescript: typescriptRunner,
  ruby: rubyRunner,
  algorithms: javascriptRunner,
  "distributed-systems": javascriptRunner,
  "digital-logic": javascriptRunner,
  "pcb-design": javascriptRunner,
  threejs: threejsRunner,
  python: pythonRunner,
  graphs: pythonRunner,
  "linear-algebra": pythonRunner,
  statistics: pythonRunner,
  probability: pythonRunner,
  "discrete-math": pythonRunner,
  diffeq: pythonRunner,
  quantum: pythonRunner,
  genomics: pythonRunner,
  microgpt: pythonRunner,
  electromagnetism: pythonRunner,
  "advanced-linear-algebra": pythonRunner,
  "advanced-quantum": pythonRunner,
  thermodynamics: pythonRunner,
  "special-relativity": pythonRunner,
  "fluid-mechanics": pythonRunner,
  "general-relativity": pythonRunner,
  "nuclear-physics": pythonRunner,
  "particle-physics": pythonRunner,
  "number-theory": pythonRunner,
  optics: pythonRunner,
  cryptography: pythonRunner,
  cosmology: pythonRunner,
  astrophysics: pythonRunner,
  "plasma-physics": pythonRunner,
  "condensed-matter": pythonRunner,
  biophysics: pythonRunner,
  "mathematical-physics": pythonRunner,
  "complex-systems": pythonRunner,
  "chaos-theory": pythonRunner,
  "signal-processing": pythonRunner,
  "machine-learning": pythonRunner,
  "neural-networks": pythonRunner,
  "information-theory": pythonRunner,
  "abstract-algebra": pythonRunner,
  "real-analysis": pythonRunner,
  networking: javascriptRunner,
  compiler: javascriptRunner,
  haskell: haskellRunner,
  sqlite: sqliteRunner,
  redis: redisRunner,
  cpp: cppRunner,
  raytracer: cppRunner,
  music: audioRunner,
  waves: audioRunner,
  mysql: mysqlRunner,
  rust: rustRunner,
  lean: leanRunner,
  html: htmlRunner,
  css: cssRunner,
  tailwind: tailwindRunner,
  csharp: csharpRunner,
  java: javaRunner,
  kotlin: kotlinRunner,
  swift: swiftRunner,
  elixir: elixirRunner,
  scala: scalaRunner,
  fsharp: fsharpRunner,
  lua: luaRunner,
  perl: perlRunner,
  ocaml: ocamlRunner,
  x86: x86Runner,
};
