/**
 * lua runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let ia = false;

async function io() {
  ia = true;
}

let il = `
const __output = [];

function __luaType(v) {
  if (v === null || v === undefined) return 'nil';
  if (typeof v === 'number') return 'number';
  if (typeof v === 'string') return 'string';
  if (typeof v === 'boolean') return 'boolean';
  if (typeof v === 'function') return 'function';
  if (Array.isArray(v)) return 'table';
  if (typeof v === 'object') return 'table';
  return 'userdata';
}

function __luaPrint(...args) {
  const parts = args.map(v => {
    if (v === null || v === undefined) return 'nil';
    if (v === true) return 'true';
    if (v === false) return 'false';
    return String(v);
  });
  __output.push(parts.join('\\t') + '\\n');
}

function tostring(v) {
  if (v === null || v === undefined) return 'nil';
  if (v === true) return 'true';
  if (v === false) return 'false';
  return String(v);
}

function tonumber(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

function type(v) {
  return __luaType(v);
}

const string = {
  len: function(s) { return s.length; },
  sub: function(s, i, j) {
    if (j === undefined) j = s.length;
    return s.slice(i - 1, j);
  },
  upper: function(s) { return s.toUpperCase(); },
  lower: function(s) { return s.toLowerCase(); },
  rep: function(s, n) { return s.repeat(n); },
  find: function(s, pat) {
    const idx = s.indexOf(pat);
    if (idx === -1) return null;
    return idx + 1;
  },
  reverse: function(s) { return s.split('').reverse().join(''); },
  format: function(fmt, ...args) {
    let i = 0;
    return fmt.replace(/%%|%([+-]?\\d*\\.?\\d*)([diouxXeEfgGcs%])/g, function(match, flags, spec) {
      if (match === '%%') return '%';
      const arg = args[i++];
      switch (spec) {
        case 'd': case 'i': return Math.floor(Number(arg)).toString();
        case 'f': {
          const dotIdx = (flags || '').indexOf('.');
          if (dotIdx >= 0) {
            const prec = parseInt((flags || '').slice(dotIdx + 1)) || 6;
            return Number(arg).toFixed(prec);
          }
          return Number(arg).toFixed(6);
        }
        case 's': return String(arg);
        case 'x': return Math.floor(Number(arg)).toString(16);
        case 'X': return Math.floor(Number(arg)).toString(16).toUpperCase();
        case 'o': return Math.floor(Number(arg)).toString(8);
        default: return String(arg);
      }
    });
  },
  byte: function(s, i) { return s.charCodeAt((i || 1) - 1); },
  char: function(...args) { return String.fromCharCode(...args); },
};

const math = {
  floor: Math.floor,
  ceil: Math.ceil,
  abs: Math.abs,
  sqrt: Math.sqrt,
  max: Math.max,
  min: Math.min,
  pi: Math.PI,
  huge: Infinity,
  random: function(m, n) {
    if (m === undefined) return Math.random();
    if (n === undefined) return Math.floor(Math.random() * m) + 1;
    return Math.floor(Math.random() * (n - m + 1)) + m;
  },
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log,
  exp: Math.exp,
};

const table = {
  insert: function(t, pos, val) {
    if (val === undefined) { t.push(pos); }
    else { t.splice(pos - 1, 0, val); }
  },
  remove: function(t, pos) {
    if (pos === undefined) return t.pop();
    return t.splice(pos - 1, 1)[0];
  },
  concat: function(t, sep) { return t.join(sep || ''); },
  sort: function(t, comp) {
    if (comp) t.sort(comp);
    else t.sort(function(a, b) { return a < b ? -1 : a > b ? 1 : 0; });
  },
};

const io = {
  write: function(...args) {
    __output.push(args.map(v => String(v)).join(''));
  },
};

function ipairs(t) {
  let i = 0;
  return function() {
    i++;
    if (i <= t.length) return [i, t[i - 1]];
    return null;
  };
}

function pairs(t) {
  if (Array.isArray(t)) {
    let i = 0;
    return function() {
      i++;
      if (i <= t.length) return [i, t[i - 1]];
      return null;
    };
  }
  const keys = Object.keys(t);
  let i = 0;
  return function() {
    if (i < keys.length) {
      const k = keys[i++];
      return [k, t[k]];
    }
    return null;
  };
}

function unpack(t) { return t; }
function select(idx, ...args) {
  if (idx === '#') return args.length;
  return args[idx - 1];
}
function pcall(fn, ...args) {
  try { const r = fn(...args); return [true, r]; }
  catch (e) { return [false, String(e)]; }
}
function error(msg) { throw new Error(String(msg)); }
function assert(v, msg) { if (!v && v !== 0) throw new Error(msg || 'assertion failed!'); return v; }
function setmetatable(t, mt) {
  if (mt && mt.__index) {
    const handler = mt.__index;
    return new Proxy(t, {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (typeof handler === 'function') return handler(target, prop);
        if (typeof handler === 'object' && handler !== null) return handler[prop];
        return undefined;
      }
    });
  }
  return t;
}
function getmetatable(t) { return null; }
`;

function iu(e: any) {
  let t = "",
    n = 0;
  for (; n < e.length;) {
    if (('"' === e[n] || "'" === e[n]) && (0 === n || "\\" !== e[n - 1])) {
      let r = e[n];
      for (t += e[n++]; n < e.length && (e[n] !== r || "\\" === e[n - 1]);) t += e[n++];
      n < e.length && (t += e[n++]);
      continue;
    }
    if ("~" === e[n] && "=" === e[n + 1]) {
      ((t += "!=="), (n += 2));
      continue;
    }
    if ("." === e[n] && "." === e[n + 1] && "." !== e[n + 2]) {
      ((t += " + "), (n += 2));
      continue;
    }
    t += e[n++];
  }
  return (t = (t = (t = t.replace(/\bnot\s+/g, "!")).replace(/\band\b/g, "&&")).replace(/\bor\b/g, "||")).replace(
    /\bnil\b/g,
    "null",
  );
}

function ic(e: any) {
  return e.replace(/#(\w+)/g, "$1.length").replace(/#\(([^)]+)\)/g, "($1).length");
}

function id(e: any) {
  return e.replace(/\bprint\s*\(/g, "__luaPrint(");
}

function ih(e: any) {
  let t = e.trim();
  return "..." === t ? "...args" : t.endsWith(", ...") ? t.slice(0, -4) + "...args" : t;
}

function ip(e: any) {
  let t = "",
    n = 0;
  for (; n < e.length;) {
    if (('"' === e[n] || "'" === e[n]) && (0 === n || "\\" !== e[n - 1])) {
      let r = e[n];
      for (t += e[n++]; n < e.length && (e[n] !== r || "\\" === e[n - 1]);) t += e[n++];
      n < e.length && (t += e[n++]);
      continue;
    }
    if ("{" === e[n]) {
      let r = 1,
        i = n + 1;
      for (; i < e.length && r > 0;) ("{" === e[i] ? r++ : "}" === e[i] && r--, i++);
      ((t += (function e(t): any {
        let n = t.trim();
        if (!n.startsWith("{") || !n.endsWith("}")) return t;
        let r = n.slice(1, -1).trim();
        if ("" === r) return "{}";
        let i = [],
          s = 0,
          a = "",
          o = null;
        for (let e = 0; e < r.length; e++) {
          let t = r[e];
          if (o) {
            ((a += t), t === o && "\\" !== r[e - 1] && (o = null));
            continue;
          }
          if ('"' === t || "'" === t) {
            ((o = t), (a += t));
            continue;
          }
          if ("{" === t || "(" === t) {
            (s++, (a += t));
            continue;
          }
          if ("}" === t || ")" === t) {
            (s--, (a += t));
            continue;
          }
          if ("," === t && 0 === s) {
            (i.push(a.trim()), (a = ""));
            continue;
          }
          a += t;
        }
        return (a.trim() && i.push(a.trim()), i.some((e) => /^\w+\s*=/.test(e)))
          ? "{" +
              i
                .map((t): any => {
                  let n = t.match(/^(\w+)\s*=\s*(.+)$/);
                  return n ? n[1] + ": " + e(n[2].trim()) : t;
                })
                .join(", ") +
              "}"
          : "[" + i.map((t): any => e(t)).join(", ") + "]";
      })(e.slice(n, i))),
        (n = i));
      continue;
    }
    t += e[n++];
  }
  return t;
}

function im(e: any) {
  return e.replace(/\{\s*\.\.\.\s*\}/g, "[...args]");
}

async function ig(e: any) {
  try {
    let t = (function (e) {
        let t = e.split("\n"),
          n = [il],
          r = [],
          i = 0;
        for (; i < t.length;) {
          let e = t[i],
            s = e.trim(),
            a = e.match(/^(\s*)/)?.[1] ?? "";
          if ((i++, "" === s)) {
            n.push("");
            continue;
          }
          if (s.startsWith("--")) {
            n.push(a + "//" + s.slice(2));
            continue;
          }
          let o = s,
            l = "",
            u = s.indexOf("--");
          if (
            (u > 0 &&
              !(function (e, t) {
                let n = false,
                  r = false;
                for (let i = 0; i < t; i++)
                  ("'" !== e[i] || r || (0 !== i && "\\" === e[i - 1]) || (n = !n),
                    '"' !== e[i] || n || (0 !== i && "\\" === e[i - 1]) || (r = !r));
                return n || r;
              })(s, u) &&
              ((o = s.slice(0, u).trimEnd()), (l = " //" + s.slice(u + 2))),
            /^repeat\b/.test(o))
          ) {
            (r.push("repeat"), n.push(a + "do {" + l));
            continue;
          }
          if (/^until\s+(.+)$/.test(o)) {
            let e = o.match(/^until\s+(.+)$/);
            if (e) {
              r.pop();
              let t = iu(e[1]);
              ((t = id((t = ic(t)))), n.push(a + "} while (!(" + t + "));" + l));
            }
            continue;
          }
          if ("end" === o) {
            "for-pairs" === r.pop() ? n.push(a + "} }" + l) : n.push(a + "}" + l);
            continue;
          }
          let c = o.match(/^return\s+function\s*\(([^)]*)\)$/);
          if (c) {
            let e = ih(c[1]);
            (r.push("function"), n.push(a + "return function(" + e + ") {" + l));
            continue;
          }
          let f = o.match(/^function\s+(\w+)\s*\(([^)]*)\)$/);
          if (f) {
            let [, e, t] = f,
              i = ih(t);
            (r.push("function"), n.push(a + "function " + e + "(" + i + ") {" + l));
            continue;
          }
          let d = o.match(/^local\s+function\s+(\w+)\s*\(([^)]*)\)$/);
          if (d) {
            let [, e, t] = d,
              i = ih(t);
            (r.push("function"), n.push(a + "function " + e + "(" + i + ") {" + l));
            continue;
          }
          let h = o.match(/^function\s+(\w+)\.(\w+)\s*\(([^)]*)\)$/);
          if (h) {
            let [, e, t, i] = h,
              s = ih(i);
            (r.push("function"), n.push(a + e + "." + t + " = function(" + s + ") {" + l));
            continue;
          }
          let p = o.match(/^local\s+(\w+)\s*=\s*function\s*\(([^)]*)\)$/);
          if (p) {
            let [, e, t] = p,
              i = ih(t);
            (r.push("function"), n.push(a + "let " + e + " = function(" + i + ") {" + l));
            continue;
          }
          let m = o.match(/^if\s+(.+)\s+then$/);
          if (m) {
            let e = iu(m[1]);
            ((e = id((e = ic(e)))), r.push("if"), n.push(a + "if (" + e + ") {" + l));
            continue;
          }
          let g = o.match(/^if\s+(.+?)\s+then\s+(.+?)\s+end$/);
          if (g) {
            let e = iu(g[1]);
            e = id((e = ic(e)));
            let t = iu(g[2]);
            ((t = (t = id((t = ic(t)))).replace(/^return\s+/, "return ")),
              n.push(a + "if (" + e + ") { " + t + "; }" + l));
            continue;
          }
          let b = o.match(/^elseif\s+(.+)\s+then$/);
          if (b) {
            let e = iu(b[1]);
            ((e = id((e = ic(e)))), n.push(a + "} else if (" + e + ") {" + l));
            continue;
          }
          if ("else" === o) {
            n.push(a + "} else {" + l);
            continue;
          }
          let y = o.match(/^for\s+(\w+)\s*=\s*(.+?),\s*(.+?)(?:,\s*(.+?))?\s+do$/);
          if (y) {
            let [, e, t, i, s] = y;
            r.push("for");
            let o = ic(iu(t.trim())),
              u = ic(iu(i.trim()));
            if (s) {
              let t = ic(iu(s.trim()));
              n.push(
                a +
                  "for (let " +
                  e +
                  " = " +
                  o +
                  "; (" +
                  t +
                  " > 0 ? " +
                  e +
                  " <= " +
                  u +
                  " : " +
                  e +
                  " >= " +
                  u +
                  "); " +
                  e +
                  " += " +
                  t +
                  ") {" +
                  l,
              );
            } else n.push(a + "for (let " + e + " = " + o + "; " + e + " <= " + u + "; " + e + "++) {" + l);
            continue;
          }
          let w = o.match(/^for\s+(\w+)\s*,\s*(\w+)\s+in\s+pairs\((\w+)\)\s+do$/);
          if (w) {
            let [, e, t, i] = w;
            (r.push("for-pairs"),
              n.push(
                a +
                  "{ let __iter = pairs(" +
                  i +
                  "); let __kv; while ((__kv = __iter()) !== null) { let " +
                  e +
                  " = __kv[0]; let " +
                  t +
                  " = __kv[1];" +
                  l,
              ));
            continue;
          }
          let v = o.match(/^for\s+(\w+)\s*,\s*(\w+)\s+in\s+ipairs\((\w+)\)\s+do$/);
          if (v) {
            let [, e, t, i] = v;
            (r.push("for"),
              n.push(
                a +
                  "for (let __i = 0; __i < " +
                  i +
                  ".length; __i++) { let " +
                  e +
                  " = __i + 1; let " +
                  t +
                  " = " +
                  i +
                  "[__i];" +
                  l,
              ));
            continue;
          }
          let x = o.match(/^for\s+(\w+)\s+in\s+(.+)\s+do$/);
          if (x) {
            let [, e, t] = x;
            r.push("for");
            let i = iu(t);
            ((i = ic(i)), n.push(a + "for (const " + e + " of " + i + ") {" + l));
            continue;
          }
          let $ = o.match(/^while\s+(.+)\s+do$/);
          if ($) {
            let e = iu($[1]);
            ((e = id((e = ic(e)))), r.push("while"), n.push(a + "while (" + e + ") {" + l));
            continue;
          }
          if ("do" === o) {
            (r.push("do"), n.push(a + "{" + l));
            continue;
          }
          let _ = o.match(/^return\s+(.*)$/);
          if (_) {
            let e = _[1];
            ((e = id((e = ic((e = iu((e = ip((e = im(e)))))))))), n.push(a + "return " + e + ";" + l));
            continue;
          }
          if ("return" === o) {
            n.push(a + "return;" + l);
            continue;
          }
          let E = o.match(/^local\s+(\w+)\s*=\s*\{\s*\.\.\.\s*\}$/);
          if (E) {
            let e = E[1];
            "args" === e
              ? n.push(a + "// args = [...args] (already available)" + l)
              : n.push(a + "let " + e + " = [...args];" + l);
            continue;
          }
          let S = o.match(/^local\s+(\w+)\s*=\s*(.+)$/);
          if (S) {
            let [, e, t] = S;
            ((t = id((t = ic((t = iu((t = ip((t = im(t)))))))))), n.push(a + "let " + e + " = " + t + ";" + l));
            continue;
          }
          let k = o.match(/^local\s+(\w+)\s*$/);
          if (k) {
            n.push(a + "let " + k[1] + " = null;" + l);
            continue;
          }
          let L = o.match(/^local\s+(\w+(?:\s*,\s*\w+)+)\s*=\s*(.+)$/);
          if (L) {
            let e = L[1].split(",").map((e: any) => e.trim()),
              t = iu(L[2]),
              r = (t = id((t = ic(t)))).split(",").map((e: any) => e.trim());
            for (let t = 0; t < e.length; t++) n.push(a + "let " + e[t] + " = " + (r[t] || "null") + ";");
            continue;
          }
          let C = o;
          if (
            ((C = id((C = ic((C = iu((C = ip((C = im(C)))))))))).match(/^(\w+(?:\.\w+)*(?:\[.+?\])?)\s*=\s*(.+)$/) &&
              !C.startsWith("if") &&
              !C.startsWith("while") &&
              !C.startsWith("for") &&
              !C.startsWith("return") &&
              !C.startsWith("function") &&
              !C.startsWith("let ") &&
              !C.includes("===") &&
              !C.includes("!==")) ||
            /^[\w.]+\s*\(/.test(C) ||
            /^[\w.]+:\w+\s*\(/.test(C)
          ) {
            n.push(a + C + ";" + l);
            continue;
          }
          n.push(a + C + l);
        }
        return (n.push('\nconsole.log(__output.join(""))'), n.join("\n"));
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

async function ib(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false,
          s = new Set();
        for (let e of t) {
          let t = e.trim().match(/^local\s+(\w+)\s*=\s*\{\s*\}$/);
          t && s.add(t[1]);
        }
        for (let e = 0; e < t.length; e++) {
          let a = t[e],
            o = a.trim();
          if (i) {
            n.push(a);
            let e = (o.match(/\b(?:function|if|for|while|repeat)\b/g) ?? []).length;
            ("do" === o ? r++ : (r += e), "end" === o && --r <= 0 && ((i = false), (r = 0)));
          } else {
            if (/^(?:local\s+)?function\s+/.test(o) || /^function\s+\w+\.\w+/.test(o)) {
              ((i = true), (r = 1), n.push(a));
              continue;
            }
            if (s.has(o.match(/^local\s+(\w+)\s*=\s*\{\s*\}$/)?.[1] ?? "")) {
              n.push(a);
              continue;
            }
            let e = o.match(/^(\w+)\.(\w+)\s*=\s*(.+)$/);
            if (e && s.has(e[1]) && !e[3].match(/^function\b/)) {
              n.push(a);
              continue;
            }
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await ig(t),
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

export const luaRunner: Runner = {
  init: io,
  isReady: function () {
    return ia;
  },
  run: ig,
  runTests: ib,
};
