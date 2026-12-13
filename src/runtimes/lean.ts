/**
 * lean runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let n_ = false;

async function nE() {
  n_ = true;
}

let nS = `
const __output = [];

const IO = {
  println: (s) => {
    __output.push(String(s === null || s === undefined ? "" : s) + "\\n");
    return { __isIO: true };
  },
  print: (s) => {
    __output.push(String(s === null || s === undefined ? "" : s));
    return { __isIO: true };
  },
};

function __show(v) {
  if (v === null || v === undefined) return "none";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(__show).join(", ") + "]";
  if (v.__isIO) return "";
  if (v.__type === "some") return "some " + __show(v.value);
  if (v.__type === "none") return "none";
  if (v.__type === "Tuple") return "(" + v.values.map(__show).join(", ") + ")";
  return String(v);
}

function __eval(fn) {
  try {
    const result = fn();
    if (result !== null && result !== undefined && !(result && result.__isIO)) {
      __output.push(__show(result) + "\\n");
    }
  } catch(e) {
    __output.push("error: " + (e.message || String(e)) + "\\n");
  }
}

function some(x) { return { __type: "some", value: x }; }
const none = { __type: "none" };

function not(b) { return !b; }
function id(x) { return x; }

function __append(a, b) {
  if (typeof a === "string" && typeof b === "string") return a + b;
  if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
  return String(a) + String(b);
}

function __natDiv(a, b) { return b === 0 ? 0 : Math.trunc(a / b); }
function __natMod(a, b) { return b === 0 ? 0 : ((a % b) + Math.abs(b)) % Math.abs(b); }
function __pow(a, b) { return Math.pow(a, b); }
`;

function nk(e: any) {
  return (e = e.replace(/\/\-[\s\S]*?\-\//g, "")).replace(/--[^\n]*/g, "");
}

