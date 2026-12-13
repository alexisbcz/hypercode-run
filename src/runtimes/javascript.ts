/**
 * javascript runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let eQ = false;

async function e0(e: any) {
  try {
    let t = "",
      n = console.log;
    console.log = (...e) => {
      t += e.map((e) => ("string" == typeof e ? e : String(e))).join(" ") + "\n";
    };
    try {
      Function(e)();
    } finally {
      console.log = n;
    }
    return {
      stdout: t,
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

async function e1(e: any, t: any) {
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
                e.match(/^\s*class\s+\w+/)) &&
              ((i = true), n.push(e), (r += t - s) <= 0 && ((i = false), (r = 0)));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await e0(t),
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

let cB = {
  init: function () {
    return ((eQ = true), Promise.resolve());
  },
  isReady: function () {
    return eQ;
  },
  run: e0,
  runTests: e1,
};

export const javascriptRunner: Runner = cB;
