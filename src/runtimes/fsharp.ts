/**
 * fsharp runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let rQ = false;

async function r0() {
  rQ = true;
}

let r1 = `
const __output = [];
function println(s) {
  if (s === undefined || s === null) { __output.push('\\n'); return; }
  __output.push(String(s) + '\\n');
}
function print(s) {
  if (s === undefined || s === null) return;
  __output.push(String(s));
}
function fst(t) { return t[0]; }
function snd(t) { return t[1]; }
const List = {
  map: (f) => (lst) => lst.map(f),
  filter: (f) => (lst) => lst.filter(f),
  fold: (f) => (init) => (lst) => lst.reduce((acc, x) => f(acc, x), init),
  length: (lst) => lst.length,
  head: (lst) => lst[0],
  tail: (lst) => lst.slice(1),
  sum: (lst) => lst.reduce((a, b) => a + b, 0),
  isEmpty: (lst) => lst.length === 0,
  rev: (lst) => [...lst].reverse(),
  append: (xs) => (ys) => [...xs, ...ys],
  item: (i) => (lst) => lst[i],
  iter: (f) => (lst) => { lst.forEach(f); },
  exists: (f) => (lst) => lst.some(f),
  forall: (f) => (lst) => lst.every(f),
  max: (lst) => Math.max(...lst),
  min: (lst) => Math.min(...lst),
  sort: (lst) => [...lst].sort((a, b) => a - b),
  average: (lst) => lst.reduce((a, b) => a + b, 0) / lst.length,
  collect: (f) => (lst) => lst.flatMap(f),
  ofList: (lst) => lst,
  toList: (lst) => lst,
};
`;

function r2(e: any) {
  return e.length - e.trimStart().length;
}

let r6 = {
  fst: 1,
  snd: 1,
};

function r8(e: any) {
  let t = [],
    n = 0;
  for (; n < e.length;) {
    for (; n < e.length && /\s/.test(e[n]);) n++;
    if (n >= e.length) break;
    let r = n,
      i = e[n];
    if ("(" === i || "[" === i) {
      let t = "(" === i ? ")" : "]",
        r = 1;
      for (n++; n < e.length && r > 0;) (e[n] === i ? r++ : e[n] === t && r--, n++);
    } else if ('"' === i) {
      for (n++; n < e.length && '"' !== e[n];) ("\\" === e[n] && n++, n++);
      n++;
    } else if ("`" === i) {
      for (n++; n < e.length && "`" !== e[n];) ("\\" === e[n] && n++, n++);
      n++;
    } else for (; n < e.length && !/\s/.test(e[n]);) n++;
    n > r && t.push(e.slice(r, n));
  }
  return t;
}

function r4(e: any, t: any) {
  let n = 0,
    r = false;
  for (let i = 0; i <= e.length - t.length; i++) {
    if (!r && '"' === e[i]) {
      r = true;
      continue;
    }
    if (r) {
      "\\" === e[i] ? i++ : '"' === e[i] && (r = false);
      continue;
    }
    if ("(" === e[i] || "[" === e[i]) {
      n++;
      continue;
    }
    if (")" === e[i] || "]" === e[i]) {
      n--;
      continue;
    }
    if (0 === n && e.slice(i, i + t.length) === t) return i;
  }
  return -1;
}

function r3(e: any, t: any) {
  let n = RegExp(`\\b${t}\\b`),
    r = 0,
    i = false;
  for (let s = 0; s <= e.length - t.length; s++) {
    if (!i && '"' === e[s]) {
      i = true;
      continue;
    }
    if (i) {
      "\\" === e[s] ? s++ : '"' === e[s] && (i = false);
      continue;
    }
    if ("(" === e[s] || "[" === e[s]) {
      r++;
      continue;
    }
    if (")" === e[s] || "]" === e[s]) {
      r--;
      continue;
    }
    if (0 === r && n.test(e.slice(s, s + t.length + 2)) && e.slice(s).match(RegExp(`^${t}\\b`))) return s;
  }
  return -1;
}

let r5 = {
  "List.map": 2,
  "List.filter": 2,
  "List.fold": 3,
  "List.length": 1,
  "List.head": 1,
  "List.tail": 1,
  "List.sum": 1,
  "List.isEmpty": 1,
  "List.rev": 1,
  "List.append": 2,
  "List.item": 2,
  "List.iter": 2,
  "List.exists": 2,
  "List.forall": 2,
  "List.max": 1,
  "List.min": 1,
  "List.sort": 1,
  "List.average": 1,
  "List.collect": 2,
  "List.ofList": 1,
  "List.toList": 1,
};

function r9(e: any, t: any, n: any) {
  let r = e.match(/^(\w+)(?:\s+of\s+(.+))?$/);
  if (!r) return;
  let i = r[1];
  (r[2] ? (r[2].includes("*") ? t.set(i, 1) : t.set(i, 0)) : t.set(i, -1), n.add(i));
}

function r7(e: any) {
  let t = [],
    n = 0;
  for (; n < e.length;) {
    let r = e[n];
    if ("" === r.trim()) {
      (t.push(""), n++);
      continue;
    }
    let i = r2(r);
    if (/^\s*(?:let|let\s+rec)\s+[\w(].*=\s*$/.test(r)) {
      let s = r.trimEnd();
      for (n++; n < e.length;) {
        let t = e[n],
          r = t.trim();
        if ("" === r) {
          n++;
          break;
        }
        if (r2(t) <= i) break;
        ((s += " " + r), n++);
      }
      t.push(s);
      continue;
    }
    (t.push(r), n++);
  }
  return t;
}

function ie(e: any, t: any, n: any): any {
  let r,
    i = e
      .trim()
      .replace(/^\(|\)$/g, "")
      .trim()
      .match(/^fun\s+(.*?)\s*->\s*(.*)$/s);
  if (!i) return e;
  let s = i[1].trim(),
    a = i[2].trim(),
    o = s.match(/^\(([^)]+)\)$/);
  r = o
    ? "[" +
      o[1]
        .split(",")
        .map((e: any) => e.trim())
        .join(", ") +
      "]"
    : s.split(/\s+/).join(", ");
  let l: any = ir(a, t, n);
  return `(${r}) => ${l}`;
}

function it(e: any, t: any, n: any): any {
  if (!(e = e.trim())) return e;
  if (/^(?:\()?fun\s+/.test(e)) return ie(e, t, n);
  if (/^if\s+/.test(e))
    return (function e(t, n, r): any {
      let i = t.trim();
      if (!i.startsWith("if ")) return t;
      let s = i.slice(3),
        a = r3(s, "then");
      if (-1 === a) return t;
      let o: any = ir(s.slice(0, a).trim(), n, r),
        l = r3((s = s.slice(a + 4).trim()), "elif"),
        u = r3(s, "else");
      if (-1 !== l && (-1 === u || l < u)) {
        let t: any = ir(s.slice(0, l).trim(), n, r),
          i: any = e("if " + s.slice(l + 4).trim(), n, r);
        return `(${o}) ? ${t} : ${i}`;
      }
      if (-1 !== u) {
        let e: any = ir(s.slice(0, u).trim(), n, r),
          t: any = ir(s.slice(u + 4).trim(), n, r);
        return `(${o}) ? ${e} : ${t}`;
      }
      return t;
    })(e, t, n);
  if (/^match\s+/.test(e)) {
    var r = e;
    let i = r.trim().match(/^match\s+(.+?)\s+with\s+(\|.*)$/s);
    if (!i) return r;
    let s: any = ir(i[1].trim(), t, n),
      a = (function (e) {
        let t = [],
          n = e.split(/\|(?=\s*[\w_(])/).filter((e: any) => e.trim()),
          r = [];
        for (let e of n) {
          let n = e.trim(),
            i = n.indexOf("->");
          if (-1 === i) r.push(n.trim());
          else {
            let e = n.slice(0, i).trim(),
              s = n.slice(i + 2).trim(),
              a = [...r, e].join(" | ");
            ((r = []),
              t.push({
                pattern: a,
                body: s,
              }));
          }
        }
        return t;
      })(i[2].trim());
    if (!a.length) return r;
    let o: any = a
      .map((e): any =>
        (function (e, t, n, r, i): any {
          let s: any = ir(t, r, i);
          if ("_" === e) return `return ${s};`;
          if (e.includes("|")) {
            let t = e
              .split("|")
              .map((e) => e.trim())
              .map((e) => `__m === ${e}`)
              .join(" || ");
            return `if (${t}) return ${s};`;
          }
          let a = e.match(/^(\w+)\s+\(([^)]+)\)$/);
          if (a && i.has(a[1])) {
            let e = a[1],
              t = a[2].split(",").map((e) => e.trim()),
              n = `const [${t.join(", ")}] = __m.value;`;
            return `if (__m.tag === "${e}") { ${n} return ${s}; }`;
          }
          let o = e.match(/^(\w+)\s+(\w+)$/);
          if (o && i.has(o[1])) {
            let e = o[1],
              t = o[2];
            return `if (__m.tag === "${e}") { const ${t} = __m.value; return ${s}; }`;
          }
          return i.has(e) ? `if (__m.tag === "${e}") return ${s};` : `if (__m === ${e}) return ${s};`;
        })(e.pattern, e.body, 0, t, n),
      )
      .join(" ");
    return `(() => { const __m = ${s}; ${o} })()`;
  }
  if (/^not\s+/.test(e)) return "!" + it(e.slice(4), t, n);
  if (e.startsWith("["))
    return (function (e, t, n) {
      if (!e.startsWith("[")) return e;
      let r = e.slice(1, -1).trim();
      if (!r) return "[]";
      let i = r.match(/^(.+?)\.\.(.*?)$/);
      if (i) {
        let e = i[1].trim(),
          t = i[2].trim(),
          n = t.match(/^(.+?)\.\.(.*?)$/);
        if (n) {
          let t = n[1].trim(),
            r = n[2].trim();
          return `Array.from({length: Math.floor((${r} - ${e}) / ${t}) + 1}, (_, i) => ${e} + i * ${t})`;
        }
        return `Array.from({length: ${t} - ${e} + 1}, (_, i) => i + (${e}))`;
      }
      return (
        "[" +
        r
          .split(";")
          .map((e: any) => it(e.trim(), t, n))
          .join(", ") +
        "]"
      );
    })(e, t, n);
  if (e.startsWith("{") && -1 !== r4(e, "=")) {
    var i = e;
    if (!i.startsWith("{")) return i;
    let r = i.slice(1, -1).trim();
    return r
      ? "{" +
          r
            .split(";")
            .map((e: any) => {
              let r = e.indexOf("=");
              if (-1 === r) return e.trim();
              let i = e.slice(0, r).trim(),
                s = it(e.slice(r + 1).trim(), t, n);
              return `${i}: ${s}`;
            })
            .join(", ") +
          "}"
      : "{}";
  }
  if (e.startsWith("`") || e.startsWith('"')) return e;
  if (e.startsWith("(") && e.endsWith(")")) {
    let r = e.slice(1, -1),
      i = 0;
    for (let e of r)
      if ("(" === e || "[" === e) i++;
      else if (")" === e || "]" === e) i--;
      else if ("," === e && 0 === i)
        return (
          "[" +
          (function (e, t) {
            let n = [],
              r = 0,
              i = "";
            for (let t = 0; t < e.length; t++) {
              if ("(" === e[t] || "[" === e[t]) r++;
              else if (")" === e[t] || "]" === e[t]) r--;
              else if (0 === r && "," === e.slice(t, t + 1)) {
                (n.push(i), (i = ""), (t += 0));
                continue;
              }
              i += e[t];
            }
            return (n.push(i), n);
          })(r, ",")
            .map((e): any => it(e.trim(), t, n))
            .join(", ") +
          "]"
        );
    return "(" + it(r, t, n) + ")";
  }
  let s = r8(e);
  if (!s.length) return e;
  let a = s[0];
  if (/^[A-Z]/.test(a) && n.has(a)) {
    if (1 === s.length) return `{tag: "${a}", value: null}`;
    let e: any = it(s.slice(1).join(" "), t, n);
    return `{tag: "${a}", value: ${e}}`;
  }
  if (undefined !== (r5 as any)[a] && s.length > 1) {
    let e = a;
    for (let r = 1; r < s.length; r++) e += "(" + it(s[r], t, n) + ")";
    return e;
  }
  let o = (r6 as any)[a];
  if (undefined !== o && s.length > 1) {
    let e = a;
    for (let r = 1; r <= Math.min(o, s.length - 1); r++) e += "(" + it(s[r], t, n) + ")";
    return e;
  }
  let l = t.get(a);
  if (undefined !== l && s.length > 1) {
    let e = a;
    for (let r of s.slice(1, 1 + l)) e += "(" + it(r, t, n) + ")";
    for (let r of s.slice(1 + l)) e += "(" + it(r, t, n) + ")";
    return e;
  }
  return s.length > 1
    ? s
        .map((e): any =>
          /^[+\-*/%<>&|^!]+$/.test(e) || "==" === e || "!=" === e || ">=" === e || "<=" === e || "=>" === e
            ? e
            : "=" === e
              ? "==="
              : "<>" === e
                ? "!=="
                : it(e, t, n),
        )
        .join(" ")
    : e;
}

