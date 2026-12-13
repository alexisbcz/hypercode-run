/**
 * ocaml runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let iN = false;

async function iR() {
  iN = true;
}

let iI = `
const __output = [];
function print_endline(s) { __output.push(String(s) + '\\n'); }
function print_string(s) { __output.push(String(s)); }
function print_int(n) { __output.push(String(n)); }
function print_float(f) { __output.push(String(f)); }
function print_newline() { __output.push('\\n'); }
function print_char(c) { __output.push(c); }
function string_of_int(n) { return String(n); }
function string_of_float(f) {
  let s = String(f);
  if (!s.includes('.')) s += '.';
  return s;
}
function string_of_bool(b) { return b ? 'true' : 'false'; }
function int_of_string(s) { return parseInt(s); }
function float_of_string(s) { return parseFloat(s); }
function int_of_float(f) { return Math.trunc(f); }
function float_of_int(n) { return n; }
function abs(x) { return Math.abs(x); }
function abs_float(x) { return Math.abs(x); }
function min(a, b) { return Math.min(a, b); }
function max(a, b) { return Math.max(a, b); }
function succ(n) { return n + 1; }
function pred(n) { return n - 1; }
function fst(t) { return t[0]; }
function snd(t) { return t[1]; }
function not(b) { return !b; }
function ignore(_v) { return undefined; }

const List = {
  length: (lst) => lst.length,
  hd: (lst) => lst[0],
  tl: (lst) => lst.slice(1),
  rev: (lst) => [...lst].reverse(),
  nth: (lst, n) => lst[n],
  map: (f, lst) => lst.map(f),
  mapi: (f, lst) => lst.map((x, i) => f(i, x)),
  filter: (f, lst) => lst.filter(f),
  fold_left: (f, init, lst) => lst.reduce((acc, x) => f(acc, x), init),
  fold_right: (f, lst, init) => lst.reduceRight((acc, x) => f(x, acc), init),
  iter: (f, lst) => { lst.forEach(f); },
  for_all: (f, lst) => lst.every(f),
  exists: (f, lst) => lst.some(f),
  mem: (x, lst) => lst.includes(x),
  find: (f, lst) => lst.find(f),
  sort: (cmp, lst) => [...lst].sort(cmp),
  append: (a, b) => [...a, ...b],
  concat: (lsts) => lsts.flat(),
  flatten: (lsts) => lsts.flat(),
  init: (n, f) => Array.from({length: n}, (_, i) => f(i)),
  assoc: (k, lst) => { const p = lst.find(t => t[0] === k); return p ? p[1] : undefined; },
};

const String_ = {
  length: (s) => s.length,
  sub: (s, start, len) => s.substring(start, start + len),
  uppercase_ascii: (s) => s.toUpperCase(),
  lowercase_ascii: (s) => s.toLowerCase(),
  concat: (sep, lst) => lst.join(sep),
  contains: (s, c) => s.includes(c),
  trim: (s) => s.trim(),
  make: (n, c) => c.repeat(n),
  get: (s, i) => s[i],
  split_on_char: (c, s) => s.split(c),
};

const Printf = {
  printf: (fmt, ...args) => {
    let i = 0;
    const result = fmt.replace(/%[sdifb.0-9]*/g, (m) => {
      const v = args[i++];
      if (m === '%d' || m === '%i') return String(Math.trunc(v));
      if (m === '%s') return String(v);
      if (m === '%b') return String(v);
      if (m.includes('f')) {
        const places = parseInt((m.match(/\\.([0-9]+)f/) || [0,6])[1]);
        return v.toFixed(places);
      }
      return String(v);
    });
    __output.push(result);
  },
};

