/**
 * html runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let nF = false;

function nH() {
  return ((nF = true), Promise.resolve());
}

function nV() {
  return nF;
}

async function nG(e: any) {
  let t;
  return {
    stdout: "",
    stderr: "",
    error: "",
    previewHtml:
      (t = e.trim().toLowerCase()).startsWith("<!doctype") || t.startsWith("<html")
        ? e
        : `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body { font-family: sans-serif; padding: 16px; margin: 0; }</style></head><body>${e}</body></html>`,
  };
}

async function nq(e: any, t: any) {
  return t.map((t: any) => {
    let n = "";
    if (t.code) {
      let r = t.code.replace("{{HTML}}", JSON.stringify(e)),
        i = console.log;
      console.log = (...e) => {
        n += e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
      };
      try {
        Function(r)();
      } catch (e) {
      } finally {
        console.log = i;
      }
    }
    return {
      name: t.name,
      passed: n === t.expected,
      actual: n,
      expected: t.expected,
    };
  });
}

export const htmlRunner: Runner = {
  init: nH,
  isReady: nV,
  run: nG,
  runTests: nq,
};

export const cssRunner: Runner = {
  init: nH,
  isReady: nV,
  run: nG,
  runTests: nq,
};