function ir(e: any, t: any, n: any): any {
  return -1 !== r4((e = e.trim()), "|>")
    ? (function (e, t, n): any {
        let r = [],
          i = "",
          s = 0,
          a = false;
        for (let t = 0; t < e.length; t++) {
          if (!a && '"' === e[t]) {
            ((a = true), (i += e[t]));
            continue;
          }
          if (a) {
            ("\\" === e[t] && (i += e[t++]), (i += e[t]), '"' === e[t] && (a = false));
            continue;
          }
          if ("(" === e[t] || "[" === e[t]) {
            (s++, (i += e[t]));
            continue;
          }
          if (")" === e[t] || "]" === e[t]) {
            (s--, (i += e[t]));
            continue;
          }
          0 === s && "|" === e[t] && ">" === e[t + 1] ? (r.push(i.trim()), (i = ""), t++) : (i += e[t]);
        }
        if ((r.push(i.trim()), 1 === r.length)) return it(e, t, n);
        let o = it(r[0], t, n);
        for (let e of r.slice(1)) {
          let r = (function (e, t, n) {
            let r = r8(e);
            if (!r.length) return e;
            let i = r[0];
            if ("fun" === i) return ie(e, t, n);
            if (undefined !== (r5 as any)[i] || (undefined !== t.get(i) && r.length > 1)) {
              let e = i;
              for (let i = 1; i < r.length; i++) e += "(" + it(r[i], t, n) + ")";
              return e;
            }
            return it(e, t, n);
          })(e.trim(), t, n);
          o = `(${r})(${o})`;
        }
        return o;
      })(e, t, n)
    : it(e, t, n);
}

