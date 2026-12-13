/**
 * cpp runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let tq = new Set([
  "int",
  "double",
  "float",
  "long",
  "short",
  "unsigned",
  "signed",
  "char",
  "bool",
  "void",
  "auto",
  "string",
  "size_t",
  "class",
  "struct",
  "public",
  "private",
  "protected",
  "template",
  "typename",
  "virtual",
  "override",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "new",
  "delete",
  "this",
  "const",
  "static",
  "inline",
  "explicit",
  "using",
  "namespace",
  "nullptr",
  "true",
  "false",
]);

function tZ(e: any) {
  let t = e.trim();
  if (!t) return "";
  let n = t.indexOf("="),
    r = n >= 0 ? t.slice(0, n) : t,
    i = n >= 0 ? t.slice(n) : "",
    s = r
      .replace(/<[^>]+>/g, "")
      .replace(
        /\b(const|volatile|unsigned|signed|long|short|int|double|float|char|bool|void|auto|string|size_t|struct|class)\b/g,
        "",
      )
      .replace(/[&*]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  return 0 === s.length ? t : s[s.length - 1] + i;
}

function tY(e: any) {
  return e.trim() ? e.split(",").map(tZ).filter(Boolean).join(", ") : "";
}

function tK(e: any, t: any) {
  let n = 0,
    r = false,
    i = "";
  for (let s = t; s < e.length; s++) {
    let t = e[s];
    if (r) {
      if ("\\" === t) {
        s++;
        continue;
      }
      t === i && (r = false);
      continue;
    }
    if ('"' === t || "'" === t) {
      ((r = true), (i = t));
      continue;
    }
    if ("{" === t) n++;
    else if ("}" === t && 0 == --n) return s;
  }
  return -1;
}

function tJ(e: any) {
  return /\bint\b/.test(e)
    ? "int"
    : /\bdouble\b/.test(e)
      ? "double"
      : /\bfloat\b/.test(e)
        ? "float"
        : /\bstring\b/.test(e)
          ? "string"
          : /\bbool\b/.test(e)
            ? "bool"
            : /\bchar\b/.test(e)
              ? "char"
              : "unknown";
}

function tQ(e: any, t: any) {
  var n, r: any;
  let i = e;
  for (let e of ((i = i.replace(/this\s*->\s*(\w+)/g, "this.$1")), t))
    i = (i = i.replace(RegExp(`\\breturn\\s+${e}\\s*\\(`, "g"), `return new ${e}(`)).replace(
      RegExp(`=\\s*${e}\\s*\\(`, "g"),
      `= new ${e}(`,
    );
  return (
    (n = i =
      (i = (i = (i = (i = (i = (i = (function (e) {
        let t = [],
          n = 0;
        for (; n < e.length;) {
          let r = e.indexOf("cout", n);
          if (-1 === r) {
            t.push(e.slice(n));
            break;
          }
          let i = e[r - 1] ?? " ";
          if (/\w/.test(i)) {
            (t.push(e.slice(n, r + 4)), (n = r + 4));
            continue;
          }
          t.push(e.slice(n, r));
          let s = r + 4,
            a = 0,
            o = false,
            l = "";
          for (; s < e.length;) {
            let t = e[s];
            if (o) {
              if ("\\" === t) {
                s += 2;
                continue;
              }
              (t === l && (o = false), s++);
              continue;
            }
            if ('"' === t || "'" === t) {
              ((o = true), (l = t), s++);
              continue;
            }
            if ("(" === t || "[" === t) {
              (a++, s++);
              continue;
            }
            if (")" === t || "]" === t) {
              (a--, s++);
              continue;
            }
            if (";" === t && 0 === a) break;
            s++;
          }
          (t.push(
            (function (e) {
              let t = e.replace(/^cout/, "").trim();
              t.endsWith(";") && (t = t.slice(0, -1).trim());
              let n = [],
                r = "",
                i = 0,
                s = false,
                a = "";
              for (let e = 0; e < t.length; e++) {
                let o = t[e];
                if (s) {
                  if ("\\" === o) {
                    ((r += o + t[e + 1]), e++);
                    continue;
                  }
                  (o === a && (s = false), (r += o));
                  continue;
                }
                if ('"' === o || "'" === o) {
                  ((s = true), (a = o), (r += o));
                  continue;
                }
                if ("(" === o || "[" === o) {
                  (i++, (r += o));
                  continue;
                }
                if (")" === o || "]" === o) {
                  (i--, (r += o));
                  continue;
                }
                if ("<" === o && "<" === t[e + 1] && 0 === i) {
                  (n.push(r.trim()), (r = ""), e++);
                  continue;
                }
                r += o;
              }
              r.trim() && n.push(r.trim());
              let o = n.filter(Boolean).map((e) => ("endl" === e ? '"\\n"' : `__cpp_str(${e})`));
              return 0 === o.length ? "" : `__out += ${o.join(" + ")};`;
            })(e.slice(r, s + 1)),
          ),
            (n = s + 1));
        }
        return t.join("");
      })(i)).replace(/\.push_back\s*\(/g, ".push(")).replace(/\.size\s*\(\s*\)/g, ".length")).replace(
        /(\w+)\.back\s*\(\s*\)/g,
        "$1[$1.length - 1]",
      )).replace(/\.length\s*\(\s*\)/g, ".length")).replace(
        /for\s*\(\s*(?:const\s+)?(?:\w+(?:<[^>]+>)?)\s*(?:&)?\s*(\w+)\s*:\s*(\w+)\s*\)/g,
        "for (let $1 of $2)",
      )).replace(/\bfor\s*\(\s*(?:int|double|float|long|short|unsigned|auto)\s+(\w+)/g, "for (let $1")),
    (r = t),
    (i = n
      .split("\n")
      .map((e) => {
        let t = e.trim(),
          n = e.slice(0, e.length - e.trimStart().length);
        for (let e of r) {
          let r = t.match(RegExp(`^${e}\\s+(\\w+)\\s*=\\s*(.+);$`));
          if (r) return `${n}let ${r[1]} = ${r[2]};`;
        }
        let i = t.match(/^vector\s*<[^>]+>\s+(\w+)\s*;$/);
        if (i) return `${n}let ${i[1]} = [];`;
        let s = t.match(/^vector\s*<[^>]+>\s+(\w+)\s*=\s*\{([^}]*)\}\s*;$/);
        if (s) return `${n}let ${s[1]} = [${s[2]}];`;
        for (let e of r) {
          let r = t.match(RegExp(`^${e}\\s+(\\w+)\\s*;$`));
          if (r) return `${n}let ${r[1]} = new ${e}();`;
          let i = t.match(RegExp(`^${e}\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*;$`));
          if (i) return `${n}let ${i[1]} = new ${e}(${i[2]});`;
        }
        let a = t.match(/^(?:int|double|float|bool|char|string|auto|long|short)\s+(\w+)\s*=\s*(.+);$/);
        if (a) return `${n}let ${a[1]} = ${a[2]};`;
        let o = t.match(/^(?:int|double|float|long|short|unsigned)\s+(\w+)\s*;$/);
        if (o) return `${n}let ${o[1]} = 0;`;
        let l = t.match(/^string\s+(\w+)\s*;$/);
        if (l) return `${n}let ${l[1]} = "";`;
        let u = t.match(/^bool\s+(\w+)\s*;$/);
        if (u) return `${n}let ${u[1]} = false;`;
        let c = t.match(/^(?:int|double|float|bool|char|string|auto|long|short)\s+((?:\w+\s*=\s*[^,;]+,?\s*)+);$/);
        if (c) {
          let e = c[1].split(",").map((e) => {
            let t = e.trim().split("=");
            return 2 === t.length ? `let ${t[0].trim()} = ${t[1].trim()}` : `let ${e.trim()} = 0`;
          });
          return `${n}${e.join("; ")};`;
        }
        return e;
      })
      .join("\n"))
  );
}

let t0 = `let __out = "";
function __cpp_str(x) {
  if (typeof x === "boolean") return x ? "1" : "0";
  if (typeof x === "number" && !isFinite(x)) return x > 0 ? "Infinity" : "-Infinity";
  return String(x);
}
const sqrt = Math.sqrt;
const pow = Math.pow;
const abs = Math.abs;
const floor = Math.floor;
const ceil = Math.ceil;
const round = Math.round;
const cos = Math.cos;
const sin = Math.sin;
const tan = Math.tan;
const atan2 = Math.atan2;
const M_PI = Math.PI;
`;

function t1(e: any) {
  try {
    let t,
      n = e;
    n = (n = (n = n.replace(/^\s*#[^\n]*/gm, "")).replace(/\busing\s+namespace\s+\w+\s*;/g, "")).replace(
      /^\s*template\s*<[^>]+>\s*\n?/gm,
      "",
    );
    let r = new Set();
    for (let e of n.matchAll(/\bclass\s+(\w+)/g)) r.add(e[1]);
    let i = "",
      s = 0,
      a = /\bclass\s+(\w+)(?:\s*:\s*public\s+(\w+))?\s*\{/g;
    for (; null !== (t = a.exec(n));) {
      let e = t[1],
        o = t[2] ?? "",
        l = t.index + t[0].length - 1,
        u = tK(n, l);
      if (-1 === u) continue;
      i += n.slice(s, t.index);
      let c = n.slice(l + 1, u),
        f = (function (e, t, n, r) {
          let i = e.split("\n"),
            s = [],
            a = 0;
          for (; a < i.length;) {
            let e = i[a],
              o = e.trim();
            if (!o || /^(public|private|protected)\s*:/.test(o)) {
              a++;
              continue;
            }
            let l = i.slice(a).join("\n"),
              u = RegExp(`^${t}\\s*\\(([^)]*)\\)\\s*(?::\\s*([^{]+))?\\{`),
              c = o.match(u);
            if (c) {
              let e = c[1] ?? "",
                t = c[2] ?? "",
                i = tY(e),
                { superCall: o, memberInits: u } = t
                  ? (function (e, t) {
                      let n = e.replace(/^:\s*/, "").trim(),
                        r = [],
                        i = "",
                        s = 0;
                      for (let e of n)
                        "(" === e
                          ? (s++, (i += e))
                          : ")" === e
                            ? (s--, (i += e))
                            : "," === e && 0 === s
                              ? (r.push(i.trim()), (i = ""))
                              : (i += e);
                      i.trim() && r.push(i.trim());
                      let a = "",
                        o = [];
                      for (let e of r) {
                        let n = e.indexOf("(");
                        if (-1 === n) continue;
                        let r = e.slice(0, n).trim(),
                          i = e.slice(n + 1, e.lastIndexOf(")")).trim();
                        t.has(r) ? (a = `super(${i});`) : o.push(`this.${r} = ${i};`);
                      }
                      return {
                        superCall: a,
                        memberInits: o.join("\n		"),
                      };
                    })(`:${t}`, r)
                  : {
                      superCall: "",
                      memberInits: "",
                    },
                f = l.indexOf("{"),
                d = tK(l, f),
                h = tQ(l.slice(f + 1, d), r),
                p = `	constructor(${i}) {`;
              (n &&
                !o &&
                (p += `
		super();`),
                o &&
                  (p += `
		${o}`),
                u &&
                  (p += `
		${u}`),
                (p += h + "	}"),
                s.push(p),
                (a += l.slice(0, d + 1).split("\n").length));
              continue;
            }
            let f = RegExp(`^~${t}\\s*\\(\\s*\\)\\s*\\{`);
            if (o.match(f)) {
              let e = l.indexOf("{"),
                t = tK(l, e),
                n = tQ(l.slice(e + 1, t), r);
              (s.push("	__destroy() {"), s.push(n), s.push("	}"), (a += l.slice(0, t + 1).split("\n").length));
              continue;
            }
            let d =
                /^(?:virtual\s+)?(?:(?:int|double|float|bool|void|string|char|auto|[A-Z]\w*)\s+)?(\w+)\s*\(([^)]*)\)\s*(?:override\s*)?(?:const\s*)?\{/,
              h = o.match(d);
            if (h && !tq.has(h[1]) && h[1] !== t) {
              let e = h[1],
                t = tY(h[2] ?? ""),
                n = l.indexOf("{"),
                i = tK(l, n),
                o = tQ(l.slice(n + 1, i), r);
              (s.push(`	${e}(${t}) {`), s.push(o), s.push("	}"), (a += l.slice(0, i + 1).split("\n").length));
              continue;
            }
            if (
              /^(?:(?:const\s+)?(?:int|double|float|bool|char|string|auto)\s+\w+(?:\s*,\s*\w+)*\s*(?:=\s*[^;]+)?\s*;)$/.test(
                o,
              )
            ) {
              a++;
              continue;
            }
            (s.push(e), a++);
          }
          return s.join("\n");
        })(c, e, o, r),
        d = o ? ` extends ${o}` : "";
      ((i += `class ${e}${d} {
${f}
}`),
        (s = u + 1),
        ";" === n[s] && s++,
        (a.lastIndex = s));
    }
    ((i += n.slice(s)), (n = i));
    {
      let e,
        t = /(?:^|(?<=\n))(?:(?:int|double|float|bool|void|string|char|auto|[A-Z]\w*)\s+)(\w+)\s*\(([^)]*)\)\s*\{/gm,
        a = new Map(),
        o = [];
      for (; null !== (e = t.exec(n));) {
        let t = e[1];
        if ("main" === t || tq.has(t)) continue;
        let i = e.index + e[0].length - 1,
          s = tK(n, i);
        if (-1 === s) continue;
        let l = e[2] ?? "",
          u = tY(l),
          c = l
            .split(",")
            .map((e) => e.trim())
            .filter(Boolean),
          f = c.length,
          d = c.map(tJ),
          h = n.slice(i + 1, s),
          p = tQ(h, r),
          m = {
            startIdx: e.index,
            endIdx: s + 1,
            rawParams: l,
            strippedParams: u,
            paramCount: f,
            paramTypes: d,
            transformedBody: p,
          };
        (a.has(t) || a.set(t, []),
          a.get(t).push(m),
          o.push({
            startIdx: e.index,
            endIdx: s + 1,
            fname: t,
          }));
      }
      ((i = ""), (s = 0), o.sort((e, t) => e.startIdx - t.startIdx));
      let l = new Set();
      for (let e of o) {
        if (((i += n.slice(s, e.startIdx)), l.has(e.fname))) {
          s = e.endIdx;
          continue;
        }
        l.add(e.fname);
        let t = a.get(e.fname);
        if (1 === t.length) {
          let n = t[0];
          i += `function ${e.fname}(${n.strippedParams}) {${n.transformedBody}}`;
        } else
          i += (function (e, t) {
            let n = [];
            for (let r = 0; r < t.length; r++) {
              let i = t[r];
              n.push(`function _${e}_${r}(${i.strippedParams}) {${i.transformedBody}}`);
            }
            let r = Array.from(
                {
                  length: Math.max(...t.map((e: any) => e.paramCount), 0),
                },
                (e, t) => `_a${t}`,
              ).join(", "),
              i = new Map();
            for (let e = 0; e < t.length; e++) {
              let n = t[e];
              (i.has(n.paramCount) || i.set(n.paramCount, []),
                i.get(n.paramCount).push({
                  idx: e,
                  overload: n,
                }));
            }
            let s = [...i.entries()].sort(([e], [t]) => e - t),
              a = s.length > 1,
              o = {
                int: 0,
                bool: 1,
                double: 2,
                float: 2,
                char: 3,
                string: 4,
                unknown: 5,
              },
              l = [];
            for (let [t, n] of s) {
              let r = Array.from(
                {
                  length: t,
                },
                (e, t) => `_a${t}`,
              ).join(", ");
              if (1 === n.length) {
                let { idx: i } = n[0];
                a
                  ? l.push(`  if (arguments.length === ${t}) return _${e}_${i}(${r});`)
                  : l.push(`  return _${e}_${i}(${r});`);
              } else {
                let i = [...n].sort(
                  (e, t) =>
                    ((o as any)[e.overload.paramTypes[0] ?? "unknown"] ?? 5) -
                    ((o as any)[t.overload.paramTypes[0] ?? "unknown"] ?? 5),
                );
                for (let n = 0; n < i.length; n++) {
                  let { idx: s, overload: o } = i[n],
                    u = n === i.length - 1,
                    c = o.paramTypes[0] ?? "unknown";
                  if (u)
                    a
                      ? l.push(`  if (arguments.length === ${t}) return _${e}_${s}(${r});`)
                      : l.push(`  return _${e}_${s}(${r});`);
                  else {
                    let n =
                        "int" === c
                          ? "Number.isInteger(_a0)"
                          : "double" === c || "float" === c
                            ? 'typeof _a0 === "number"'
                            : "bool" === c
                              ? 'typeof _a0 === "boolean"'
                              : "string" === c || "char" === c
                                ? 'typeof _a0 === "string"'
                                : "true",
                      i = a ? `arguments.length === ${t} && ${n}` : n;
                    l.push(`  if (${i}) return _${e}_${s}(${r});`);
                  }
                }
              }
            }
            return [
              ...n,
              `function ${e}(${r}) {
${l.join("\n")}
}`,
            ].join("\n");
          })(e.fname, t);
        s = e.endIdx;
      }
      ((i += n.slice(s)), (n = i));
    }
    let o = n.match(/\bint\s+main\s*\([^)]*\)\s*\{/);
    if (!o)
      return {
        js: "",
        error: "No main() function found",
      };
    let l = n.indexOf("{", o.index),
      u = tK(n, l);
    if (-1 === u)
      return {
        js: "",
        error: "Malformed main()",
      };
    let c = n.slice(l + 1, u),
      f = n.slice(0, o.index);
    return (
      (c = (c = tQ(c, r)).replace(/^\s*return\s+\d+\s*;\s*$/gm, "")),
      {
        js: t0 + f + "\n" + c,
        error: "",
      }
    );
  } catch (e) {
    return {
      js: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

function t2(e: any) {
  try {
    let t = Function(`${e}
return __out;`)();
    return {
      stdout: String(t ?? ""),
      error: "",
    };
  } catch (e) {
    return {
      stdout: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

let t6 = false;

async function t8(e: any) {
  let { js: t, error: n } = t1(e);
  if (n)
    return {
      stdout: "",
      stderr: "",
      error: n,
    };
  let { stdout: r, error: i } = t2(t);
  return {
    stdout: r,
    stderr: "",
    error: i,
  };
}

async function t4(e: any, t: any) {
  let n = [];
  for (let r of t)
    try {
      let t = r.code
          ? r.code.replace(
              "{{FUNC}}",
              (function (e) {
                let t = e;
                t = (t = t.replace(/^\s*#include\s+[<"][^>"]+[>"]\s*\n/gm, "")).replace(
                  /^\s*using\s+namespace\s+\w+;\s*\n/gm,
                  "",
                );
                let n = /int\s+main\s*\([^)]*\)\s*\{/.exec(t);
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
              })(e),
            )
          : e,
        { js: i, error: s } = t1(t);
      if (s) {
        n.push({
          name: r.name,
          passed: false,
          actual: s,
          expected: r.expected,
        });
        continue;
      }
      let { stdout: a, error: o } = t2(i),
        l = "" !== o,
        u = l ? o : a;
      n.push({
        name: r.name,
        passed: !l && a === r.expected,
        actual: u,
        expected: r.expected,
      });
    } catch (e) {
      n.push({
        name: r.name,
        passed: false,
        actual: e instanceof Error ? e.message : String(e),
        expected: r.expected,
      });
    }
  return n;
}

let cU = {
  init: function () {
    return ((t6 = true), Promise.resolve());
  },
  isReady: function () {
    return t6;
  },
  run: t8,
  runTests: t4,
};

export const cppRunner: Runner = cU;
