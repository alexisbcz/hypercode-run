/**
 * tailwind runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let nZ = false;

async function nY(e: any) {
  return {
    stdout: "",
    stderr: "",
    error: "",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><script src="https://cdn.tailwindcss.com" crossorigin="anonymous"></script></head><body class="p-4 bg-white">${e}</body></html>`,
  };
}

async function nK(e: any, t: any) {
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

export const tailwindRunner: Runner = {
  init: function () {
    return ((nZ = true), Promise.resolve());
  },
  isReady: function () {
    return nZ;
  },
  run: nY,
  runTests: nK,
};
