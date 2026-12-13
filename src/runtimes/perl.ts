/**
 * perl runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let iy = false;

async function iw() {
  iy = true;
}

let iv = `
const __output = [];
function say(...args) {
  __output.push(args.map(String).join('') + '\\n');
}
function __print(...args) {
  __output.push(args.map(String).join(''));
}
function __chomp(s) { return s.replace(/\\n$/, ''); }
function __length(s) { return typeof s === 'string' ? s.length : s; }
function __substr(s, start, len) {
  if (len === undefined) return s.substring(start);
  return s.substring(start, start + len);
}
function __uc(s) { return s.toUpperCase(); }
function __lc(s) { return s.toLowerCase(); }
function __join(sep, arr) { return arr.join(sep); }
function __split(sep, str) {
  if (typeof sep === 'string') return str.split(sep);
  return str.split(sep);
}
function __push(arr, ...vals) { arr.push(...vals); return arr.length; }
function __pop(arr) { return arr.pop(); }
function __shift(arr) { return arr.shift(); }
function __unshift(arr, ...vals) { arr.unshift(...vals); return arr.length; }
function __reverse(arr) { return [...arr].reverse(); }
function __sort(arr) { return [...arr].sort(); }
function __keys(obj) { return Object.keys(obj); }
function __values(obj) { return Object.values(obj); }
function __exists(obj, key) { return key in obj; }
function __delete_key(obj, key) { delete obj[key]; }
function __abs(n) { return Math.abs(n); }
function __int(n) { return Math.trunc(n); }
function __sqrt(n) { return Math.sqrt(n); }
function __chr(n) { return String.fromCharCode(n); }
function __ord(s) { return s.charCodeAt(0); }
function __index(str, substr) { return str.indexOf(substr); }
function __sprintf(fmt, ...args) {
  let i = 0;
  return fmt.replace(/%(-?\\d*\\.?\\d*)?([dsf%])/g, (match, flags, type) => {
    if (type === '%') return '%';
    const val = args[i++];
    if (type === 'd') return String(Math.trunc(Number(val)));
    if (type === 'f') {
      const m = (flags || '').match(/\\.(\\d+)/);
      if (m) return Number(val).toFixed(Number(m[1]));
      return String(Number(val));
    }
    return String(val);
  });
}
function __grep(fn, arr) { return arr.filter(fn); }
function __map(fn, arr) { return arr.map(fn); }
function __scalar(arr) { return arr.length; }
`;

function ix(e: any) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ('"' === e[n]) {
      n++;
      let r = "",
        i = false;
      for (; n < e.length && '"' !== e[n];)
        if ("\\" === e[n] && n + 1 < e.length) {
          let t = e[n + 1];
          ("n" === t
            ? (r += "\\n")
            : "t" === t
              ? (r += "\\t")
              : '"' === t
                ? (r += '"')
                : "\\" === t
                  ? (r += "\\\\")
                  : "$" === t
                    ? (r += "\\$")
                    : (r += e[n] + e[n + 1]),
            (n += 2));
        } else if ("$" === e[n]) {
          if (((i = true), ++n < e.length && "{" === e[n])) {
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
            if (n < e.length && "[" === e[n]) {
              n++;
              let i = "";
              for (; n < e.length && "]" !== e[n];) i += e[n++];
              (n < e.length && n++, (r += "${" + t + "[" + i + "]}"));
            } else if (n < e.length && "{" === e[n]) {
              n++;
              let i = "";
              for (; n < e.length && "}" !== e[n];) i += e[n++];
              (n < e.length && n++,
                /^["']/.test(i) || /^\d+$/.test(i) || (i = '"' + i + '"'),
                (r += "${" + t + "[" + i + "]}"));
            } else r += "${" + t + "}";
          }
        } else "`" === e[n] ? ((r += "\\`"), n++) : (r += e[n++]);
      (n < e.length && n++, i ? (t += "`" + r + "`") : (t += '"' + r + '"'));
    } else if ("'" === e[n]) {
      for (t += e[n++]; n < e.length && "'" !== e[n];)
        "\\" === e[n] && n + 1 < e.length && "'" === e[n + 1] ? ((t += "\\'"), (n += 2)) : (t += e[n++]);
      n < e.length && (t += e[n++]);
    } else if ("#" === e[n]) {
      t += "//" + e.slice(n + 1);
      break;
    } else t += e[n++];
  return t;
}

function i$(e: any) {
  return e.startsWith("$") || e.startsWith("@") || e.startsWith("%") ? e.slice(1) : e;
}

function i_(e: any) {
  return ((e = e.trim()), /^["']/.test(e) || /^\d+$/.test(e)) ? e : /^\$/.test(e) ? e.slice(1) : `"${e}"`;
}

function iE(e: any) {
  var t;
  return "" === (e = e.trim())
    ? e
    : ((e = iS(
        (e = (e = (e = e.replace(/chomp\s*\(\s*\$(\w+)\s*\)/g, "$1 = $1.replace(/\\n$/, '')")).replace(
          /\blength\s*\(\s*\$(\w+)\s*\)/g,
          "$1.length",
        )).replace(/\blength\s*\(\s*("[^"]*")\s*\)/g, "$1.length")),
        "substr",
        (e: any) => {
          let t = ik(e);
          return `__substr(${t.map((e) => iE(e)).join(", ")})`;
        },
      )),
      (e = iS(e, "uc", (e: any) => `__uc(${iE(e)})`)),
      (e = iS(e, "lc", (e: any) => `__lc(${iE(e)})`)),
      (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = iS(e, "join", (e: any) => {
        let t = ik(e);
        if (t.length >= 2) {
          let e = iE(t[0]),
            n = iE(t[1]);
          return `__join(${e}, ${n})`;
        }
        return `__join(${e})`;
      })).replace(/\bsplit\s*\(\s*(\/[^/]+\/)\s*,\s*\$(\w+)\s*\)/g, "__split($1, $2)")).replace(
        /\bsplit\s*\(\s*(\/[^/]+\/)\s*,\s*("[^"]*")\s*\)/g,
        "__split($1, $2)",
      )).replace(/\bsplit\s*\(\s*("[^"]*"|'[^']*')\s*,\s*\$(\w+)\s*\)/g, "__split($1, $2)")).replace(
        /\bsplit\s*\(\s*("[^"]*"|'[^']*')\s*,\s*("[^"]*")\s*\)/g,
        "__split($1, $2)",
      )).replace(/\bscalar\s*\(\s*@(\w+)\s*\)/g, "$1.length")).replace(/\$#(\w+)\s*\+\s*1/g, "$1.length")).replace(
        /\$#(\w+)/g,
        "($1.length - 1)",
      )).replace(/\bkeys\s+%(\w+)/g, "__keys($1)")).replace(/\bvalues\s+%(\w+)/g, "__values($1)")).replace(
        /\bexists\s+\$(\w+)\{([^}]+)\}/g,
        (e: any, t: any, n: any) => `__exists(${t}, ${i_(n)})`,
      )).replace(/\bdefined\s*\(\s*\$(\w+)\s*\)/g, "($1 !== undefined && $1 !== null)")),
      (e = (e = iS(e, "abs", (e: any) => `__abs(${iE(e)})`)).replace(
        /\bint\s*\(\s*([^)]+)\s*\)/g,
        (e: any, t: any) => `__int(${iE(t)})`,
      )),
      (e = iS(e, "sqrt", (e: any) => `__sqrt(${iE(e)})`)),
      (e = iS(e, "chr", (e: any) => `__chr(${iE(e)})`)),
      (e = (e = iS(e, "ord", (e: any) => `__ord(${iE(e)})`)).replace(/\bindex\s*\(([^)]+)\)/g, (e: any, t: any) => {
        let n = ik(t);
        return `__index(${n.map((e) => iE(e)).join(", ")})`;
      })),
      (e = (e = (e = (e = (e = (t = e =
        (e = (e = (e = (e = (e = (e = (e = iS(e, "sprintf", (e: any) => {
          let t = ik(e);
          return `__sprintf(${t.map((e) => iE(e)).join(", ")})`;
        })).replace(/\bgrep\s*\{\s*(.+?)\s*\}\s*@(\w+)/g, (e: any, t: any, n: any) => {
          let r = iE(t.replace(/\$_/g, "__item"));
          return `__grep((__item) => ${r}, ${n})`;
        })).replace(/\bmap\s*\{\s*(.+?)\s*\}\s*@(\w+)/g, (e: any, t: any, n: any) => {
          let r = iE(t.replace(/\$_/g, "__item"));
          return `__map((__item) => ${r}, ${n})`;
        })).replace(/\$(\w+)\{([^}]+)\}/g, (e: any, t: any, n: any) => `${t}[${i_(n)}]`)).replace(
          /\$(\w+)\[([^\]]+)\]/g,
          (e: any, t: any, n: any) => `${t}[${iE(n)}]`,
        )).replace(/@(\w+)/g, "$1")).replace(/\$(\w+)/g, "$1"))
          .replace(/\beq\b/g, "===")
          .replace(/\bne\b/g, "!==")
          .replace(/\blt\b/g, "<")
          .replace(/\bgt\b/g, ">")
          .replace(/\ble\b/g, "<=")
          .replace(/\bge\b/g, ">="))
        .replace(/\s*\.=\s*/g, " += ")
        .replace(/\s+\.\s+/g, " + ")).replace(/\band\b/g, "&&")).replace(/\bor\b/g, "||")).replace(
        /\bnot\b/g,
        "!",
      )).replace(/("[^"]*"|'[^']*'|`[^`]*`)\s+x\s+(\d+|\w+)/g, "$1.repeat($2)")));
}

