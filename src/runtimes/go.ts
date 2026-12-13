/**
 * go runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let l = false;

let u: any = null;

async function c(e: any) {
  if (!l || !window._yaegiRun)
    return {
      stdout: "",
      stderr: "",
      error: "Go runtime is not loaded. Please wait for it to initialize.",
    };
  try {
    let t = window._yaegiRun(e);
    return {
      stdout: t.stdout ?? "",
      stderr: t.stderr ?? "",
      error: t.error ?? "",
    };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function f(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e;
        t = (t = (t = t.replace(/^\s*package\s+\w+\s*;?\s*\n/m, "")).replace(
          /^\s*import\s+"[^"]+"\s*\n/gm,
          "",
        )).replace(/^\s*import\s*\([\s\S]*?\)\s*\n/gm, "");
        let n = /func\s+main\s*\(\s*\)\s*\{/.exec(t);
        if (n) {
          let e = n.index,
            r = 0,
            i = e,
            s = false;
          for (let n = e; n < t.length; n++)
            if ("{" === t[n]) (r++, (s = true));
            else if ("}" === t[n] && (r--, s && 0 === r)) {
              i = n + 1;
              break;
            }
          t = t.slice(0, e) + t.slice(i);
        }
        return t.trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await c(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({
      name: r.name,
      passed: !s && i.stdout === r.expected,
      actual: a,
      expected: r.expected,
    });
  }
  return n;
}

let cF: any = {
  init: function () {
    return l
      ? Promise.resolve()
      : u ||
          (u = (async () => {
            try {
              if (
                (await new Promise<void>((e, t) => {
                  let n = document.createElement("script");
                  ((n.src = "/wasm_exec.js"),
                    (n.onload = () => e()),
                    (n.onerror = () => t(Error("Failed to load wasm_exec.js"))),
                    document.head.appendChild(n));
                }),
                !window.Go)
              )
                throw Error("Go WASM support not found");
              let e = new window.Go(),
                t = await WebAssembly.instantiateStreaming(fetch("/yaegi.wasm"), e.importObject);
              (e.run(t.instance), (l = true));
            } catch {
              l = false;
            }
          })());
  },
  isReady: function () {
    return l;
  },
  run: c,
  runTests: f,
};

export const goRunner: Runner = cF;
