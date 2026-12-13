/**
 * scala runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let rH = false;

async function rV() {
  rH = true;
}

let rG = `
const __output = [];
function print(...args) {
  const fmt = (v) => {
    if (v === null || v === undefined) return 'None';
    if (Array.isArray(v)) return 'List(' + v.map(fmt).join(', ') + ')';
    if (typeof v === 'boolean') return String(v);
    return String(v);
  };
  __output.push(args.map(fmt).join(' ') + '\\n');
}
const println = print;
function List(...args) { return [...args]; }
function Some(v) { return v; }
const None = null;
const Nil = [];
`;

function rq(e: any) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ("s" === e[n] && '"' === e[n + 1]) {
      n += 2;
      let r = "";
      for (; n < e.length && '"' !== e[n];)
        if ("\\" === e[n] && n + 1 < e.length) ((r += e[n] + e[n + 1]), (n += 2));
        else if ("$" === e[n]) {
          if ("{" === e[++n]) {
            n++;
            let t = 1,
              i = "";
            for (; n < e.length && t > 0;) {
              if ("{" === e[n]) t++;
              else if ("}" === e[n] && 0 == --t) {
                n++;
                break;
              }
              i += e[n++];
            }
            r += "${" + i + "}";
          } else {
            let t = "";
            for (; n < e.length && /\w/.test(e[n]);) t += e[n++];
            r += "${" + t + "}";
          }
        } else r += e[n++];
      (n++, (t += "`" + r + "`"));
    } else if ('"' === e[n]) {
      for (t += e[n++]; n < e.length && '"' !== e[n];)
        "\\" === e[n] && n + 1 < e.length ? ((t += e[n] + e[n + 1]), (n += 2)) : (t += e[n++]);
      ((t += e[n] ?? ""), n < e.length && n++);
    } else t += e[n++];
  return t;
}

function rZ(e: any) {
  if (!e.trim()) return [];
  let t = [],
    n = 0,
    r = "";
  for (let i of e) {
    if ("[" === i || "(" === i || "<" === i) n++;
    else if ("]" === i || ")" === i || ">" === i) n--;
    else if ("," === i && 0 === n) {
      let e = r.trim(),
        n = e.indexOf(":");
      if (n >= 0) {
        let r = e.slice(0, n).trim();
        t.push(r.replace(/^(val|var)\s+/, "").trim());
      } else t.push(e);
      r = "";
      continue;
    }
    r += i;
  }
  if (r.trim()) {
    let e = r.trim(),
      n = e.indexOf(":");
    if (n >= 0) {
      let r = e.slice(0, n).trim();
      t.push(r.replace(/^(val|var)\s+/, "").trim());
    } else t.push(e);
  }
  return t.filter(Boolean);
}

function rY(e: any, t = [], n = new Set()) {
  return (
    (e = (function (e) {
      let t = e,
        n = ".foldLeft(",
        r = 0;
      for (;;) {
        let e = t.indexOf(n, r);
        if (e < 0) break;
        let i = e + n.length,
          s = 1,
          a = "";
        for (; i < t.length && s > 0;) {
          if ("(" === t[i]) s++;
          else if (")" === t[i] && 0 == --s) break;
          a += t[i++];
        }
        if ("(" !== t[++i]) {
          r = e + 1;
          continue;
        }
        (i++, (s = 1));
        let o = "";
        for (; i < t.length && s > 0;) {
          if ("(" === t[i]) s++;
          else if (")" === t[i] && 0 == --s) break;
          o += t[i++];
        }
        i++;
        let l = t.slice(0, e),
          u = t.slice(i);
        ((t = `${l}.reduce(${o}, ${a})${u}`), (r = l.length));
      }
      return t;
    })(
      (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = e.replace(
        /\.size\b/g,
        ".length",
      )).replace(/\.isEmpty\b/g, ".length === 0")).replace(/\.nonEmpty\b/g, ".length > 0")).replace(
        /\.head\b/g,
        "[0]",
      )).replace(/\.tail\b/g, ".slice(1)")).replace(/\.toList\b/g, "")).replace(/\.mkString\(/g, ".join(")).replace(
        /\bNone\b/g,
        "null",
      )).replace(/\bNil\b/g, "[]")).replace(/\.getOrElse\(([^)]+)\)/g, " ?? $1")).replace(
        /\.reverse(?!\s*\()/g,
        ".split('').reverse().join('')",
      )).replace(/\._1\b/g, "[0]")).replace(/\._2\b/g, "[1]")).replace(/\._3\b/g, "[2]")).replace(
        RegExp("(?<![=!<>])==(?!=)", "g"),
        "===",
      )).replace(/!=(?!=)/g, "!==")),
    )),
    n.size > 0 &&
      (e = (function (e, t) {
        for (let n of t) {
          let t = RegExp(`(?<!new )(?<![.\\w])\\b(${n})\\s*\\(`, "g");
          e = e.replace(t, "new $1(");
        }
        return e;
      })(e, n)),
    t.length > 0 &&
      (e = (function (e, t) {
        for (let n of t) e = e.replace(RegExp(`(?<!this\\.)\\b${n}\\b`, "g"), `this.${n}`);
        return e;
      })(e, t)),
    e
  );
}

async function rK(e: any) {
  try {
    let t = (function (e) {
        e = e.split("\n").map(rq).join("\n");
        let t = new Set();
        for (let n of e.split("\n")) {
          let e = n.trim().match(/^(?:case\s+)?class\s+(\w+)/);
          e && t.add(e[1]);
        }
        let n = e.split("\n"),
          r = [rG],
          i: any = [],
          s = new Set(),
          a = 0,
          o = false,
          l = "__m",
          u: any = () => (i.length ? i[i.length - 1].type : "top"),
          c: any = () => (i.length ? i[i.length - 1].fields : []),
          f = 0;
        for (; f < n.length;) {
          let e = n[f],
            d = e.trim();
          f++;
          let h = (e.match(/\{/g) ?? []).length,
            p = (e.match(/\}/g) ?? []).length,
            m = a + h - p;
          for (; i.length > 0 && i[i.length - 1].depth > m;) i.pop();
          if ("" === d) {
            (r.push(""), (a = m));
            continue;
          }
          if (d.startsWith("//")) {
            (r.push(e), (a = m));
            continue;
          }
          if (o) {
            if (d.startsWith("case ")) {
              let t = e.match(/^(\s*)/)?.[1] ?? "  ";
              (r.push(
                `${t}${(function (e, t) {
                  let n = e.replace(/^\s*case\s+/, "").trim(),
                    r = n.indexOf("=>");
                  if (r < 0) return "";
                  let i = n.slice(0, r).trim(),
                    s = n.slice(r + 2).trim();
                  if ("_" === i) return `return ${s};`;
                  let a = i.match(/^(\w+)\s+if\s+(.+)$/);
                  if (a) {
                    let [, e, n] = a,
                      r = n
                        .replace(RegExp(`\\b${e}\\b`, "g"), t)
                        .replace(RegExp("(?<![=!<>])==(?!=)", "g"), "===")
                        .replace(/!=(?!=)/g, "!==");
                    return `if (${r}) return ${s};`;
                  }
                  if (i.includes("|")) {
                    let e = i
                      .split("|")
                      .map((e: any) => e.trim())
                      .map((e: any) => `${t} === ${e}`)
                      .join(" || ");
                    return `if (${e}) return ${s};`;
                  }
                  return `if (${t} === ${i}) return ${s};`;
                })(d, l)}`,
              ),
                (a = m));
              continue;
            }
            if ("}" === d) {
              let t = e.match(/^(\s*)/)?.[1] ?? "";
              (r.push(`${t}}`), (o = false), (a = m));
              continue;
            }
            a = m;
            continue;
          }
          let g = d.match(/^trait\s+(\w+)/);
          if (g) {
            s.add(g[1]);
            let t = e.match(/^(\s*)/)?.[1] ?? "";
            if ((r.push(`${t}// trait ${g[1]} (skipped)`), h > 0)) {
              let e = h - p;
              for (; e > 0 && f < n.length;) {
                let t = n[f++];
                e += (t.match(/\{/g) ?? []).length - (t.match(/\}/g) ?? []).length;
              }
            }
            a = m;
            continue;
          }
          let b = d.match(/^case\s+class\s+(\w+)\s*\(([^)]*)\)/);
          if (b) {
            let [, t, n] = b,
              s = rZ(n),
              o = e.match(/^(\s*)/)?.[1] ?? "",
              l = s.map((e) => `${o}  this.${e} = ${e};`).join("\n");
            (r.push(`${o}class ${t} {`),
              r.push(`${o}  constructor(${s.join(", ")}) {`),
              r.push(l),
              r.push(`${o}  }`),
              h > 0
                ? i.push({
                    type: "class",
                    depth: a + h,
                    fields: s,
                    name: t,
                  })
                : r.push(`${o}}`),
              (a = m));
            continue;
          }
          let y = d.match(/^class\s+(\w+)\s*(?:\(([^)]*)\))?\s*(?:extends\s+([\w,\s]+))?\s*\{/);
          if (y) {
            let [, t, n, o] = y,
              l = n ? rZ(n) : [],
              u = e.match(/^(\s*)/)?.[1] ?? "",
              c = "";
            if (o) {
              let e = o
                .split(",")
                .map((e: any) => e.trim())
                .filter((e: any) => !s.has(e));
              e.length > 0 && (c = ` extends ${e.join(", ")}`);
            }
            if ((r.push(`${u}class ${t}${c} {`), l.length > 0)) {
              let e = c
                ? `${u}    super();
`
                : "";
              for (let t of (r.push(`${u}  constructor(${l.join(", ")}) {`), e && r.push(e.trimEnd()), l))
                r.push(`${u}    this.${t} = ${t};`);
              r.push(`${u}  }`);
            }
            (i.push({
              type: "class",
              depth: a + h,
              fields: l,
              name: t,
            }),
              (a = m));
            continue;
          }
          let w = d.match(/^object\s+(\w+)\s*\{/);
          if (w) {
            let [, t] = w,
              n = e.match(/^(\s*)/)?.[1] ?? "";
            (r.push(`${n}const ${t} = {`),
              i.push({
                type: "object",
                depth: a + h,
                fields: [],
                name: t,
              }),
              (a = m));
            continue;
          }
          let v = e;
          if (/^\s*(?:(?:override|final|protected|private|abstract|sealed)\s+)*def\s+\w+.*=\s*$/.test(e)) {
            for (; f < n.length && "" === n[f].trim();) f++;
            f < n.length && ((v = e.trimEnd() + " " + n[f].trim()), f++);
          }
          let x =
              /^(\s*)(?:(?:override|final|protected|private|abstract|sealed)\s+)*def\s+(\w+)\s*(?:\(([^)]*)\))?\s*(?::\s*[^={\n]+?)?\s*=\s*(.+)$/,
            $ =
              /^(\s*)(?:(?:override|final|protected|private|abstract|sealed)\s+)*def\s+(\w+)\s*(?:\(([^)]*)\))?\s*(?::\s*[^={\n]+?)?\s*=\s*\{/,
            _ = $.test(v.trim()),
            E = _ ? null : v.match(x),
            S = _ ? v.match($) : null,
            k = u(),
            L = c();
          if (S) {
            let [, e, t, n] = S,
              i = n ? rZ(n) : [];
            ("object" === k
              ? r.push(`${e}${t}(${i.join(", ")}) {`)
              : "class" === k
                ? 0 === i.length
                  ? r.push(`${e}get ${t}() {`)
                  : r.push(`${e}${t}(${i.join(", ")}) {`)
                : r.push(`${e}function ${t}(${i.join(", ")}) {`),
              (a = m));
            continue;
          }
          if (E) {
            let [, e, n, i, s] = E,
              u = null != i ? rZ(i) : [],
              c = s.trim();
            if (c.endsWith("match {")) {
              let i = c.slice(0, -7).trim();
              ("object" === k
                ? r.push(`${e}${n}(${u.join(", ")}) {`)
                : "class" === k
                  ? 0 === u.length
                    ? r.push(`${e}get ${n}() {`)
                    : r.push(`${e}${n}(${u.join(", ")}) {`)
                  : r.push(`${e}function ${n}(${u.join(", ")}) {`),
                r.push(`${e}  const __m = ${rY(i, L, t)};`),
                (o = true),
                (l = "__m"),
                (a = m));
              continue;
            }
            let f = rY(c, L, t);
            (/^if\s*\(/.test(f) &&
              (f = (function e(t): any {
                let n = t.trim();
                if (!/^if\s*\(/.test(n)) return t;
                let r = n.indexOf("("),
                  i = (function (e, t) {
                    let n = 1,
                      r = t + 1;
                    for (; r < e.length && n > 0;) ("(" === e[r] ? n++ : ")" === e[r] && n--, r++);
                    return r - 1;
                  })(n, r),
                  s = n.slice(r + 1, i),
                  a = n
                    .slice(i + 1)
                    .trim()
                    .match(/^(.*?)\belse\b(.*)$/s);
                if (!a) return t;
                let o = a[1].trim(),
                  l = a[2].trim();
                return `(${s}) ? ${o} : ${e(l)}`;
              })(f)),
              /^\([^()]+,[^()]+\)$/.test(f) && (f = "[" + f.slice(1, -1) + "]"),
              "object" === k
                ? r.push(`${e}${n}(${u.join(", ")}) { return ${f}; },`)
                : "class" === k
                  ? 0 === u.length
                    ? r.push(`${e}get ${n}() { return ${f}; }`)
                    : r.push(`${e}${n}(${u.join(", ")}) { return ${f}; }`)
                  : r.push(`${e}function ${n}(${u.join(", ")}) { return ${f}; }`),
              (a = m));
            continue;
          }
          let C = e.match(/^(\s*)(val|var)\s+(\w+)\s*(?::\s*[^=\n]+?)?\s*=\s*(.+)$/);
          if (C) {
            let [, e, n, i, s] = C,
              o = "val" === n ? "const" : "let",
              l = rY(s.trim(), L, t);
            (r.push(`${e}${o} ${i} = ${l}`), (a = m));
            continue;
          }
          if ("}" === d && "object" === k && a === i[i.length - 1]?.depth) {
            let t = e.match(/^(\s*)/)?.[1] ?? "";
            (r.push(`${t}};`), (a = m));
            continue;
          }
          let N = e.match(/^(\s*)for\s*\(\s*(\w+)\s*<-\s*(.+?)\s+(to|until)\s+(.+?)\s*\)\s*(\{?)$/);
          if (N) {
            let [, e, t, n, i, s, o] = N,
              l = "to" === i ? "<=" : "<";
            (r.push(`${e}for (let ${t} = ${n.trim()}; ${t} ${l} ${s.trim()}; ${t}++) ${o}`), (a = m));
            continue;
          }
          let R = e.match(/^(\s*)for\s*\(\s*(\w+)\s*<-\s*(.+?)\s*\)\s*(\{?)$/);
          if (R) {
            let [, e, t, n, i] = R;
            (r.push(`${e}for (const ${t} of ${n.trim()}) ${i}`), (a = m));
            continue;
          }
          if (
            /^\s*[a-z_]\w*\s*$/.test(e) &&
            !["if", "else", "for", "while", "return", "val", "var", "def"].includes(d)
          ) {
            let t = e.match(/^(\s*)/)?.[1] ?? "";
            (r.push(`${t}return ${d};`), (a = m));
            continue;
          }
          let I = e;
          ((I = rY(I, L, t)), r.push(I), (a = m));
        }
        return (r.push('\nconsole.log(__output.join(""))'), r.join("\n"));
      })(e),
      n: any = [],
      r = console.log;
    console.log = (...e) => n.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return {
      stdout: n.join("\n"),
      stderr: "",
      error: "",
    };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return {
      stdout: "",
      stderr: e,
      error: e,
    };
  }
}

async function rJ(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false,
          s = false,
          a = false;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), s && r <= 0 && ((i = false), (r = 0)));
          } else {
            if (a) {
              if ("" === t) continue;
              (n.push(e), (a = false), (i = false));
              continue;
            }
            if (
              /^(?:(?:override|final|protected|private|abstract|sealed)\s+)*def\s+/.test(t) ||
              /^(?:case\s+class|class|object|trait)\s+/.test(t)
            ) {
              ((i = true), (s = false), n.push(e));
              let t = (e.match(/\{/g) ?? []).length;
              if (((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), r <= 0 && !s && /=\s*$/.test(e))) {
                ((i = false), (r = 0), (a = true));
                continue;
              }
              r <= 0 && (s || 0 === t) && ((i = false), (r = 0));
            }
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await rK(t),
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

export const scalaRunner: Runner = {
  init: rV,
  isReady: function () {
    return rH;
  },
  run: rK,
  runTests: rJ,
};
