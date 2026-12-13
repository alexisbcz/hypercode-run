/**
 * arm64 runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";
import { A, G } from "./arm64-emulator";

let q = false;

function Z(e: any) {
  try {
    let t = A(e),
      n = G(t);
    return {
      stdout: n.stdout,
      error: n.error,
    };
  } catch (e) {
    return {
      stdout: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function Y(e: any) {
  let t = Z(e);
  return {
    stdout: t.stdout,
    stderr: "",
    error: t.error,
  };
}

async function K(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = Z(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({
      name: r.name,
      passed: !i && t.stdout === r.expected,
      actual: s,
      expected: r.expected,
    });
  }
  return n;
}

export const arm64Runner: Runner = {
  init: function () {
    return ((q = true), Promise.resolve());
  },
  isReady: function () {
    return q;
  },
  run: Y,
  runTests: K,
};