function compare(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

const None = null;
function Some(v) { return v; }

const __ref = (v) => ({ contents: v });
const __deref = (r) => r.contents;
const __assign = (r, v) => { r.contents = v; };
`;

function iM(e: any, t: any, n: any) {
  let r = n,
    i = t + 1;
  if (!iA(n))
    for (; i < e.length;) {
      let t = e[i].trim();
      if ("" === t) {
        i++;
        continue;
      }
      if (((r += " " + t), i++, iA(r))) break;
    }
  let s = e[t].length - e[t].trimStart().length;
  for (; i < e.length;) {
    let t = e[i];
    if ("" === t.trim()) {
      i++;
      continue;
    }
    if (t.length - t.trimStart().length <= s) break;
    ((r += " " + t.trim()), i++);
  }
  let a = i,
    o = iT(r);
  if (-1 === o)
    return {
      params: [],
      body: r.trim(),
      hasIn: false,
    };
  let l = r.slice(0, o).trim(),
    u = r.slice(o + 1).trim(),
    c = (function (e) {
      let t = [],
        n = (function (e) {
          let t = [],
            n = 0;
          for (; n < e.length;) {
            for (; n < e.length && /\s/.test(e[n]);) n++;
            if (n >= e.length) break;
            if ("(" === e[n] || ")" === e[n] || "[" === e[n] || "]" === e[n]) t.push(e[n++]);
            else if ('"' === e[n]) {
              let r = '"';
              for (n++; n < e.length && '"' !== e[n];) ("\\" === e[n] && (r += e[n++]), (r += e[n++]));
              ((r += '"'), n++, t.push(r));
            } else if (":" === e[n] && ":" === e[n + 1]) (t.push("::"), (n += 2));
            else if ("-" === e[n] && ">" === e[n + 1]) (t.push("->"), (n += 2));
            else if (/[=:;,|@<>!+\-*/^.]/.test(e[n])) {
              let r = "";
              for (; n < e.length && /[=:;,|@<>!+\-*/^.]/.test(e[n]);) r += e[n++];
              t.push(r);
            } else {
              let r = "";
              for (; n < e.length && !/[\s()\[\]"=:;,|@<>!+\-*/^.]/.test(e[n]);) r += e[n++];
              r && t.push(r);
            }
          }
          return t;
        })(e),
        r = 0;
      for (; r < n.length;) {
        let e = n[r];
        if ("(" === e) {
          let e = [];
          r++;
          let i = 1;
          for (; r < n.length && i > 0;) {
            if ("(" === n[r]) i++;
            else if (")" === n[r] && 0 == --i) break;
            (e.push(n[r]), r++);
          }
          (r++, e.indexOf(":") > 0 ? t.push(e[0]) : 1 === e.length && t.push(e[0]));
        } else if (":" === e || "->" === e) for (r++; r < n.length && "(" !== n[r] && !/^[a-z_]\w*$/i.test(n[r]);) r++;
        else (/^[a-z_]\w*$/.test(e) && t.push(e), r++);
      }
      return t;
    })(l),
    f = iD(u);
  return -1 !== f
    ? {
        params: c,
        body: u.slice(0, f).trim(),
        hasIn: true,
        inExpr: u.slice(f + 2).trim(),
      }
    : ((e.__lastParsedEnd = a),
      {
        params: c,
        body: u,
        hasIn: false,
      });
}

function iA(e: any) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    if ("(" === e[n]) t++;
    else if (")" === e[n]) t--;
    else if ('"' === e[n]) for (n++; n < e.length && '"' !== e[n];) ("\\" === e[n] && n++, n++);
    else if (
      0 === t &&
      "=" === e[n] &&
      "<" !== e[n - 1] &&
      ">" !== e[n - 1] &&
      "!" !== e[n - 1] &&
      "=" !== e[n + 1] &&
      "-" !== e[n - 1] &&
      ">" !== e[n + 1]
    )
      return true;
  return false;
}

function iT(e: any) {
  let t = 0,
    n = false;
  for (let r = 0; r < e.length; r++) {
    if (n) {
      if ("\\" === e[r]) {
        r++;
        continue;
      }
      '"' === e[r] && (n = false);
      continue;
    }
    if ('"' === e[r]) {
      n = true;
      continue;
    }
    if ("(" === e[r]) t++;
    else if (")" === e[r]) t--;
    else if (0 === t && "=" === e[r]) {
      let t = r > 0 ? e[r - 1] : " ",
        n = r + 1 < e.length ? e[r + 1] : " ";
      if ("<" !== t && ">" !== t && "!" !== t && "=" !== t && "=" !== n && ">" !== n) return r;
    }
  }
  return -1;
}

function iD(e: any) {
  let t = 0,
    n = false;
  for (let r = 0; r < e.length; r++) {
    if (n) {
      if ("\\" === e[r]) {
        r++;
        continue;
      }
      '"' === e[r] && (n = false);
      continue;
    }
    if ('"' === e[r]) {
      n = true;
      continue;
    }
    if ("(" === e[r]) t++;
    else if (")" === e[r]) t--;
    else if (0 === t && "in" === e.slice(r, r + 2)) {
      let t = 0 === r ? " " : e[r - 1],
        n = r + 2 >= e.length ? " " : e[r + 2];
      if (/\s/.test(t) && /\s/.test(n)) return r;
    }
  }
  return -1;
}

function iX(e: any, t: any, n: any) {
  let r = e.__lastParsedEnd;
  if (undefined !== r) return (delete e.__lastParsedEnd, r);
  let i = e[t].length - e[t].trimStart().length,
    s = t + 1;
  for (; s < e.length;) {
    let t = e[s];
    if ("" === t.trim()) {
      s++;
      continue;
    }
    if (t.length - t.trimStart().length <= i) break;
    s++;
  }
  return s;
}

function ij(e: any): any {
  if (!(e = e.trim())) return "undefined";
  if (
    ((e = (function (e) {
      let t = e;
      for (;;) {
        let e = iO(t, "begin");
        if (-1 === e) break;
        let n = iO(t.slice(e + 5), "end");
        if (-1 === n) break;
        let r = t.slice(e + 5, e + 5 + n).trim();
        t = t.slice(0, e) + "(" + r + ")" + t.slice(e + 5 + n + 3);
      }
      return t;
    })(e)),
    /^ref\s+/.test(e))
  )
    return `__ref(${ij(e.slice(4))})`;
  if (/^!\w+$/.test(e)) return `__deref(${e.slice(1)})`;
  let t = (function (e) {
    if (!/^if\s/.test(e)) return null;
    let t = iO(e, "then");
    if (-1 === t) return null;
    let n = e.slice(3, t).trim(),
      r = e.slice(t + 4).trim(),
      i = iO(r, "else");
    return -1 === i
      ? null
      : {
          cond: n,
          then_: r.slice(0, i).trim(),
          else_: r.slice(i + 4).trim(),
        };
  })(e);
  if (t) {
    let e: any = ij(t.cond),
      n: any = ij(t.then_),
      r: any = ij(t.else_);
    return `(${e} ? ${n} : ${r})`;
  }
  let n = (function (e) {
    if (!/^if\s/.test(e)) return null;
    let t = iO(e, "then");
    return -1 === t
      ? null
      : {
          cond: e.slice(3, t).trim(),
          then_: e.slice(t + 4).trim(),
        };
  })(e);
  if (n) {
    let e: any = ij(n.cond),
      t: any = ij(n.then_);
    return `(${e} ? ${t} : undefined)`;
  }
  let r = (function (e) {
    var t, n;
    if (0 != ((n = "match"), (t = e).startsWith(n) && (t.length === n.length || /\s/.test(t[n.length])) ? 0 : -1))
      return null;
    let r = iO(e, "with");
    if (-1 === r) return null;
    let i = e.slice(5, r).trim(),
      s = iB(e.slice(r + 4).trim());
    return 0 === s.length
      ? null
      : {
          scrutinee: i,
          cases: s,
        };
  })(e);
  if (r) {
    let e;
    return ((e = ij((a = r).scrutinee)), `((__m) => { ${iP("__m", a.cases)} })(${e})`);
  }
  let i = e.match(/^fun\s+([\w\s]+)\s*->\s*([\s\S]+)$/);
  if (i) {
    let e = i[1].trim().split(/\s+/),
      t: any = ij(i[2]);
    return `((${e.join(", ")}) => ${t})`;
  }
  if (/^function\s*\|/.test(e)) {
    let t = iB(e.replace(/^function\s*/, ""));
    if (t.length > 0) return `((__match_arg) => ${iP("__match_arg", t)})`;
  }
  let s = (function (e) {
    if (!/^let\s/.test(e)) return null;
    let t = /^let\s+rec\s+/.test(e),
      n = t ? e.slice(8) : e.slice(4),
      r = iT(n);
    if (-1 === r) return null;
    let i = n.slice(0, r).trim(),
      s = n.slice(r + 1).trim(),
      a = iD(s);
    if (-1 === a) return null;
    let o = s.slice(0, a).trim(),
      l = s.slice(a + 2).trim(),
      u = i.split(/\s+/);
    return {
      name: u[0],
      isRec: t,
      params: u.slice(1).filter((e: any) => ":" !== e && !/^[A-Z]/.test(e)),
      value: o,
      inExpr: l,
    };
  })(e);
  if (s) {
    var a,
      o,
      l = s;
    if (0 === l.params.length) return `(function() { let ${l.name} = ${ij(l.value)}; return ${ij(l.inExpr)}; })()`;
    let e = (l.isRec, "function");
    return `(function() { ${e} ${l.name}(${l.params.join(", ")}) { return ${ij(l.value)}; } return ${ij(l.inExpr)}; })()`;
  }
  if (
    (function (e) {
      let t = 0,
        n = false;
      for (let r = 0; r < e.length; r++) {
        if (n) {
          if ("\\" === e[r]) {
            r++;
            continue;
          }
          '"' === e[r] && (n = false);
          continue;
        }
        if ('"' === e[r]) {
          n = true;
          continue;
        }
        if (("(" === e[r] || "[" === e[r] ? t++ : (")" === e[r] || "]" === e[r]) && t--, 0 === t && ";" === e[r]))
          return true;
      }
      return false;
    })(e)
  ) {
    let t = iU(e, ";")
      .map((e) => e.trim())
      .filter(Boolean);
    if (t.length > 1) {
      let e: any = t.slice(0, -1).map((e): any => ij(e) + ";"),
        n: any = ij(t[t.length - 1]);
      return `(function() { ${e.join(" ")} return ${n}; })()`;
    }
  }
  let u = e.match(/^(\w+)\s*:=\s*([\s\S]+)$/);
  if (u) return `__assign(${u[1]}, ${ij(u[2])})`;
  if (iz(e, "||")) return iU(e, "||").map(ij).join(" || ");
  if (iz(e, "&&")) return iU(e, "&&").map(ij).join(" && ");
  for (let t of ["<>", ">=", "<=", "=", "<", ">"])
    if (iz(e, t)) {
      let n = iU(e, t);
      if (2 === n.length) {
        let e = "=" === t ? "===" : "<>" === t ? "!==" : t;
        return `(${ij(n[0])} ${e} ${ij(n[1])})`;
      }
    }
  if (iz(e, "^")) return iU(e, "^").map(ij).join(" + ");
  if (iz(e, "@")) {
    let t = iU(e, "@");
    if (2 === t.length) return `[...${ij(t[0])}, ...${ij(t[1])}]`;
  }
  if (iz(e, "::")) {
    let t = iU(e, "::");
    if (2 === t.length) return `[${ij(t[0])}, ...${ij(t[1])}]`;
  }
  {
    let t: any = (function (e): any {
      let t = 0,
        n = false,
        r = -1,
        i = -1,
        s = "";
      for (let a = e.length - 1; a >= 0; a--) {
        let o = e[a];
        if ('"' === o && !n) {
          n = true;
          continue;
        }
        if ('"' === o && n) {
          n = false;
          continue;
        }
        if (
          !n &&
          (")" === o || "]" === o ? t++ : ("(" === o || "[" === o) && t--, 0 === t && ("+" === o || "-" === o) && a > 0)
        ) {
          e[a - 1];
          let t = e.slice(0, a).trimEnd();
          if (t.length > 0 && !/[=(<>+\-*/,;|]$/.test(t)) {
            if ("." === (a + 1 < e.length ? e[a + 1] : "")) continue;
            if ("+" === o && -1 === r) {
              ((r = a), (s = "+"));
              break;
            }
            if ("-" === o && -1 === i) {
              ((i = a), (s = "-"));
              break;
            }
          }
        }
      }
      let a = "+" === s ? r : i;
      if (-1 === a) return null;
      let o = e.slice(0, a).trim(),
        l = e.slice(a + 1).trim();
      return o && l ? `(${ij(o)} ${s} ${ij(l)})` : null;
    })(e);
    if (t) return t;
  }
  if (iz(e, "*") || iz(e, "*.")) {
    let t = iz(e, "*.") ? "*." : "*",
      n = iU(e, t);
    if (n.length >= 2) return `(${n.map(ij).join(" * ")})`;
  }
  if (iz(e, "/") || iz(e, "/.")) {
    let t = iz(e, "/.") ? "/." : "/",
      n = iU(e, t);
    if (n.length >= 2) return `(${n.map(ij).join(" / ")})`;
  }
  if (iz(e, "mod")) {
    let t,
      n = -1 === (t = iO((o = e), "mod")) ? [o] : [o.slice(0, t).trim(), o.slice(t + 3).trim()];
    if (2 === n.length) return `(${ij(n[0])} % ${ij(n[1])})`;
  }
  if (iz(e, "|>")) {
    let t = iU(e, "|>");
    if (t.length >= 2) {
      let e: any = ij(t[0]);
      for (let n = 1; n < t.length; n++) {
        let r = ij(t[n]);
        e = `${r}(${e})`;
      }
      return e;
    }
  }
  if (/^-\s*\d/.test(e) && !e.includes(" ")) return e;
  if (e.startsWith("[") && e.endsWith("]")) {
    let t = e.slice(1, -1).trim();
    if ("" === t) return "[]";
    let n = t
      .split(";")
      .map((e: any) => e.trim())
      .filter(Boolean);
    return `[${n.map(ij).join(", ")}]`;
  }
  if (e.startsWith("(") && e.endsWith(")")) {
    let t = e.slice(1, -1).trim(),
      n = (function (e) {
        let t = [],
          n = 0,
          r = "",
          i = false;
        for (let s = 0; s < e.length; s++) {
          if (i) {
            if ("\\" === e[s]) {
              ((r += e[s] + e[s + 1]), s++);
              continue;
            }
            ('"' === e[s] && (i = false), (r += e[s]));
            continue;
          }
          if ('"' === e[s]) {
            ((i = true), (r += e[s]));
            continue;
          }
          if ("(" === e[s] || "[" === e[s]) {
            (n++, (r += e[s]));
            continue;
          }
          if (")" === e[s] || "]" === e[s]) {
            (n--, (r += e[s]));
            continue;
          }
          if ("," === e[s] && 0 === n) {
            (t.push(r.trim()), (r = ""));
            continue;
          }
          r += e[s];
        }
        return (r.trim() && t.push(r.trim()), t);
      })(t);
    return n.length >= 2 ? `[${n.map(ij).join(", ")}]` : `(${ij(t)})`;
  }
  if (e.startsWith('"') || (e.startsWith("'") && e.endsWith("'")) || /^-?\d+(\.\d+)?$/.test(e)) return e;
  if ("true" === e) return "true";
  if ("false" === e) return "false";
  if ("()" === e) return "undefined";
  if (e.startsWith("Printf.printf ") || e.startsWith("Printf.printf(")) {
    let t = iW(e.slice(14));
    return `Printf.printf(${t.map(ij).join(", ")})`;
  }
  if (e.startsWith("String.")) {
    let t = e.slice(7),
      n = t.search(/\s/);
    if (-1 === n) return `String_.${t}`;
    let r = t.slice(0, n),
      i = iW(t.slice(n + 1));
    return `String_.${r}(${i.map(ij).join(", ")})`;
  }
  if (e.startsWith("List.")) {
    let t = e.slice(5),
      n = t.search(/\s/);
    if (-1 === n) return `List.${t}`;
    let r = t.slice(0, n),
      i = iW(t.slice(n + 1));
    return `List.${r}(${i.map(ij).join(", ")})`;
  }
  if (e.startsWith("Array.")) return ij(e.replace(/^Array\.\w+\s*/, ""));
  let c: any = (function (e): any {
    let t = iW(e);
    if (t.length < 2) return null;
    let n = t[0],
      r = t.slice(1);
    if (/^[a-z_]\w*$/.test(n) || "Some" === n) {
      if ("Some" === n) return ij(r[0]);
      let e: any = r.map(ij);
      return `${n}(${e.join(", ")})`;
    }
    return null;
  })(e);
  return c || e;
}

function iO(e: any, t: any) {
  let n = 0,
    r = false;
  for (let i = 0; i <= e.length - t.length; i++) {
    if (r) {
      if ("\\" === e[i]) {
        i++;
        continue;
      }
      '"' === e[i] && (r = false);
      continue;
    }
    if ('"' === e[i]) {
      r = true;
      continue;
    }
    if (
      ("(" === e[i] ? n++ : ")" === e[i] ? n-- : "[" === e[i] ? n++ : "]" === e[i] && n--,
      0 === n && e.slice(i, i + t.length) === t)
    ) {
      let n = 0 === i ? " " : e[i - 1],
        r = i + t.length >= e.length ? " " : e[i + t.length];
      if (/[\s(]/.test(n) && /[\s)]/.test(r)) return i;
    }
  }
  return -1;
}

function iB(e: any) {
  let t = [];
  for (let n of (function (e) {
    let t = [],
      n = 0,
      r = "",
      i = false;
    for (let s = 0; s < e.length; s++) {
      if (i) {
        if ("\\" === e[s]) {
          ((r += e[s] + e[s + 1]), s++);
          continue;
        }
        ('"' === e[s] && (i = false), (r += e[s]));
        continue;
      }
      if ('"' === e[s]) {
        ((i = true), (r += e[s]));
        continue;
      }
      if (
        ("(" === e[s] ? n++ : ")" === e[s] ? n-- : "[" === e[s] ? n++ : "]" === e[s] && n--, 0 === n && "|" === e[s])
      ) {
        (t.push(r), (r = ""));
        continue;
      }
      r += e[s];
    }
    return (r.trim() && t.push(r), t);
  })(e)) {
    let e,
      r = n.trim();
    if (!r) continue;
    let i = (function (e) {
      let t = 0,
        n = false;
      for (let r = 0; r < e.length - 1; r++) {
        if (n) {
          if ("\\" === e[r]) {
            r++;
            continue;
          }
          '"' === e[r] && (n = false);
          continue;
        }
        if ('"' === e[r]) {
          n = true;
          continue;
        }
        if (
          ("(" === e[r] ? t++ : ")" === e[r] ? t-- : "[" === e[r] ? t++ : "]" === e[r] && t--,
          0 === t && "-" === e[r] && ">" === e[r + 1])
        )
          return r;
      }
      return -1;
    })(r);
    if (-1 === i) continue;
    let s = r.slice(0, i).trim(),
      a = r.slice(i + 2).trim(),
      o = iO(s, "when");
    (-1 !== o && ((e = s.slice(o + 4).trim()), (s = s.slice(0, o).trim())),
      t.push({
        pattern: s,
        guard: e,
        body: a,
      }));
  }
  return t;
}

function iP(e: any, t: any): any {
  let n = [];
  for (let r of t) {
    let t = r.pattern.trim(),
      i: any = ij(r.body);
    if ("_" === t) {
      n.push(`return ${i};`);
      continue;
    }
    if (/^[a-z_]\w*$/.test(t) && !["true", "false"].includes(t)) {
      r.guard
        ? n.push(`{ let ${t} = ${e}; if (${ij(r.guard.replace(RegExp(`\\b${t}\\b`, "g"), e))}) return ${i}; }`)
        : n.push(`{ let ${t} = ${e}; return ${i}; }`);
      continue;
    }
    let s = t.match(/^(\w+)\s*::\s*\[\]$/);
    if (s) {
      let t = s[1];
      "_" === t
        ? n.push(`if (${e}.length === 1) return ${i};`)
        : n.push(`if (${e}.length === 1) { let ${t} = ${e}[0]; return ${i}; }`);
      continue;
    }
    let a = t.match(/^(\w+)\s*::\s*(\w+)$/);
    if (a) {
      let [, t, s] = a,
        o: any = r.guard ? ` && (${ij(r.guard)})` : "";
      n.push(`if (${e}.length > 0${o}) { let ${t} = ${e}[0]; let ${s} = ${e}.slice(1); return ${i}; }`);
      continue;
    }
    if ("[]" === t) {
      n.push(`if (${e}.length === 0) return ${i};`);
      continue;
    }
    let o = t.match(/^\(([^)]+)\)$/);
    if (o) {
      let t = o[1]
          .split(",")
          .map((e: any) => e.trim())
          .map((t: any, n: any) => `let ${t} = ${e}[${n}];`)
          .join(" "),
        s: any = r.guard ? `if (${ij(r.guard)})` : "";
      n.push(`{ ${t} ${s} return ${i}; }`);
      continue;
    }
    if ("None" === t) {
      n.push(`if (${e} === null || ${e} === undefined) return ${i};`);
      continue;
    }
    let l = t.match(/^Some\s+(\w+)$/);
    if (l) {
      let t = l[1];
      n.push(`if (${e} !== null && ${e} !== undefined) { let ${t} = ${e}; return ${i}; }`);
      continue;
    }
    if (/^-?\d+$/.test(t) || /^".*"$/.test(t)) {
      let s: any = r.guard ? ` && (${ij(r.guard)})` : "";
      n.push(`if (${e} === ${t}${s}) return ${i};`);
      continue;
    }
    if ("true" === t) {
      n.push(`if (${e} === true) return ${i};`);
      continue;
    }
    if ("false" === t) {
      n.push(`if (${e} === false) return ${i};`);
      continue;
    }
    let u: any = r.guard ? ` && (${ij(r.guard)})` : "";
    n.push(`if (${e} === ${ij(t)}${u}) return ${i};`);
  }
  return n.join(" ");
}

function iz(e: any, t: any) {
  let n = 0,
    r = false;
  for (let i = 0; i < e.length; i++) {
    if (r) {
      if ("\\" === e[i]) {
        i++;
        continue;
      }
      '"' === e[i] && (r = false);
      continue;
    }
    if ('"' === e[i]) {
      r = true;
      continue;
    }
    if (
      ("(" === e[i] || "[" === e[i] ? n++ : (")" === e[i] || "]" === e[i]) && n--,
      0 === n && e.slice(i, i + t.length) === t)
    )
      if (/\w/.test(t[0])) {
        let n = i > 0 ? e[i - 1] : " ",
          r = i + t.length < e.length ? e[i + t.length] : " ";
        if (!/\w/.test(n) && !/\w/.test(r)) return true;
      } else {
        if (
          (">" === t && i + 1 < e.length && "=" === e[i + 1]) ||
          ("<" === t && i + 1 < e.length && (">" === e[i + 1] || "=" === e[i + 1])) ||
          ("=" === t && i > 0 && ("<" === e[i - 1] || ">" === e[i - 1] || "!" === e[i - 1])) ||
          ("=" === t && i + 1 < e.length && "=" === e[i + 1]) ||
          ("|" === t && ">" === e[i + 1]) ||
          ("|" === t && "|" === e[i + 1]) ||
          ("*" === t && "." === e[i + 1]) ||
          ("/" === t && "." === e[i + 1])
        )
          continue;
        return true;
      }
  }
  return false;
}

function iU(e: any, t: any) {
  let n = [],
    r = 0,
    i = false,
    s = "";
  for (let a = 0; a < e.length; a++) {
    if (i) {
      if ("\\" === e[a]) {
        ((s += e[a] + e[a + 1]), a++);
        continue;
      }
      ('"' === e[a] && (i = false), (s += e[a]));
      continue;
    }
    if ('"' === e[a]) {
      ((i = true), (s += e[a]));
      continue;
    }
    if ("(" === e[a] || "[" === e[a]) {
      (r++, (s += e[a]));
      continue;
    }
    if (")" === e[a] || "]" === e[a]) {
      (r--, (s += e[a]));
      continue;
    }
    if (0 === r && e.slice(a, a + t.length) === t)
      if (/\w/.test(t[0])) {
        let r = a > 0 ? e[a - 1] : " ",
          i = a + t.length < e.length ? e[a + t.length] : " ";
        if (!/\w/.test(r) && !/\w/.test(i)) {
          (n.push(s), (s = ""), (a += t.length - 1));
          continue;
        }
      } else {
        if (
          (">" === t && a + 1 < e.length && "=" === e[a + 1]) ||
          ("<" === t && a + 1 < e.length && (">" === e[a + 1] || "=" === e[a + 1])) ||
          ("=" === t && a > 0 && ("<" === e[a - 1] || ">" === e[a - 1] || "!" === e[a - 1])) ||
          ("=" === t && a + 1 < e.length && "=" === e[a + 1]) ||
          ("*" === t && "." === e[a + 1]) ||
          ("/" === t && "." === e[a + 1])
        ) {
          s += e[a];
          continue;
        }
        (n.push(s), (s = ""), (a += t.length - 1));
        continue;
      }
    s += e[a];
  }
  return (s && n.push(s), n);
}

function iW(e: any) {
  let t = [],
    n = 0,
    r = e.trim();
  for (; n < r.length;) {
    for (; n < r.length && /\s/.test(r[n]);) n++;
    if (n >= r.length) break;
    let e = r[n];
    if ("(" === e) {
      let e = n,
        i = 1;
      for (n++; n < r.length && i > 0;) ("(" === r[n] ? i++ : ")" === r[n] && i--, n++);
      t.push(r.slice(e, n));
    } else if ("[" === e) {
      let e = n,
        i = 1;
      for (n++; n < r.length && i > 0;) ("[" === r[n] ? i++ : "]" === r[n] && i--, n++);
      t.push(r.slice(e, n));
    } else if ('"' === e) {
      let e = n;
      for (n++; n < r.length && '"' !== r[n];) ("\\" === r[n] && n++, n++);
      (n++, t.push(r.slice(e, n)));
    } else {
      let e = n;
      for (; n < r.length && !/[\s()\[\]"]/.test(r[n]);) n++;
      t.push(r.slice(e, n));
    }
  }
  return t;
}

function iF(e: any) {
  return /^(print_|Printf\.)/.test(e) || /^let\s+\(\)\s*=/.test(e) || /^ignore\s/.test(e);
}

async function iH(e: any) {
  try {
    let t = (function (e) {
      let t = (e = (e = (function (e) {
          let t = "",
            n = 0;
          for (; n < e.length;)
            if ("(" === e[n] && "*" === e[n + 1]) {
              let t = 1;
              for (n += 2; n < e.length && t > 0;)
                "(" === e[n] && "*" === e[n + 1]
                  ? (t++, (n += 2))
                  : "*" === e[n] && ")" === e[n + 1]
                    ? (t--, (n += 2))
                    : n++;
            } else if ('"' === e[n]) {
              for (t += e[n++]; n < e.length && '"' !== e[n];) ("\\" === e[n] && (t += e[n++]), (t += e[n++]));
              n < e.length && (t += e[n++]);
            } else t += e[n++];
          return t;
        })(e)).replace(/;;\s*/g, "\n")).split("\n"),
        n = [iI],
        r = 0;
      for (; r < t.length;) {
        let e = (function (e, t) {
          let n = e[t].trim();
          if ("" === n)
            return {
              output: "",
              nextIndex: t + 1,
            };
          if (/^type\s+/.test(n)) {
            let n = t + 1;
            for (; n < e.length;) {
              let t = e[n].trim();
              if (
                "" === t ||
                (!t.startsWith("|") &&
                  !t.startsWith("and ") &&
                  !t.startsWith("{") &&
                  !t.startsWith("}") &&
                  !t.includes(";"))
              )
                break;
              n++;
            }
            return {
              output: null,
              nextIndex: n,
            };
          }
          if (/^open\s+/.test(n) || /^module\s+/.test(n))
            return {
              output: null,
              nextIndex: t + 1,
            };
          let r = n.match(/^let\s+rec\s+(\w+)\s*(.*)/);
          if (r)
            return (function (e, t, n, r) {
              var i;
              let { params: s, body: a } = iM(e, t, r);
              if (0 === s.length) {
                let r = ij(a);
                return {
                  output: `let ${n} = ${r};`,
                  nextIndex: iX(e, t, a),
                };
              }
              let o = ((i = a), ij(i)),
                l = iX(e, t, a);
              return {
                output: `function ${n}(${s.join(", ")}) { return ${o}; }`,
                nextIndex: l,
              };
            })(e, t, r[1], r[2]);
          let i = n.match(/^let\s+(\w+)\s*(.*)/);
          return i
            ? (function (e, t, n, r) {
                var i, s;
                let { params: a, body: o, hasIn: l, inExpr: u } = iM(e, t, r),
                  c = iX(e, t, o + (u ? " in " + u : ""));
                if (l)
                  if (0 === a.length) {
                    let e = ij(o),
                      t = ij(u);
                    return {
                      output: `(function() { let ${n} = ${e}; return ${t}; })()`,
                      nextIndex: c,
                    };
                  } else {
                    let e = ((i = o), ij(i)),
                      t = ij(u);
                    return {
                      output: `(function() { function ${n}(${a.join(", ")}) { return ${e}; } return ${t}; })()`,
                      nextIndex: c,
                    };
                  }
                if (0 === a.length) {
                  let e = ij(o);
                  return {
                    output: `var ${n} = ${e};`,
                    nextIndex: c,
                  };
                }
                let f = ((s = o), ij(s));
                return {
                  output: `function ${n}(${a.join(", ")}) { return ${f}; }`,
                  nextIndex: c,
                };
              })(e, t, i[1], i[2])
            : {
                output: ij(n) + ";",
                nextIndex: t + 1,
              };
        })(t, r);
        (null !== e.output && n.push(e.output), (r = e.nextIndex));
      }
      // FIX(ocaml): the original never returned the collected output, so every program printed nothing.
      return (n.push('\nreturn __output.join("")'), n.join("\n"));
    })(e);
    return {
      stdout: Function(t)() ?? "",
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

async function iV(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = false,
          i = 0;
        for (let e = 0; e < t.length; e++) {
          let s = t[e],
            a = s.trim();
          if (r) {
            let e = s.length - s.trimStart().length;
            "" === a || e > i
              ? n.push(s)
              : ((r = false),
                /^let\s+(rec\s+)?\w+/.test(a) &&
                  !iF(a) &&
                  ((r = true), (i = s.length - s.trimStart().length), n.push(s)));
          } else
            /^let\s+(rec\s+)?\w+/.test(a) && !iF(a) && ((r = true), (i = s.length - s.trimStart().length), n.push(s));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await iH(t),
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

export const ocamlRunner: Runner = {
  init: iR,
  isReady: function () {
    return iN;
  },
  run: iH,
  runTests: iV,
};
