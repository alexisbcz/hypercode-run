/**
 * python runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let tu = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/";

let tc = `${tu}pyodide.js`;

let tf: any = null;

let td = false;

let th: any = null;

async function tp(e: any) {
  if (!tf)
    return {
      stdout: "",
      stderr: "",
      error: "Python runtime not initialized",
    };
  let t = "",
    n = "",
    r = "";
  try {
    tf.runPython(`import sys as _sys, io as _io
_hyp_out = _io.StringIO()
_hyp_err = _io.StringIO()
_hyp_orig_out = _sys.stdout
_hyp_orig_err = _sys.stderr
_sys.stdout = _hyp_out
_sys.stderr = _hyp_err`);
  } catch {
    return {
      stdout: "",
      stderr: "",
      error: "Failed to initialize output capture",
    };
  }
  try {
    await tf.loadPackagesFromImports(e);
  } catch {}
  try {
    tf.runPython(e);
  } catch (e: any) {
    r = (e.message || String(e)).replace(/^PythonError:\s*/, "").trim();
  }
  try {
    ((t = tf.runPython("_hyp_out.getvalue()")), (n = tf.runPython("_hyp_err.getvalue()")));
  } catch {}
  try {
    tf.runPython(`_sys.stdout = _hyp_orig_out
_sys.stderr = _hyp_orig_err`);
  } catch {}
  return {
    stdout: t,
    stderr: n,
    error: r,
  };
}

async function tm(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = false;
        for (let e of t) {
          let t = /^(import |from )/.test(e),
            i = /^(def |class |@)/.test(e),
            s = /^[A-Z_][A-Z_0-9]*\s*=(.*)/.exec(e),
            a = null !== s && !RegExp("(?<!\\w\\.)(?!math\\.)\\b[a-z_]\\w*\\s*\\(").test(s[1]),
            o = "" === e.trim(),
            l = e.startsWith(" ") || e.startsWith("	");
          t || a ? (n.push(e), (r = false)) : i ? ((r = true), n.push(e)) : r && (o || l) ? n.push(e) : (r = false);
        }
        for (; n.length > 0 && "" === n[n.length - 1].trim();) n.pop();
        return n.join("\n");
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await tp(t),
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

let cP: any = {
  init: function () {
    return td
      ? Promise.resolve()
      : th ||
          (th = new Promise<void>((e, t) => {
            if (window.loadPyodide && tf) {
              ((td = true), e());
              return;
            }
            let n = document.createElement("script");
            ((n.src = tc),
              (n.onload = async () => {
                try {
                  ((tf = await window.loadPyodide({
                    indexURL: tu,
                  })),
                    (td = true),
                    e());
                } catch (e) {
                  ((th = null), t(e));
                }
              }),
              (n.onerror = () => {
                ((th = null), t(Error("Failed to load Pyodide from CDN")));
              }),
              document.head.appendChild(n));
          }));
  },
  isReady: function () {
    return td;
  },
  run: tp,
  runTests: tm,
};

export const pythonRunner: Runner = cP;
