/**
 * gleam runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

// Served from public/ and loaded at run time, so the bundler must not resolve it.
const GLEAM_WASM_URL: string = "/gleam/gleam_wasm.js";

let ex = false;

let e$: any = null;

let e_: any = null;

let eE = 0;

let eS = false;

async function ek(e: any) {
  if (!ex || !e_)
    return {
      stdout: "",
      stderr: "",
      error: "Gleam runtime is not loaded. Please wait for it to initialize.",
    };
  try {
    if (!eS) {
      eE++;
      let e = await fetch("/gleam/stdlib-sources.json"),
        t = await e.json();
      for (let [e, n] of Object.entries(t)) e_.write_module(eE, e, n);
      eS = true;
    }
    (e_.write_module(eE, "main", e), e_.compile_package(eE, "javascript"));
    let t = [];
    for (;;) {
      let e = e_.pop_warning(eE);
      if (!e) break;
      t.push(e.trimStart());
    }
    let n = e_.read_compiled_javascript(eE, "main");
    if (!n)
      return {
        stdout: "",
        stderr: "",
        error: "Compilation produced no output",
      };
    return {
      stdout: (await eL(n)).stdout,
      stderr: t.join("\n"),
      error: "",
    };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return (
      (e.includes("panic") || e.includes("unreachable")) && (eS = false),
      {
        stdout: "",
        stderr: "",
        error: e.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, ""),
      }
    );
  }
}

async function eL(e: any) {
  let t,
    n = "",
    r = [],
    i = [],
    s = /import\s+\*\s+as\s+(\S+)\s+from\s+"([^"]+)";?/g;
  for (; null !== (t = s.exec(e));) {
    let e = t[1],
      n = t[2].replace(/^\.\//, "/gleam/precompiled/"),
      s = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ n);
    (r.push(e), i.push(s));
  }
  let a = /import\s*\{([^}]+)\}\s*from\s*"([^"]+)";?/g;
  for (; null !== (t = a.exec(e));) {
    let e = t[1]
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean),
      n = t[2].replace(/^\.\//, "/gleam/precompiled/"),
      s = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ n);
    for (let t of e) {
      let e = t.split(/\s+as\s+/),
        n = e[0].trim(),
        a = e.length > 1 ? e[1].trim() : n;
      (r.push(a), i.push(s[n]));
    }
  }
  let o = e.replace(/import\s+\*\s+as\s+\S+\s+from\s+"[^"]+";?\s*/g, "");
  o = (o = o.replace(/import\s*\{[^}]+\}\s*from\s*"[^"]+";?\s*/g, "")).replace(/\bexport\s+/g, "");
  let l = console.log,
    u = console.error,
    c = console.warn;
  ((console.log = (...e) => {
    n += e.map(eC).join(" ") + "\n";
  }),
    (console.error = (...e) => {
      n += e.map(eC).join(" ") + "\n";
    }),
    (console.warn = (...e) => {
      n += e.map(eC).join(" ") + "\n";
    }));
  try {
    Function(...r, o + "\nif (typeof main === 'function') main();")(...i);
  } finally {
    ((console.log = l), (console.error = u), (console.warn = c));
  }
  return {
    stdout: n,
  };
}

function eC(e: any) {
  return "string" == typeof e ? e : null == e ? "Nil" : String(e);
}

async function eN(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e;
        t = t.replace(/^\s*import\s+.+$/gm, "");
        let n = /pub\s+fn\s+main\s*\(\s*\)\s*(\{|->\s*\w+\s*\{)/.exec(t);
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
    let i = await ek(t),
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

export const gleamRunner: Runner = {
  init: function () {
    return ex
      ? Promise.resolve()
      : e$ ||
          (e$ = (async () => {
            try {
              let e = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ GLEAM_WASM_URL);
              (await e.default(), e.initialise_panic_hook(false), (e_ = e));
              let t = await fetch("/gleam/stdlib-sources.json");
              if (!t.ok) throw Error(`Failed to load stdlib sources: ${t.status}`);
              let n = await t.json();
              for (let [e, t] of Object.entries(n)) e_.write_module(eE, e, t);
              ((eS = true), (ex = true));
            } catch (e) {
              throw ((ex = false), (e$ = null), e);
            } finally {
            }
          })());
  },
  isReady: function () {
    return ex;
  },
  run: ek,
  runTests: eN,
};
