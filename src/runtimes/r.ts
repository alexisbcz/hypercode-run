/**
 * r runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let eR = false;

let eI: any = null;

let eM: any = null;

async function eA(e: any) {
  if (!eR || !eM)
    return {
      stdout: "",
      stderr: "",
      error: "R runtime is not loaded. Please wait for it to initialize.",
    };
  try {
    let t = await new eM.Shelter();
    try {
      let n = await t.captureR(e, {
          withAutoprint: true,
          captureStreams: true,
          captureConditions: false,
        }),
        r = "",
        i = "";
      for (let e of n.output) "stdout" === e.type ? (r += e.data + "\n") : "stderr" === e.type && (i += e.data + "\n");
      return {
        stdout: r,
        stderr: i,
        error: "",
      };
    } finally {
      await t.purge();
    }
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function eT(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = false,
          i = 0;
        for (let e of t)
          r
            ? (n.push(e),
              (i += (e.match(/\{/g) || []).length),
              (i -= (e.match(/\}/g) || []).length) <= 0 && ((r = false), (i = 0)))
            : e.match(/^\s*\w+\s*<-\s*function\s*\(/)
              ? (n.push(e),
                (i += (e.match(/\{/g) || []).length),
                (i -= (e.match(/\}/g) || []).length) > 0 && (r = true))
              : (e.match(/^\s*#/) || "" === e.trim()) && n.push(e);
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await eA(t),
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

export const rRunner: Runner = {
  init: function () {
    return eR
      ? Promise.resolve()
      : eI ||
          (eI = (async () => {
            try {
              let { WebR: t } = await import(/* webpackChunkName: "rt-webr" */ "webr"),
                n = new t();
              (await n.init(), (eM = n), (eR = true));
            } catch (e) {
              throw ((eR = false), (eI = null), e);
            } finally {
            }
          })());
  },
  isReady: function () {
    return eR;
  },
  run: eA,
  runTests: eT,
};
