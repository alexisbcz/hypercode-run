/**
 * typescript runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let e2 = false;

let e6: any = null;

let e8: any = null;

async function e4(e: any) {
  if (!e2 || !e8)
    return {
      stdout: "",
      stderr: "",
      error: "TypeScript compiler not loaded.",
    };
  try {
    let t = e8.transpileModule(e, {
        compilerOptions: {
          target: e8.ScriptTarget.ES2020,
          module: e8.ModuleKind.None,
          strict: false,
        },
      }).outputText,
      n = "",
      r = console.log;
    console.log = (...e) => {
      n += e.map((e) => ("string" == typeof e ? e : String(e))).join(" ") + "\n";
    };
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return {
      stdout: n,
      stderr: "",
      error: "",
    };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function e3(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false;
        for (let e of t) {
          let t = (e.match(/\{/g) || []).length,
            s = (e.match(/\}/g) || []).length;
          i || 0 !== r
            ? (n.push(e), (r += t - s) <= 0 && ((i = false), (r = 0)))
            : (e.match(/^\s*function\s+\w+/) ||
                e.match(/^\s*(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\(/) ||
                e.match(/^\s*interface\s+\w+/) ||
                e.match(/^\s*type\s+\w+\s*=/) ||
                e.match(/^\s*enum\s+\w+/) ||
                e.match(/^\s*class\s+\w+/)) &&
              ((i = true), n.push(e), (r += t - s) <= 0 && ((i = false), (r = 0)));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await e4(t),
      s = "" !== i.error;
    n.push({
      name: r.name,
      passed: !s && i.stdout === r.expected,
      actual: s ? i.error : i.stdout,
      expected: r.expected,
    });
  }
  return n;
}

export const typescriptRunner: Runner = {
  init: function () {
    return e2
      ? Promise.resolve()
      : e6 ||
          (e6 = (async () => {
            try {
              ((e8 = await import(/* webpackChunkName: "rt-typescript" */ "typescript")), (e2 = true));
            } catch (e) {
              throw ((e2 = false), (e6 = null), e);
            }
          })());
  },
  isReady: function () {
    return e2;
  },
  run: e4,
  runTests: e3,
};