function nL(e: any) {
  return e.replace(/'/g, "_");
}

function nC(e: any) {
  let t = [],
    n = 0,
    r = "";
  for (let i = 0; i < e.length; i++) {
    let s = e[i];
    if ("(" === s) (n > 0 && (r += s), n++);
    else if (")" === s)
      --n > 0
        ? (r += s)
        : (t.push(
            ...(function (e) {
              (e = e.trim()).startsWith("(") && e.endsWith(")") && (e = e.slice(1, -1).trim());
              let t = e.indexOf(":");
              return -1 !== t
                ? e.slice(0, t).trim().split(/\s+/).filter(Boolean).map(nL)
                : e.split(/\s+/).filter(Boolean).map(nL);
            })(r.trim()),
          ),
          (r = ""));
    else if (" " === s && 0 === n) {
      if (r.trim()) {
        let e = r.trim();
        (/^[A-Z]/.test(e) || ":" === e || "→" === e || t.push(nL(e)), (r = ""));
      }
    } else r += s;
  }
  if (r.trim() && 0 === n) {
    let e = r.trim();
    /^[A-Z]/.test(e) || ":" === e || "→" === e || t.push(nL(e));
  }
  return t;
}

function nN(e: any): any {
  if (!(e = e.trim())) return "undefined";
  if (e.startsWith("!") && !e.startsWith("!=")) return `!(${nN(e.slice(1).trim())})`;
  if (e.startsWith("not ")) return `!(${nN(e.slice(4).trim())})`;
  if (e.startsWith("-") && /^-\d/.test(e)) return e;
  if (/^if\s/.test(e))
    return (function (e): any {
      let t = nR(e, "then", 2);
      if (-1 === t) return "/* invalid if */ undefined";
      let n = nR(e, "else", t + 4);
      if (-1 === n) return "/* invalid if */ undefined";
      let r = e.slice(3, t).trim(),
        i = e.slice(t + 4, n).trim(),
        s = e.slice(n + 4).trim();
      return `(${nN(r)} ? ${nN(i)} : ${nN(s)})`;
    })(e);
  if (/^match\s/.test(e)) {
    var t,
      n = e;
    let r = n.indexOf(" with");
    if (-1 === r) return "/* invalid match */ undefined";
    let i: any = nN(n.slice(6, r).trim()),
      s: any = (function (e) {
        let t = [];
        for (let n of e.split(/\s*\|\s*/).filter(Boolean)) {
          let e = n.indexOf("=>");
          -1 !== e &&
            t.push({
              pat: n.slice(0, e).trim(),
              body: n.slice(e + 2).trim(),
            });
        }
        return t;
      })(n.slice(r + 5).trim()).map(({ pat: e, body: t }): any => nI(e, "__s", nN(t)));
    return `((__s) => { ${s.join(" ")} return undefined; })(${i})`;
  }
  if (/^fun\s/.test(e))
    return (function (e): any {
      let t = e.slice(4).trim(),
        n = t.indexOf("=>");
      if (-1 === n) return "/* invalid lambda */ undefined";
      let r = t.slice(0, n).trim(),
        i = t.slice(n + 2).trim(),
        s = nC(r);
      return `((${s.join(", ")}) => ${nN(i)})`;
    })(e);
  if (/^let\s/.test(e))
    return (function (e): any {
      let t = e.slice(4).trim(),
        n = t.indexOf(":=");
      if (-1 === n) return "/* invalid let */ undefined";
      let r = nL(t.slice(0, n).split(":")[0].trim()),
        i = t.slice(n + 2).trim(),
        s = i.indexOf(";"),
        a = i.indexOf("\n"),
        o = i.length;
      -1 !== s ? (o = s) : -1 !== a && (o = a);
      let l = i.slice(0, o).trim(),
        u = i.slice(o + 1).trim();
      return u ? `(() => { const ${r} = ${nN(l)}; return ${nN(u)}; })()` : `const ${r} = ${nN(l)}`;
    })(e);
  if (/^do(\s|$)/.test(e)) {
    let n;
    return (
      (n = ((t = e).startsWith("do") ? t.slice(2).trim() : t)
        .split("\n")
        .map((e: any) => e.trim())
        .filter(Boolean)
        .map((e: any) => {
          if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*←/.test(e)) {
            let t = e.indexOf("←"),
              n = nL(e.slice(0, t).trim()),
              r = e.slice(t + 1).trim();
            return `let ${n} = ${nN(r)};`;
          }
          if (e.startsWith("let ")) {
            let t = e.slice(4).trim(),
              n = t.indexOf(":=");
            if (-1 !== n) {
              let e = t.slice(0, n).split(":")[0].trim(),
                r = t.slice(n + 2).trim();
              return `let ${nL(e)} = ${nN(r)};`;
            }
          }
          return e.startsWith("return ") ? `return ${nN(e.slice(7).trim())};` : `${nN(e)};`;
        })),
      `(() => { ${n.join(" ")} return { __isIO: true }; })()`
    );
  }
  if (e.startsWith("[") && e.endsWith("]")) {
    let t = 0,
      n = false,
      r = -1;
    for (let i = 0; i < e.length; i++) {
      let s = e[i];
      if ("\\" === s && n) {
        i++;
        continue;
      }
      if ('"' === s) {
        n = !n;
        continue;
      }
      if (!n) {
        if ("[" === s) t++;
        else if ("]" === s && 0 == --t) {
          r = i;
          break;
        }
      }
    }
    if (r === e.length - 1) {
      let t = e.slice(1, -1).trim();
      return t ? "[" + nT(t).map(nN).join(", ") + "]" : "[]";
    }
  }
  if (e.startsWith("(") && e.endsWith(")")) {
    let t = 0,
      n = false,
      r = -1;
    for (let i = 0; i < e.length; i++) {
      let s = e[i];
      if ("\\" === s && n) {
        i++;
        continue;
      }
      if ('"' === s) {
        n = !n;
        continue;
      }
      if (!n) {
        if ("(" === s) t++;
        else if (")" === s && 0 == --t) {
          r = i;
          break;
        }
      }
    }
    if (r === e.length - 1) {
      let t = e.slice(1, -1).trim();
      if (!t) return "null";
      let n = nT(t);
      return n.length >= 2 ? '{__type:"Tuple",values:[' + n.map(nN).join(", ") + "]}" : "(" + nN(t) + ")";
    }
  }
  if (e.startsWith('"')) {
    let t = 1;
    for (; t < e.length;) {
      if ("\\" === e[t]) {
        t += 2;
        continue;
      }
      if ('"' === e[t]) break;
      t++;
    }
    if (t === e.length - 1) return e;
  }
  if (e.startsWith("'")) {
    let t = 1;
    for (; t < e.length;) {
      if ("\\" === e[t]) {
        t += 2;
        continue;
      }
      if ("'" === e[t]) break;
      t++;
    }
    if (t === e.length - 1) return e;
  }
  if (/^-?\d+(\.\d+)?$/.test(e)) return e;
  if ("true" === e) return "true";
  if ("false" === e) return "false";
  if ("none" === e) return "none";
  let r: any = (function (e): any {
    for (let [t, n] of nM) {
      let r = (function (e, t) {
        let n = 0,
          r = false,
          i = -1;
        for (let s = 0; s <= e.length - t.length; s++) {
          let a = e[s];
          if ("\\" === a && r) {
            s++;
            continue;
          }
          if ('"' === a && !r) {
            r = true;
            continue;
          }
          if ('"' === a && r) {
            r = false;
            continue;
          }
          if (!r) {
            if ("(" === a || "[" === a) {
              n++;
              continue;
            }
            if (")" === a || "]" === a) {
              n--;
              continue;
            }
            if (0 === n && e.slice(s, s + t.length) === t) {
              let n = s > 0 ? e[s - 1] : " ",
                r = s + t.length < e.length ? e[s + t.length] : " ";
              if (
                (">" === t && ("=" === n || "=" === r)) ||
                ("<" === t && ("=" === n || "=" === r)) ||
                ("+" === t && ("+" === n || "+" === r)) ||
                ("-" === t && "-" === n) ||
                ("/" === t && "/" === r) ||
                ("!" === t && "=" === r) ||
                (":" === t && (":" === e[s + 1] || (s > 0 && ":" === e[s - 1]))) ||
                ("=" === t && ("=" === n || "!" === n || "<" === n || ">" === n)) ||
                ("=" === t && ">" === r) ||
                ("*" === t && ("*" === n || "*" === r)) ||
                ("^" === t && ("^" === n || "^" === r))
              )
                continue;
              i = s;
            }
          }
        }
        return i;
      })(e, t);
      if (-1 !== r) {
        let i = e.slice(0, r).trim(),
          s = e.slice(r + t.length).trim();
        if (!i || !s) continue;
        if ("__append" === n) return `__append(${nN(i)}, ${nN(s)})`;
        if ("__cons" === n) return `[${nN(i)}, ...${nN(s)}]`;
        if ("__pow" === n) return `__pow(${nN(i)}, ${nN(s)})`;
        if ("__natDiv" === n) return `__natDiv(${nN(i)}, ${nN(s)})`;
        if ("__natMod" === n) return `__natMod(${nN(i)}, ${nN(s)})`;
        return `(${nN(i)} ${n} ${nN(s)})`;
      }
    }
    return null;
  })(e);
  if (r) return r;
  let i: any = (function (e): any {
    let t = 0,
      n = false;
    for (let r = 0; r < e.length; r++) {
      let i = e[r];
      if ('"' === i && !n) {
        n = true;
        continue;
      }
      if ('"' === i && n) {
        n = false;
        continue;
      }
      if (!n) {
        if ("(" === i || "[" === i) {
          t++;
          continue;
        }
        if (")" === i || "]" === i) {
          t--;
          continue;
        }
        if (r > 0 && "." === i && 0 === t) {
          let t = e.slice(0, r).trim(),
            n = e
              .slice(r + 1)
              .trim()
              .match(/^([a-zA-Z_][a-zA-Z0-9_]*)(.*)$/);
          if (!n) continue;
          let i = n[1],
            s = n[2].trim(),
            a: any = nN(t);
          if ("IO" === a || "List" === a || "Array" === a || "Nat" === a || "String" === a) return null;
          if ("length" === i) return `${a}.length`;
          if ("map" === i) return `${a}.map(${nN(s)})`;
          if ("filter" === i) return `${a}.filter(${nN(s)})`;
          if ("foldl" === i) {
            let e = nA(s);
            if (e.length >= 2) return `${a}.reduce((acc, x) => (${nN(e[0])})(acc, x), ${nN(e[1])})`;
            return `${a}.reduce(${nN(s)})`;
          }
          if ("foldr" === i) {
            let e = nA(s);
            if (e.length >= 2) return `${a}.reduceRight((acc, x) => (${nN(e[0])})(x, acc), ${nN(e[1])})`;
          }
          if ("reverse" === i) return `[...${a}].reverse()`;
          if ("tail" === i) return `${a}.slice(1)`;
          if ("append" === i) return `[...${a}, ...${nN(s)}]`;
          if ("contains" === i) return `${a}.includes(${nN(s)})`;
          if ("any" === i) return `${a}.some(${nN(s)})`;
          if ("all" === i) return `${a}.every(${nN(s)})`;
          if (s) {
            let e = nA(s);
            return `${a}.${i}(${e.map(nN).join(", ")})`;
          }
          return `${a}.${i}`;
        }
      }
    }
    return null;
  })(e);
  if (i) return i;
  let s: any = (function (e): any {
    let t = e.match(/^([a-zA-Z_][a-zA-Z0-9_.']*)((\s+)[\s\S]+)?$/);
    if (!t || !t[2]) return null;
    let n = nL(t[1]),
      r = t[2].trim();
    if (!r) return n;
    let i = nA(r);
    return 0 === i.length ? n : `${n}(${i.map(nN).join(", ")})`;
  })(e);
  return s || nL(e);
}

function nR(e: any, t: any, n = 0) {
  let r = 0,
    i = false;
  for (let s = n; s <= e.length - t.length; s++) {
    let n = e[s];
    if ('"' === n && !i) {
      i = true;
      continue;
    }
    if ('"' === n && i) {
      i = false;
      continue;
    }
    if (!i) {
      if ("(" === n || "[" === n) {
        r++;
        continue;
      }
      if (")" === n || "]" === n) {
        r--;
        continue;
      }
      if (0 === r && e.slice(s, s + t.length) === t) {
        let n = 0 === s ? " " : e[s - 1],
          r = s + t.length >= e.length ? " " : e[s + t.length];
        if (/\s/.test(n) && /[\s(]/.test(r)) return s;
      }
    }
  }
  return -1;
}

function nI(e: any, t: any, n: any): any {
  if ("_" === e) return `else { return ${n}; }`;
  if ("[]" === e) return `if (${t}.length === 0) { return ${n}; }`;
  if (/^\d+$/.test(e)) return `if (${t} === ${e}) { return ${n}; }`;
  if ("true" === e) return `if (${t} === true) { return ${n}; }`;
  if ("false" === e) return `if (${t} === false) { return ${n}; }`;
  if ("none" === e) return `if (!${t} || ${t}.__type === "none") { return ${n}; }`;
  if (e.startsWith("some ")) {
    let r = nL(e.slice(5).trim());
    return `if (${t} && ${t}.__type === "some") { const ${r} = ${t}.value; return ${n}; }`;
  }
  if (e.includes(" :: ")) {
    let r = e.indexOf(" :: "),
      i = nL(e.slice(0, r).trim()),
      s = nL(e.slice(r + 4).trim());
    return `if (${t}.length > 0) { const ${i} = ${t}[0]; const ${s} = ${t}.slice(1); return ${n}; }`;
  }
  if (e.startsWith('"') || e.startsWith("'")) return `if (${t} === ${e}) { return ${n}; }`;
  let r = e.match(/^([a-z_][a-zA-Z0-9_]*)\s*\+\s*1$/);
  if (r) {
    let e = nL(r[1]);
    return `if (${t} > 0) { const ${e} = ${t} - 1; return ${n}; }`;
  }
  if (/^[a-z_][a-zA-Z0-9_']*$/.test(e)) {
    let r = nL(e);
    return `else { const ${r} = ${t}; return ${n}; }`;
  }
  return `if (${t} === ${nN(e)}) { return ${n}; }`;
}

let nM = [
  ["||", "||"],
  ["&&", "&&"],
  ["==", "==="],
  ["!=", "!=="],
  [">=", ">="],
  ["<=", "<="],
  [">", ">"],
  ["<", "<"],
  ["^", "__pow"],
  ["++", "__append"],
  ["::", "__cons"],
  ["+", "+"],
  ["-", "-"],
  ["*", "*"],
  ["/", "__natDiv"],
  ["%", "__natMod"],
];

function nA(e: any) {
  let t = [],
    n = 0,
    r = "",
    i = false,
    s = 0;
  for (; s < e.length;) {
    let a = e[s];
    ('"' !== a || i
      ? '"' === a && i
        ? ((i = false), (r += a))
        : i
          ? "\\" === a
            ? ((r += a + (e[s + 1] || "")), s++)
            : (r += a)
          : "(" === a || "[" === a
            ? (n++, (r += a))
            : ")" === a || "]" === a
              ? (n--, (r += a))
              : " " === a && 0 === n
                ? r.trim() && (t.push(r.trim()), (r = ""))
                : (r += a)
      : ((i = true), (r += a)),
      s++);
  }
  return (r.trim() && t.push(r.trim()), t);
}

function nT(e: any) {
  let t = [],
    n = 0,
    r = "",
    i = false;
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    '"' !== a || i
      ? '"' === a && i
        ? ((i = false), (r += a))
        : i
          ? (r += a)
          : "(" === a || "[" === a
            ? (n++, (r += a))
            : ")" === a || "]" === a
              ? (n--, (r += a))
              : "," === a && 0 === n
                ? (t.push(r.trim()), (r = ""))
                : (r += a)
      : ((i = true), (r += a));
  }
  return (r.trim() && t.push(r.trim()), t);
}

function nD(e: any) {
  let t = e.split("\n"),
    n = [],
    r: any = [];
  for (let e of t) {
    let t = e.trim();
    (/^(def |#eval |#check )/.test(t) && r.length > 0 && (n.push(r.join("\n")), (r = [])), r.push(e));
  }
  return (r.length > 0 && n.push(r.join("\n")), n);
}

async function nX(e: any) {
  try {
    let t = (function (e) {
      let t = nD((e = nk(e))),
        n = [nS];
      for (let e of t) {
        let t = e.trim();
        if (t) {
          if (t.startsWith("#eval ")) {
            let e = t.slice(6).trim();
            n.push(`__eval(() => ${nN(e)});`);
          } else if (t.startsWith("#check ")) {
          } else if (t.startsWith("def ")) {
            let t = (function (e) {
              let t,
                n,
                r = e.split("\n").filter((e: any) => e.trim());
              if (!r.length || !r[0].trim().startsWith("def ")) return null;
              let i = r[0].trim().slice(4).trim(),
                s = i.indexOf(":="),
                a = r.slice(1).filter((e: any) => e.trim().startsWith("|"));
              r.slice(1).some((e: any) => e.trim().startsWith("match "));
              let o = -1 === s && a.length > 0;
              if (-1 !== s) {
                ((t = i.slice(0, s).trim()), (n = i.slice(s + 2).trim()));
                let e = r.slice(1);
                e.length > 0 && (n += " " + e.map((e: any) => e.trim()).join(" "));
              } else ((t = i.trim()), (n = ""));
              let l = t;
              {
                let e = 0,
                  t = -1;
                for (let n = 0; n < l.length; n++) {
                  let r = l[n];
                  "(" === r ? e++ : ")" === r ? e-- : ":" === r && 0 === e && (t = n);
                }
                -1 !== t && (l = l.slice(0, t).trim());
              }
              let u = l.split(/\s+/),
                c = nL(u[0]),
                f = l.slice(u[0].length).trim(),
                d = f ? nC(f) : [];
              if (o) {
                let e = [];
                for (let t of a) {
                  let n = t.trim().slice(1).trim(),
                    r = n.indexOf("=>");
                  -1 !== r &&
                    e.push({
                      pat: n.slice(0, r).trim(),
                      body: n.slice(r + 2).trim(),
                    });
                }
                return {
                  name: c,
                  params: d,
                  body: n,
                  patterns: e,
                };
              }
              return {
                name: c,
                params: d,
                body: n,
                patterns: null,
              };
            })(e);
            t &&
              n.push(
                (function (e) {
                  let { name: t, params: n, body: r, patterns: i } = e;
                  if (i && i.length > 0)
                    return (function (e, t, n) {
                      let r = "__p0",
                        i = [r, ...t],
                        s = n.map(({ pat: e, body: t }) => nI(e, r, nN(t)));
                      return `function ${e}(${i.join(", ")}) { ${s.join(" ")} }`;
                    })(t, n, i);
                  if (0 === n.length) return `const ${t} = ${nN(r)};`;
                  let s = nN(r.replace(/\n\s*/g, " "));
                  return `function ${t}(${n.join(", ")}) { return ${s}; }`;
                })(t),
              );
          }
        }
      }
      return n.join("\n");
    })(e);
    return {
      stdout: Function(t + "\nreturn __output.join('');")(),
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

async function nj(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = nD(nk(e))
        .filter((e) => e.trim().startsWith("def "))
        .join("\n");
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await nX(t),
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

export const leanRunner: Runner = {
  init: nE,
  isReady: function () {
    return n_;
  },
  run: nX,
  runTests: nj,
};