function iS(e: any, t: any, n: any) {
  let r = RegExp(`\\b${t}\\s*\\(`),
    i = r.exec(e);
  for (; i;) {
    let s = i.index,
      a = e.indexOf("(", s + t.length),
      o = 1,
      l = a + 1;
    for (; l < e.length && o > 0;) ("(" === e[l] ? o++ : ")" === e[l] && o--, l++);
    let u = n(e.slice(a + 1, l - 1));
    ((e = e.slice(0, s) + u + e.slice(l)), (i = r.exec(e)));
  }
  return e;
}

function ik(e: any) {
  let t = [],
    n = 0,
    r = "",
    i = null;
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    i
      ? ((r += a), "\\" === a && s + 1 < e.length ? (r += e[++s]) : a === i && (i = null))
      : '"' === a || "'" === a
        ? ((i = a), (r += a))
        : "(" === a || "[" === a || "{" === a
          ? (n++, (r += a))
          : ")" === a || "]" === a || "}" === a
            ? (n--, (r += a))
            : "," === a && 0 === n
              ? (t.push(r.trim()), (r = ""))
              : (r += a);
  }
  return (r.trim() && t.push(r.trim()), t);
}

async function iL(e: any) {
  try {
    let t = (function (e) {
        let t = e.split("\n"),
          n = [];
        for (let e of t) {
          let t = e.trim();
          "use strict;" === t || "use warnings;" === t || t.startsWith("#!/") || n.push(e);
        }
        let r = [];
        for (let e = 0; e < n.length; e++) {
          let t = n[e];
          for (; e + 1 < n.length;)
            if ((t.trimEnd().replace(/;\s*$/, ""), (t.match(/\(/g) ?? []).length > (t.match(/\)/g) ?? []).length))
              (e++, (t = t.trimEnd() + " " + n[e].trim()));
            else break;
          r.push(t);
        }
        let i = r.map(ix),
          s = [iv];
        for (let e = 0; e < i.length; e++) {
          let t = i[e],
            n = t.trim(),
            r = t.match(/^(\s*)/)?.[1] ?? "";
          if ("" === n) {
            s.push("");
            continue;
          }
          if (n.startsWith("//")) {
            s.push(t);
            continue;
          }
          if (";" === n) continue;
          let a = n.replace(/;\s*$/, ""),
            o = a.match(/^print\s+(.+)$/);
          if (o) {
            let e = iE(o[1].trim());
            s.push(`${r}__print(${e});`);
            continue;
          }
          let l = a.match(/^say\s+(.+)$/);
          if (l) {
            let e = iE(l[1].trim());
            s.push(`${r}say(${e});`);
            continue;
          }
          let u = a.match(/^my\s+\(([^)]+)\)\s*=\s*@_$/);
          if (u) {
            let e = u[1].split(",").map((e) => i$(e.trim()));
            for (let t = s.length - 1; t >= 0; t--) {
              let n = s[t].match(/^(\s*)function\s+(\w+)\(\)\s*\{$/);
              if (n) {
                let [, r, i] = n;
                s[t] = `${r}function ${i}(${e.join(", ")}) {`;
                break;
              }
              if (s.length - t > 5) break;
            }
            continue;
          }
          let c = a.match(/^my\s+\$(\w+)\s*=\s*@_$/);
          if (c) {
            let e = c[1];
            for (let t = s.length - 1; t >= 0; t--) {
              let n = s[t].match(/^(\s*)function\s+(\w+)\(\)\s*\{$/);
              if (n) {
                let [, r, i] = n;
                s[t] = `${r}function ${i}(${e}) {`;
                break;
              }
              if (s.length - t > 5) break;
            }
            continue;
          }
          let f = a.match(/^my\s+@(\w+)\s*=\s*@_$/);
          if (f) {
            let e = f[1];
            for (let t = s.length - 1; t >= 0; t--) {
              let n = s[t].match(/^(\s*)function\s+(\w+)\(\)\s*\{$/);
              if (n) {
                let [, r, i] = n;
                s[t] = `${r}function ${i}(...${e}) {`;
                break;
              }
              if (s.length - t > 5) break;
            }
            continue;
          }
          let d = a.match(/^my\s+\$(\w+)\s*=\s*pop\s+@(\w+)$/);
          if (d) {
            s.push(`${r}let ${d[1]} = __pop(${d[2]});`);
            continue;
          }
          let h = a.match(/^my\s+\$(\w+)\s*=\s*shift\s+@(\w+)$/);
          if (h) {
            s.push(`${r}let ${h[1]} = __shift(${h[2]});`);
            continue;
          }
          let p = a.match(/^my\s+\$(\w+)\s*=\s*(.+)$/);
          if (p) {
            let [, e, t] = p,
              n = iE(t.trim());
            s.push(`${r}let ${e} = ${n};`);
            continue;
          }
          let m = a.match(/^my\s+@(\w+)\s*=\s*(.+)$/);
          if (m) {
            let [, e, t] = m,
              n = (function (e) {
                if (
                  /^split\s*\(/.test(e) ||
                  /^grep\s*\{/.test(e) ||
                  /^map\s*\{/.test(e) ||
                  /^keys\s+/.test(e) ||
                  /^values\s+/.test(e) ||
                  /^sort\s+/.test(e) ||
                  /^reverse\s+/.test(e)
                )
                  return iE(e);
                let t = e;
                t.startsWith("(") && t.endsWith(")") && (t = t.slice(1, -1).trim());
                let n = t.match(/^(\d+)\.\.(\d+)$/);
                if (n) {
                  let e = parseInt(n[1], 10),
                    t = parseInt(n[2], 10),
                    r = [];
                  for (let n = e; n <= t; n++) r.push(n);
                  return `[${r.join(", ")}]`;
                }
                let r = ik(t);
                return `[${r.map((e) => iE(e)).join(", ")}]`;
              })(t.trim());
            s.push(`${r}let ${e} = ${n};`);
            continue;
          }
          let g = a.match(/^my\s+%(\w+)\s*=\s*(.+)$/);
          if (g) {
            let [, e, t] = g,
              n = (function (e) {
                (e = e.trim()).startsWith("(") && e.endsWith(")") && (e = e.slice(1, -1).trim());
                let t = ik(e),
                  n = [];
                for (let e of t) {
                  let t = e.indexOf("=>");
                  if (t >= 0) {
                    let r = e.slice(0, t).trim(),
                      i = e.slice(t + 2).trim();
                    (r.startsWith('"') || r.startsWith("'") || (r = `"${r}"`), n.push(`${r}: ${iE(i)}`));
                  }
                }
                return `{${n.join(", ")}}`;
              })(t.trim());
            s.push(`${r}let ${e} = ${n};`);
            continue;
          }
          let b = a.match(/^my\s+%(\w+)$/);
          if (b) {
            s.push(`${r}let ${b[1]} = {};`);
            continue;
          }
          let y = a.match(/^my\s+\(([^)]+)\)\s*=\s*(.+)$/);
          if (y) {
            let [, e, t] = y,
              n = e.split(",").map((e) => i$(e.trim())),
              i = iE(t.trim());
            s.push(`${r}let [${n.join(", ")}] = ${i};`);
            continue;
          }
          let w = a.match(/^sub\s+(\w+)\s*\{$/);
          if (w) {
            s.push(`${r}function ${w[1]}() {`);
            continue;
          }
          let v = a.match(/^if\s*\((.+)\)\s*\{$/);
          if (v) {
            s.push(`${r}if (${iE(v[1])}) {`);
            continue;
          }
          let x = a.match(/^}\s*elsif\s*\((.+)\)\s*\{$/);
          if (x) {
            s.push(`${r}} else if (${iE(x[1])}) {`);
            continue;
          }
          if (a.match(/^}\s*else\s*\{$/)) {
            s.push(`${r}} else {`);
            continue;
          }
          let $ = a.match(/^unless\s*\((.+)\)\s*\{$/);
          if ($) {
            s.push(`${r}if (!(${iE($[1])})) {`);
            continue;
          }
          let _ = a.match(/^while\s*\((.+)\)\s*\{$/);
          if (_) {
            s.push(`${r}while (${iE(_[1])}) {`);
            continue;
          }
          let E = a.match(/^until\s*\((.+)\)\s*\{$/);
          if (E) {
            s.push(`${r}while (!(${iE(E[1])})) {`);
            continue;
          }
          let S = a.match(/^for(?:each)?\s+my\s+\$(\w+)\s*\((\d+)\.\.(\d+)\)\s*\{$/);
          if (S) {
            let [, e, t, n] = S;
            s.push(`${r}for (let ${e} = ${t}; ${e} <= ${n}; ${e}++) {`);
            continue;
          }
          let k = a.match(/^for(?:each)?\s+my\s+\$(\w+)\s*\((.+?)\.\.(.+?)\)\s*\{$/);
          if (k) {
            let [, e, t, n] = k;
            s.push(`${r}for (let ${e} = ${iE(t)}; ${e} <= ${iE(n)}; ${e}++) {`);
            continue;
          }
          let L = a.match(/^for(?:each)?\s+my\s+\$(\w+)\s*\(@(\w+)\)\s*\{$/);
          if (L) {
            let [, e, t] = L;
            s.push(`${r}for (const ${e} of ${t}) {`);
            continue;
          }
          let C = a.match(/^for(?:each)?\s+my\s+\$(\w+)\s*\((.+)\)\s*\{$/);
          if (C) {
            let [, e, t] = C;
            s.push(`${r}for (const ${e} of ${iE(t)}) {`);
            continue;
          }
          let N = a.match(/^push\s+@(\w+)\s*,\s*(.+)$/);
          if (N) {
            s.push(`${r}__push(${N[1]}, ${iE(N[2])});`);
            continue;
          }
          let R = a.match(/^pop\s+@(\w+)$/);
          if (R) {
            s.push(`${r}__pop(${R[1]});`);
            continue;
          }
          let I = a.match(/^shift\s+@(\w+)$/);
          if (I) {
            s.push(`${r}__shift(${I[1]});`);
            continue;
          }
          let M = a.match(/^unshift\s+@(\w+)\s*,\s*(.+)$/);
          if (M) {
            s.push(`${r}__unshift(${M[1]}, ${iE(M[2])});`);
            continue;
          }
          let A = a.match(/^\$(\w+)\{(.+?)\}\s*=\s*(.+)$/);
          if (A) {
            let [, e, t, n] = A;
            s.push(`${r}${e}[${i_(t)}] = ${iE(n)};`);
            continue;
          }
          let T = a.match(/^delete\s+\$(\w+)\{(.+?)\}$/);
          if (T) {
            s.push(`${r}__delete_key(${T[1]}, ${i_(T[2])});`);
            continue;
          }
          let D = a.match(/^\$(\w+)\s*=\s*(.+)$/);
          if (D) {
            s.push(`${r}${D[1]} = ${iE(D[2].trim())};`);
            continue;
          }
          let X = a.match(/^\$(\w+)(\+\+|--)$/);
          if (X) {
            s.push(`${r}${X[1]}${X[2]};`);
            continue;
          }
          let j = a.match(/^\$(\w+)\s*(\+=|-=|\*=|\/=|%=|\.=)\s*(.+)$/);
          if (j) {
            let [, e, t, n] = j,
              i = iE(n.trim());
            ".=" === t
              ? s.push(`${r}${e} += String(${i});`)
              : "+=" === t
                ? s.push(`${r}${e} += Number(${i});`)
                : s.push(`${r}${e} ${t} ${i};`);
            continue;
          }
          let O = a.match(/^return\s+(.+)$/);
          if (O) {
            s.push(`${r}return ${iE(O[1].trim())};`);
            continue;
          }
          if ("return" === a) {
            s.push(`${r}return;`);
            continue;
          }
          if ("}" === a) {
            s.push(`${r}}`);
            continue;
          }
          let B = a.match(/^(\w+)\((.*)?\)$/);
          if (B) {
            let [, e, t] = B,
              n = t ? iE(t) : "";
            s.push(`${r}${e}(${n});`);
            continue;
          }
          s.push(`${r}${iE(a)};`);
        }
        return (s.push('\nconsole.log(__output.join(""))'), s.join("\n"));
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

async function iC(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = false,
          i = 0;
        for (let e of t) {
          let t = e.trim();
          r
            ? (n.push(e),
              (i += (e.match(/\{/g) ?? []).length),
              (i -= (e.match(/\}/g) ?? []).length) <= 0 && ((r = false), (i = 0)))
            : /^sub\s+\w+/.test(t) &&
              ((r = true),
              (i = 0),
              n.push(e),
              (i += (e.match(/\{/g) ?? []).length),
              (i -= (e.match(/\}/g) ?? []).length) <= 0 &&
                e.includes("{") &&
                e.includes("}") &&
                ((r = false), (i = 0)));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await iL(t),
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

export const perlRunner: Runner = {
  init: iw,
  isReady: function () {
    return iy;
  },
  run: iL,
  runTests: iC,
};