async function ii(e: any) {
  try {
    let t = (function (e) {
        let t = e.split("\n"),
          n = (function (e) {
            let t = new Map();
            for (let n of e) {
              let e = n.trim().match(/^let\s+(?:rec\s+)?(\w+)\s+((?:\(?\w[\w\s,:*]*\)?\s+)+)=/);
              if (!e) continue;
              let r = e[2].trim();
              if (!r) continue;
              let i = r8(r);
              i.length > 0 && t.set(e[1], i.length);
            }
            return t;
          })(t),
          { duTypes: r, duConstructors: i } = (function (e) {
            let t = new Map(),
              n = new Set(),
              r = null,
              i = new Map();
            for (let s of e) {
              let e = s.trim(),
                a = e.match(/^type\s+(\w+)\s*=/);
              if (a) {
                (r &&
                  t.set(r, {
                    cases: i,
                  }),
                  (r = a[1]),
                  (i = new Map()));
                let s = e.slice(a[0].length).trim();
                if (s.startsWith("|") || s.match(/^\w/)) {
                  if (s.includes("{")) {
                    ((r = null), (i = new Map()));
                    continue;
                  }
                  let e = s
                    .split("|")
                    .map((e: any) => e.trim())
                    .filter(Boolean);
                  for (let t of e) r9(t, i, n);
                  e.length > 0 &&
                    (t.set(r, {
                      cases: i,
                    }),
                    (r = null));
                }
                continue;
              }
              if (r && e.startsWith("|")) {
                r9(e.slice(1).trim(), i, n);
                continue;
              }
              r &&
                e &&
                !e.startsWith("|") &&
                !e.startsWith("//") &&
                (t.set(r, {
                  cases: i,
                }),
                (r = null),
                (i = new Map()));
            }
            return (
              r &&
                t.set(r, {
                  cases: i,
                }),
              {
                duTypes: t,
                duConstructors: n,
              }
            );
          })(t),
          s = r7(
            t.map((e: any) =>
              (function (e, t, n) {
                let r = "",
                  i = 0;
                for (; i < e.length;)
                  if ("$" === e[i] && '"' === e[i + 1]) {
                    for (i += 2, r += "`"; i < e.length && '"' !== e[i];)
                      if ("\\" === e[i]) ((r += e[i] + (e[i + 1] ?? "")), (i += 2));
                      else if ("{" === e[i]) {
                        if ("{" === e[i + 1]) ((r += "{"), (i += 2));
                        else {
                          i++;
                          let s = 1,
                            a = "";
                          for (; i < e.length && s > 0;)
                            ("{" === e[i] ? (s++, (a += e[i])) : "}" === e[i] ? --s > 0 && (a += e[i]) : (a += e[i]),
                              i++);
                          r += "${" + ir(a.trim(), t, n) + "}";
                        }
                      } else r += e[i++];
                    (i++, (r += "`"));
                  } else if ('"' === e[i]) {
                    for (r += e[i++]; i < e.length;)
                      if ("\\" === e[i] && i + 1 < e.length) ((r += e[i] + e[i + 1]), (i += 2));
                      else if ('"' === e[i]) {
                        r += e[i++];
                        break;
                      } else r += e[i++];
                  } else r += e[i++];
                return r;
              })(e, n, i),
            ),
          ),
          a = [r1],
          o = 0,
          l = -1;
        for (; o < s.length;) {
          let e = s[o],
            t = e.trim();
          if ((o++, !t)) {
            a.push("");
            continue;
          }
          if (t.startsWith("//")) {
            a.push(e);
            continue;
          }
          if (l >= 0) {
            if (r2(e) > l || t.startsWith("|")) continue;
            l = -1;
          }
          if (/^type\s+\w+/.test(t)) {
            r.get(t.match(/^type\s+(\w+)/)?.[1] ?? "") &&
              (void (function (e, t, n) {
                let r = e.trim().match(/^type\s+(\w+)\s*=/);
                if (!r) return;
                let i = r[1],
                  s = n.get(i);
                if (!s) return;
                let a = " ".repeat(r2(e));
                for (let [e, n] of s.cases)
                  -1 === n
                    ? t.push(`${a}const ${e} = {tag: "${e}", value: null};`)
                    : t.push(`${a}const ${e} = (value) => ({tag: "${e}", value});`);
              })(e, a, r),
              (l = r2(e)));
            continue;
          }
          let u = e.match(/^(\s*)(\w+)\s*<-\s*(.+)$/);
          if (u) {
            let e = ir(u[3].trim(), n, i);
            a.push(`${u[1]}${u[2]} = ${e};`);
            continue;
          }
          if (/^\s*printfn\b/.test(e) || /^\s*printf\b/.test(e)) {
            a.push(
              (function (e, t, n) {
                let r = " ".repeat(r2(e)),
                  i = e.trim(),
                  s = i.match(/^printfn\s+(`[^`]*`)$/);
                if (s) return `${r}println(${s[1]});`;
                if ((s = i.match(/^printf\s+(`[^`]*`)$/))) return `${r}print(${s[1]});`;
                if ((s = i.match(/^printfn\s+"([^"]*)"$/))) return `${r}println("${s[1]}");`;
                if ((s = i.match(/^printf\s+"([^"]*)"$/))) return `${r}print("${s[1]}");`;
                if ((s = i.match(/^printfn\s+"%\.(\d+)f"\s+(.+)$/))) {
                  let e = ir(s[2].trim(), t, n);
                  return `${r}println((${e}).toFixed(${s[1]}));`;
                }
                if ((s = i.match(/^printfn\s+"%(d|s|f|A|g|b|i|e)"\s+(.+)$/))) {
                  let e = ir(s[2].trim(), t, n);
                  return `${r}println(${e});`;
                }
                if ((s = i.match(/^printf\s+"%(d|s|f|A|g|b|i|e)"\s+(.+)$/))) {
                  let e = ir(s[2].trim(), t, n);
                  return `${r}print(${e});`;
                }
                return e;
              })(e, n, i),
            );
            continue;
          }
          if (/^\s*let\b/.test(e)) {
            a.push(
              (function (e, t, n) {
                let r = " ".repeat(r2(e)),
                  i = e.trim(),
                  s = i.match(/^let\s+mutable\s+(\w+)\s*(?::\s*[^=]+)?\s*=\s*(.+)$/);
                if (s) {
                  let e = ir(s[2].trim(), t, n);
                  return `${r}let ${s[1]} = ${e};`;
                }
                let a = i.match(/^let\s+\(([^)]+)\)\s*=\s*(.+)$/);
                if (a) {
                  let e = a[1].split(",").map((e: any) => e.trim()),
                    i = ir(a[2].trim(), t, n);
                  return `${r}const [${e.join(", ")}] = ${i};`;
                }
                let o = i.match(/^let\s+(rec\s+)?(\w+)\s*(.*?)\s*=\s*(.+)$/);
                if (!o) return e;
                let l = !!o[1],
                  u = o[2],
                  c = o[3].trim(),
                  f = o[4].trim();
                if (!c) {
                  let e = ir(f, t, n);
                  return `${r}const ${u} = ${e};`;
                }
                let d = r8(c),
                  h = [];
                for (let e of d) {
                  let t = e.match(/^\((\w+)\s*:\s*[^)]+\)$/);
                  if (t) {
                    h.push(t[1]);
                    continue;
                  }
                  let n = e.match(/^\(([^)]+)\)$/);
                  if (n && n[1].includes(",")) {
                    let e = n[1].split(",").map((e: any) => e.trim());
                    h.push("[" + e.join(", ") + "]");
                    continue;
                  }
                  h.push(e);
                }
                let p = ir(f, t, n);
                if (l) {
                  if (1 === h.length) return `${r}function ${u}(${h[0]}) { return ${p}; }`;
                  let [e, ...t] = h,
                    n = `return ${p};`;
                  for (let e of [...t].reverse()) n = `return (${e}) => { ${n} };`;
                  return `${r}function ${u}(${e}) { ${n} }`;
                }
                {
                  if (1 === h.length) return `${r}const ${u} = (${h[0]}) => ${p};`;
                  let [e, ...t] = [...h].reverse(),
                    n = `(${e}) => ${p}`;
                  for (let e of t) n = `(${e}) => ${n}`;
                  return `${r}const ${u} = ${n};`;
                }
              })(e, n, i),
            );
            continue;
          }
          let c = ir(t, n, i);
          a.push(" ".repeat(r2(e)) + c + ";");
        }
        return (a.push('\nconsole.log(__output.join(""))'), a.join("\n"));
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

async function is(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = r7(e.split("\n")),
          n = [],
          r = false;
        for (let e of t) {
          let t = e.trim();
          if (!t || t.startsWith("//")) {
            r = false;
            continue;
          }
          if (/^type\s+\w+/.test(t)) {
            (n.push(e), (r = true));
            continue;
          }
          if (r)
            if (t.startsWith("|")) {
              n.push(e);
              continue;
            } else r = false;
          if (/^let\s+(?:rec\s+)?\w+/.test(t)) {
            if (/^let\s+mutable/.test(t) || /^let\s+\(/.test(t)) continue;
            let r = t.match(/^let\s+(?:rec\s+)?(\w+)\s+(.*?)=(.*)$/);
            if (!r) continue;
            let i = r[2].trim();
            i.length > 0 && !/^\s*$/.test(i) && n.push(e);
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await ii(t),
      s = i.stdout || (i.error ? i.error + "\n" : "");
    n.push({
      name: r.name,
      passed: s === r.expected,
      actual: s,
      expected: r.expected,
    });
  }
  return n;
}

export const fsharpRunner: Runner = {
  init: r0,
  isReady: function () {
    return rQ;
  },
  run: ii,
  runTests: is,
};
