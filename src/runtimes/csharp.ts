/**
 * csharp runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let nO: any = null;

let nB = false;

let nP: any = null;

async function nz() {
  if (!nB)
    return (
      nP ||
      (nP = (async () => {
        try {
          let e = new URL("/wasmsharp/index.js", window.location.href).href,
            { WasmSharpModule: t } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ e);
          ((nO = await t.initializeAsync({
            disableWebWorker: true,
          })),
            (nB = true));
        } catch (e) {
          throw ((nP = null), e);
        }
      })())
    );
}

// FIX(csharp): WasmSharp compiles against trimmed reference assemblies that lack some common
// members (Math.PI / Math.E, Enumerable.Sum() without a selector, Average(), Max()/Min() on
// non-int sequences). Constants are inlined and the LINQ overloads are provided as extension
// methods appended after the learner's code (so compiler line numbers don't shift).
const LINQ_SHIM = `
static class HypercodeLinqShim {
  public static int Sum(this IEnumerable<int> s) { int t = 0; foreach (var x in s) t += x; return t; }
  public static long Sum(this IEnumerable<long> s) { long t = 0; foreach (var x in s) t += x; return t; }
  public static double Sum(this IEnumerable<double> s) { double t = 0; foreach (var x in s) t += x; return t; }
  public static float Sum(this IEnumerable<float> s) { float t = 0; foreach (var x in s) t += x; return t; }
  public static decimal Sum(this IEnumerable<decimal> s) { decimal t = 0; foreach (var x in s) t += x; return t; }
  public static double Average(this IEnumerable<int> s) { double t = 0; int n = 0; foreach (var x in s) { t += x; n++; } if (n == 0) throw new InvalidOperationException("Sequence contains no elements"); return t / n; }
  public static double Average(this IEnumerable<long> s) { double t = 0; int n = 0; foreach (var x in s) { t += x; n++; } if (n == 0) throw new InvalidOperationException("Sequence contains no elements"); return t / n; }
  public static double Average(this IEnumerable<double> s) { double t = 0; int n = 0; foreach (var x in s) { t += x; n++; } if (n == 0) throw new InvalidOperationException("Sequence contains no elements"); return t / n; }
  public static decimal Average(this IEnumerable<decimal> s) { decimal t = 0; int n = 0; foreach (var x in s) { t += x; n++; } if (n == 0) throw new InvalidOperationException("Sequence contains no elements"); return t / n; }
  public static double Max(this IEnumerable<double> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current > m) m = e.Current; return m; }
  public static double Min(this IEnumerable<double> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current < m) m = e.Current; return m; }
  public static long Max(this IEnumerable<long> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current > m) m = e.Current; return m; }
  public static long Min(this IEnumerable<long> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current < m) m = e.Current; return m; }
  public static decimal Max(this IEnumerable<decimal> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current > m) m = e.Current; return m; }
  public static decimal Min(this IEnumerable<decimal> s) { var e = s.GetEnumerator(); if (!e.MoveNext()) throw new InvalidOperationException("Sequence contains no elements"); var m = e.Current; while (e.MoveNext()) if (e.Current < m) m = e.Current; return m; }
}`;

function withBclShims(code: string): string {
  const inlined = code.replace(/\bMath\.PI\b/g, "3.141592653589793").replace(/\bMath\.E\b/g, "2.718281828459045");
  return inlined + "\n" + LINQ_SHIM;
}

async function nU(e: any) {
  if (!nO)
    return {
      stdout: "",
      stderr: "",
      error: "C# runtime not initialized",
    };
  try {
    // FIX(csharp): lessons rely on .NET implicit usings, which WasmSharp does not add.
    // Prepended on line 1 so compiler line numbers don't shift.
    let t = await nO.createCompilationAsync(
        "using System; using System.Collections.Generic; using System.Linq; using System.Text; " + withBclShims(e),
      ),
      n = await t.run();
    if (n.success)
      return {
        stdout: n.stdOut ?? "",
        stderr: n.stdErr ?? "",
        error: "",
      };
    {
      let e = n.diagnostics
        .filter((e: any) => "Error" === e.severity)
        .map((e: any) => e.message)
        .join("\n");
      return {
        stdout: "",
        stderr: e,
        error: e,
      };
    }
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function nW(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false,
          s = false;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), s && r <= 0 && ((i = false), (r = 0)));
          } else if (
            /^(static|public|private|protected|internal|async|virtual|override|abstract|sealed|readonly)\b/.test(t) ||
            /^(class|interface|struct|record|enum)\b/.test(t)
          ) {
            ((i = true), (s = false), n.push(e));
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), s && r <= 0 && ((i = false), (r = 0)));
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await nU(t),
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

export const csharpRunner: Runner = {
  init: nz,
  isReady: function () {
    return nB;
  },
  run: nU,
  runTests: nW,
};
