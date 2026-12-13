/**
 * rust runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { RunResult, Runner } from "./types";

let ny = false;

let nw: any = null;

let nv: any = null;

async function nx(e: any) {
  return nw && ny
    ? new Promise<RunResult>((t) => {
        let n: any = (e: any) => {
          if (e.data?.result !== undefined) {
            nw.removeEventListener("message", n);
            let r = String(e.data.result).replace(/\x1B\[[0-9;]*[mGKHF]/g, ""),
              i = r.trimStart().startsWith("error") || r.includes("error[");
            t({
              stdout: i ? "" : r,
              stderr: i ? r : "",
              error: i ? r : "",
            });
          }
        };
        // FIX(rust): silence compiler warnings (e.g. dead_code), which were mixed into
        // stdout and made correct solutions fail. Kept on line 1 so error line numbers don't shift.
        (nw.addEventListener("message", n),
          nw.postMessage({
            code: "#![allow(warnings)] " + e,
            printLast: false,
          }));
      })
    : {
        stdout: "",
        stderr: "",
        error: "Rust runner not initialized",
      };
}

async function n$(e: any, t: any) {
  let n = (function (e) {
      let t = /\bfn\s+main\s*\(\s*\)\s*\{/.exec(e);
      if (!t) return e.trim();
      let n = 0,
        r = t.index;
      for (; r < e.length;) {
        if ("{" === e[r]) n++;
        else if ("}" === e[r] && 0 == --n) return (e.slice(0, t.index) + e.slice(r + 1)).trim();
        r++;
      }
      return e.trim();
    })(e),
    r = [];
  for (let i of t) {
    let t = i.code ? i.code.replace("{{FUNC}}", n) : e,
      s = await nx(t);
    r.push({
      name: i.name,
      passed: !(s as any).error && (s as any).stdout === i.expected,
      actual: (s as any).error || (s as any).stdout,
      expected: i.expected,
    });
  }
  return r;
}

export const rustRunner: Runner = {
  init: function () {
    return ny
      ? Promise.resolve()
      : nv ||
          (nv = new Promise<void>((t, n) => {
            try {
              (((nw = new Worker("/workers/rust-worker.js", {
                type: "module",
              })).onmessage = (e) => {
                e.data?.loaded && ((ny = true), t());
              }),
                (nw.onerror = (e: any) => {
                  ((nv = null), n(Error(String(e.message || e))));
                }));
            } catch (e) {
              ((nv = null), n(e));
            }
          }));
  },
  isReady: function () {
    return ny;
  },
  run: nx,
  runTests: n$,
};
