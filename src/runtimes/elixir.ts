/**
 * elixir runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let rb = false;

async function ry() {
  rb = true;
}

let rw = `
const __output = [];
const __nativeStr = v => '' + v;

function __inspect(v) {
  if (v === null || v === undefined) return 'nil';
  if (v === true) return 'true';
  if (v === false) return 'false';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) {
    if (v.__tuple) return '{' + v.map(__inspect).join(', ') + '}';
    return '[' + v.map(__inspect).join(', ') + ']';
  }
  if (typeof v === 'object') {
    const entries = Object.entries(v).map(([k,vv]) => k + ': ' + __inspect(vv));
    return '%{' + entries.join(', ') + '}';
  }
  return __nativeStr(v);
}

function __puts(v) {
  if (v === null || v === undefined) { __output.push('nil\\n'); return; }
  if (typeof v === 'boolean') { __output.push(__nativeStr(v) + '\\n'); return; }
  if (typeof v === 'string') { __output.push(v + '\\n'); return; }
  if (Array.isArray(v)) {
    if (v.__tuple) { __output.push('(' + v.map(__inspect).join(', ') + ')\\n'); return; }
    __output.push('[' + v.map(__inspect).join(', ') + ']\\n'); return;
  }
  if (typeof v === 'object') {
    const entries = Object.entries(v).map(([k,vv]) => k + ': ' + __inspect(vv));
    __output.push('%{' + entries.join(', ') + '}\\n'); return;
  }
  __output.push(__nativeStr(v) + '\\n');
}

const IO = {
  puts: __puts,
  inspect: function(v) {
    __output.push(__inspect(v) + '\\n');
    return v;
  },
};

function __tuple(arr) {
  arr.__tuple = true;
  return arr;
}

function __floatRound(x, digits) {
  const factor = Math.pow(10, digits);
  return Math.round(x * factor) / factor;
}

function div(a, b) { return Math.trunc(a / b); }
function rem(a, b) { return a % b; }
function hd(list) { return list[0]; }
function tl(list) { return list.slice(1); }
function length(x) { return x.length; }
function abs(x) { return Math.abs(x); }

const Enum = {
  map: function(list, f) { return list.map(f); },
  filter: function(list, f) { return list.filter(f); },
  reduce: function(list, acc, f) { return list.reduce(f, acc); },
  join: function(list, sep) { return list.join(sep === undefined ? '' : sep); },
  sum: function(list) { return list.reduce(function(a,b){return a+b;}, 0); },
  any: function(list, f) { return list.some(f); },
  all: function(list, f) { return list.every(f); },
  count: function(list, f) { return f ? list.filter(f).length : list.length; },
  sort: function(list) { return list.slice().sort(function(a,b){ return a < b ? -1 : a > b ? 1 : 0; }); },
  sort_by: function(list, f) { return list.slice().sort(function(a,b){ const fa=f(a),fb=f(b); return fa<fb?-1:fa>fb?1:0; }); },
  reverse: function(list) { return list.slice().reverse(); },
  take: function(list, n) { return list.slice(0, n); },
  drop: function(list, n) { return list.slice(n); },
  uniq: function(list) { return [...new Set(list)]; },
  flat_map: function(list, f) { return list.flatMap(f); },
  min: function(list) { return Math.min.apply(null, list); },
  max: function(list) { return Math.max.apply(null, list); },
  each: function(list, f) { list.forEach(f); return list; },
  find: function(list, f) { return list.find(f) ?? null; },
  member: function(list, x) { return list.includes(x); },
  zip: function(a, b) { return a.map(function(v,i){ return __tuple([v, b[i]]); }); },
  with_index: function(list) { return list.map(function(v,i){ return __tuple([v, i]); }); },
  into: function(list) { return list; },
};

const String = {
  upcase: function(s) { return s.toUpperCase(); },
  downcase: function(s) { return s.toLowerCase(); },
  length: function(s) { return s.length; },
  reverse: function(s) { return s.split('').reverse().join(''); },
  split: function(s, sep) { return s.split(sep); },
  trim: function(s) { return s.trim(); },
  contains: function(s, sub) { return s.includes(sub); },
  replace: function(s, a, b) { return s.split(a).join(b); },
  starts_with: function(s, pre) { return s.startsWith(pre); },
  ends_with: function(s, suf) { return s.endsWith(suf); },
  to_integer: function(s) { return parseInt(s, 10); },
  to_float: function(s) { return parseFloat(s); },
  pad_leading: function(s, n, ch) { return s.padStart(n, ch || ' '); },
  pad_trailing: function(s, n, ch) { return s.padEnd(n, ch || ' '); },
};

const Float = {
  round: __floatRound,
  ceil: function(x, d) { const f=Math.pow(10,d||0); return Math.ceil(x*f)/f; },
  floor: function(x, d) { const f=Math.pow(10,d||0); return Math.floor(x*f)/f; },
};

const Integer = {
  to_string: function(n) { return __nativeStr(n); },
  digits: function(n) {
    return String(Math.abs(n)).split('').map(Number).reverse();
  },
};

const Map = {
  get: function(m, k) { return m[k] ?? null; },
  put: function(m, k, v) { const r = Object.assign({}, m); r[k] = v; return r; },
  delete: function(m, k) { const r = Object.assign({}, m); delete r[k]; return r; },
  keys: function(m) { return Object.keys(m); },
  values: function(m) { return Object.values(m); },
  has_key: function(m, k) { return k in m; },
  merge: function(a, b) { return Object.assign({}, a, b); },
};

const List = {
  first: function(l) { return l[0]; },
  last: function(l) { return l[l.length - 1]; },
  flatten: function(l) { return l.flat(Infinity); },
  uniq: function(l) { return [...new Set(l)]; },
};

const Stream = {
  map: function(list, f) {
    return { __stream: true, __enumerate: function() { return __enumToList(list).map(f); } };
  },
  filter: function(list, f) {
    return { __stream: true, __enumerate: function() { return __enumToList(list).filter(f); } };
  },
  take: function(list, n) {
    return { __stream: true, __enumerate: function() { return __enumToList(list).slice(0, n); } };
  },
  cycle: function(list) {
    return { __stream: true, __enumerate: function() { return list; }, __infinite: true };
  },
  iterate: function(start, f) {
    return { __stream: true, __enumerate: function() { var arr = [start]; for (var i = 1; i < 1000; i++) arr.push(f(arr[arr.length-1])); return arr; }, __infinite: true };
  },
  chunk_every: function(list, n) {
    return { __stream: true, __enumerate: function() {
      var src = list.__stream ? list.__enumerate() : list;
      var result = [];
      for (var i = 0; i < src.length; i += n) result.push(src.slice(i, i + n));
      return result;
    }};
  },
  with_index: function(list) {
    return { __stream: true, __enumerate: function() {
      var src = list.__stream ? list.__enumerate() : list;
      return src.map(function(v, i) { return __tuple([v, i]); });
    }};
  },
  run: function(stream) {
    if (stream.__stream) stream.__enumerate();
    return 'ok';
  },
};

function __enumToList(v) {
  if (v && v.__stream) return v.__enumerate();
  return v;
}

// Patch Enum to handle streams
var _origEnumMap = Enum.map;
Enum.map = function(list, f) { return _origEnumMap(__enumToList(list), f); };
var _origEnumFilter = Enum.filter;
Enum.filter = function(list, f) { return _origEnumFilter(__enumToList(list), f); };
var _origEnumReduce = Enum.reduce;
Enum.reduce = function(list, acc, f) { return _origEnumReduce(__enumToList(list), acc, f); };
var _origEnumJoin = Enum.join;
Enum.join = function(list, sep) { return _origEnumJoin(__enumToList(list), sep); };
var _origEnumTake = Enum.take;
Enum.take = function(list, n) { return _origEnumTake(__enumToList(list), n); };
var _origEnumEach = Enum.each;
Enum.each = function(list, f) { return _origEnumEach(__enumToList(list), f); };
var _origEnumToList = Enum.to_list || function(l) { return l; };
Enum.to_list = function(list) { return __enumToList(list); };
`;

function rv(e: any) {
  return e
    .split("\n")
    .map((e: any) => {
      let t = false;
      for (let n = 0; n < e.length; n++) {
        if ("\\" === e[n] && t) {
          n++;
          continue;
        }
        if ('"' === e[n]) {
          t = !t;
          continue;
        }
        if (!t && "#" === e[n]) return e.slice(0, n);
      }
      return e;
    })
    .join("\n");
}

function rx(e: any) {
  let t = [],
    n = 0,
    r = false,
    i = "";
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    if ("\\" === a && r) {
      ((i += a + e[s + 1]), s++);
      continue;
    }
    if ('"' === a) {
      ((r = !r), (i += a));
      continue;
    }
    if (r) {
      i += a;
      continue;
    }
    if ("([{".includes(a)) {
      (n++, (i += a));
      continue;
    }
    if (")]}".includes(a)) {
      (n--, (i += a));
      continue;
    }
    if ("," === a && 0 === n) {
      (t.push(i.trim()), (i = ""));
      continue;
    }
    i += a;
  }
  return (i.trim() && t.push(i.trim()), t);
}

function r$(e: any, t: any, n: any, r: any) {
  let i = 1,
    s = false,
    a = t + 1;
  for (; a < e.length;) {
    let t = e[a];
    if ("\\" === t && s) {
      a += 2;
      continue;
    }
    if ('"' === t) {
      ((s = !s), a++);
      continue;
    }
    if (s) {
      a++;
      continue;
    }
    if (t === n) i++;
    else if (t === r && 0 == --i) return a;
    a++;
  }
  return e.length - 1;
}

function r_(e: any, t: any) {
  let n = t + 1;
  for (; n < e.length;) {
    if ("\\" === e[n]) {
      n += 2;
      continue;
    }
    if ('"' === e[n]) return n + 1;
    n++;
  }
  return e.length;
}

function rE(e: any) {
  if (!e.startsWith('"')) return e;
  let t = e.slice(1, -1),
    n = "",
    r = 0,
    i = false;
  for (; r < t.length;) {
    let e = t[r];
    if ("\\" === e) {
      ((n += e + (t[r + 1] || "")), (r += 2));
      continue;
    }
    if ("`" === e) {
      ((n += "\\`"), r++);
      continue;
    }
    if ("#" === e && "{" === t[r + 1]) {
      i = true;
      let e = r$(t, r + 1, "{", "}");
      ((n += "${" + rk(t.slice(r + 2, e)) + "}"), (r = e + 1));
    } else ((n += e), r++);
  }
  return i ? "`" + n + "`" : e;
}

function rS(e: any, t: any): any {
  if ("_" === (e = e.trim()))
    return {
      test: "true",
      bindings: [],
    };
  if ("true" === e)
    return {
      test: `${t} === true`,
      bindings: [],
    };
  if ("false" === e)
    return {
      test: `${t} === false`,
      bindings: [],
    };
  if ("nil" === e)
    return {
      test: `${t} === null`,
      bindings: [],
    };
  if (/^:[a-zA-Z_][a-zA-Z0-9_?!]*$/.test(e)) {
    let n = e.slice(1);
    return {
      test: `${t} === ${JSON.stringify(n)}`,
      bindings: [],
    };
  }
  if (/^-?\d+$/.test(e) || /^-?\d+\.\d+$/.test(e) || (e.startsWith('"') && e.endsWith('"')))
    return {
      test: `${t} === ${e}`,
      bindings: [],
    };
  if ("[]" === e)
    return {
      test: `Array.isArray(${t}) && !${t}.__tuple && ${t}.length === 0`,
      bindings: [],
    };
  let n = e.match(/^\[(\w+)\s*\|\s*(\w+)\]$/);
  if (n) {
    let [, e, r] = n;
    return {
      test: `Array.isArray(${t}) && !${t}.__tuple && ${t}.length >= 1`,
      bindings: [`const ${e} = ${t}[0]; const ${r} = ${t}.slice(1);`],
    };
  }
  if (e.startsWith("[") && e.endsWith("]")) {
    let n = rx(e.slice(1, -1)),
      r = [`Array.isArray(${t}) && !${t}.__tuple && ${t}.length === ${n.length}`],
      i = [];
    for (let e = 0; e < n.length; e++) {
      let s: any = rS(n[e].trim(), `${t}[${e}]`);
      ("true" !== s.test && r.push(s.test), i.push(...s.bindings));
    }
    return {
      test: r.join(" && "),
      bindings: i,
    };
  }
  if (e.startsWith("{") && e.endsWith("}")) {
    let n = rx(e.slice(1, -1)),
      r = [`Array.isArray(${t}) && ${t}.__tuple && ${t}.length === ${n.length}`],
      i = [];
    for (let e = 0; e < n.length; e++) {
      let s: any = rS(n[e].trim(), `${t}[${e}]`);
      ("true" !== s.test && r.push(s.test), i.push(...s.bindings));
    }
    return {
      test: r.join(" && "),
      bindings: i,
    };
  }
  return /^[a-z_][a-zA-Z0-9_]*$/.test(e)
    ? {
        test: "true",
        bindings: [`const ${e} = ${t};`],
      }
    : {
        test: `${t} === ${rk(e)}`,
        bindings: [],
      };
}

function rk(e: any): any {
  if (!(e = e.trim())) return "";
  if (
    (function (e) {
      let t = 0,
        n = false;
      for (let r = 0; r < e.length - 1; r++) {
        let i = e[r];
        if ("\\" === i && n) {
          r++;
          continue;
        }
        if ('"' === i) {
          n = !n;
          continue;
        }
        if (!n) {
          if ("([{".includes(i)) t++;
          else if (")]}".includes(i)) t--;
          else if ("|" === i && ">" === e[r + 1] && 0 === t) return true;
        }
      }
      return false;
    })(e)
  )
    return (function (e): any {
      let t = [],
        n = 0,
        r = false,
        i = "";
      for (let s = 0; s < e.length; s++) {
        let a = e[s];
        if ("\\" === a && r) {
          ((i += a + e[s + 1]), s++);
          continue;
        }
        if ('"' === a) {
          ((r = !r), (i += a));
          continue;
        }
        if (r) {
          i += a;
          continue;
        }
        if ("([{".includes(a)) {
          (n++, (i += a));
          continue;
        }
        if (")]}".includes(a)) {
          (n--, (i += a));
          continue;
        }
        if ("|" === a && ">" === e[s + 1] && 0 === n) {
          (t.push(i.trim()), (i = ""), s++);
          continue;
        }
        i += a;
      }
      if ((i.trim() && t.push(i.trim()), t.length <= 1)) return rR(e);
      let s = rR(t[0]);
      for (let e = 1; e < t.length; e++) {
        let n = t[e].trim(),
          r = n.indexOf("(");
        if (-1 !== r) {
          let e = n.slice(0, r),
            t = n.slice(r + 1, r$(n, r, "(", ")")),
            i = t.trim()
              ? rx(t)
                  .map((e) => rk(e.trim()))
                  .join(", ")
              : "";
          s = `${rR(e)}(${s}${i ? ", " + i : ""})`;
        } else s = `${rR(n)}(${s})`;
      }
      return s;
    })(e);
  if (rC(e)) return rN(e);
  let t = "",
    n = 0;
  for (; n < e.length;) {
    if ('"' === e[n]) {
      let r = r_(e, n);
      ((t += rE(e.slice(n, r))), (n = r));
      continue;
    }
    if (":" === e[n] && n < e.length - 1 && /[a-zA-Z_]/.test(e[n + 1])) {
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_?!]/.test(e[r]);) r++;
      let i = e.slice(n, r);
      if (0 === n || /[\s,([{+\-*\/=<>!&|?:^~]/.test(e[n - 1])) {
        ((t += JSON.stringify(i.slice(1))), (n = r));
        continue;
      }
    }
    if ("%" === e[n] && "{" === e[n + 1]) {
      let r = r$(e, n + 1, "{", "}");
      ((t +=
        "{" +
        rx(e.slice(n + 2, r))
          .map((e) => {
            let t = e.indexOf("=>");
            if (-1 !== t) {
              let n = rk(e.slice(0, t).trim()),
                r = rk(e.slice(t + 2).trim());
              return `[${n}]: ${r}`;
            }
            let n = e.lastIndexOf(":");
            if (
              -1 !== n &&
              e
                .slice(0, n)
                .trim()
                .match(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
            ) {
              let t = e.slice(0, n).trim(),
                r = rk(e.slice(n + 1).trim());
              return `${t}: ${r}`;
            }
            return rk(e);
          })
          .join(", ") +
        "}"),
        (n = r + 1));
      continue;
    }
    if ("{" === e[n]) {
      let r = r$(e, n, "{", "}"),
        i = e.slice(n + 1, r).trim(),
        s = rx(i);
      if (s.length >= 2 || (1 === s.length && "" !== i.trim())) {
        let e = s.map((e) => rk(e.trim()));
        ((t += `__tuple([${e.join(", ")}])`), (n = r + 1));
        continue;
      }
    }
    if ("[" === e[n]) {
      let r = r$(e, n, "[", "]"),
        i = e.slice(n + 1, r).trim();
      if (!i) {
        ((t += "[]"), (n = r + 1));
        continue;
      }
      let s = rL(i);
      if (-1 !== s) {
        let e = i.slice(0, s).trim(),
          a = i.slice(s + 1).trim(),
          o = rx(e).map((e) => rk(e.trim())),
          l = rk(a);
        ((t += `[${o.join(", ")}, ...${l}]`), (n = r + 1));
        continue;
      }
      ((t +=
        "[" +
        rx(i)
          .map((e) => rk(e.trim()))
          .join(", ") +
        "]"),
        (n = r + 1));
      continue;
    }
    if ("fn " === e.slice(n, n + 3)) {
      let r = rI(e, n),
        i = e.slice(n + 3, r).trim(),
        s = i.indexOf(" -> ");
      if (-1 !== s) {
        let e = i.slice(0, s).trim(),
          n = i.slice(s + 4).trim(),
          r = e || "";
        t += `function(${r}) { return ${rk(n)}; }`;
      } else t += "function() {}";
      n = r + 3;
      continue;
    }
    if ("&" === e[n]) {
      if ("(" === e[n + 1]) {
        let r = r$(e, n + 1, "(", ")"),
          i = e.slice(n + 2, r),
          s = i.replace(/&(\d+)/g, (e: any, t: any) => `__a${t}`),
          a = new Set();
        i.replace(/&(\d+)/g, (e: any, t: any) => (a.add(t), ""));
        let o = Array.from(
          {
            length: a.size > 0 ? Math.max(...[...a].map(Number)) : 1,
          },
          (e, t) => `__a${t + 1}`,
        ).join(", ");
        ((t += `function(${o}) { return ${rk(s)}; }`), (n = r + 1));
        continue;
      }
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_.?!\/]/.test(e[r]);) r++;
      let i = e.slice(n + 1, r),
        s = i.lastIndexOf("/");
      if (-1 !== s) {
        let e = i.slice(0, s),
          a = Array.from(
            {
              length: parseInt(i.slice(s + 1)),
            },
            (e, t) => `__c${t}`,
          ).join(", "),
          o = e.lastIndexOf(".");
        if (-1 !== o) {
          let n = e.slice(0, o),
            r = e.slice(o + 1);
          t += `function(${a}) { return ${n}.${r}(${a}); }`;
        } else t += `function(${a}) { return ${e}(${a}); }`;
        n = r;
        continue;
      }
    }
    if ("IO.puts(" === e.slice(n, n + 8) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__puts("), (n += 8));
      continue;
    }
    if ("IO.inspect(" === e.slice(n, n + 11) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "IO.inspect("), (n += 11));
      continue;
    }
    if ("Float.round(" === e.slice(n, n + 12) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__floatRound("), (n += 12));
      continue;
    }
    let r = e.slice(n).match(/^Enum\.(\w+)\(/);
    if (r && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Enum." + r[1] + "("), (n += r[0].length));
      continue;
    }
    let i = e.slice(n).match(/^String\.(\w+)\(/);
    if (i && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "String." + i[1] + "("), (n += i[0].length));
      continue;
    }
    let s = e.slice(n).match(/^Float\.(\w+)\(/);
    if (s && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Float." + s[1] + "("), (n += s[0].length));
      continue;
    }
    let a = e.slice(n).match(/^Map\.(\w+)\(/);
    if (a && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Map." + a[1] + "("), (n += a[0].length));
      continue;
    }
    let o = e.slice(n).match(/^List\.(\w+)\(/);
    if (o && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "List." + o[1] + "("), (n += o[0].length));
      continue;
    }
    let l = e.slice(n).match(/^Integer\.(\w+)\(/);
    if (l && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Integer." + l[1] + "("), (n += l[0].length));
      continue;
    }
    if ("." === e[n] && "(" === e[n + 1]) {
      ((t += "("), (n += 2));
      continue;
    }
    if ("." === e[n] && n > 0) {
      let r = e.slice(0, n).trimEnd();
      if (r.length > 0 && /[a-zA-Z0-9_\])]/.test(r[r.length - 1])) {
        let r = n + 1;
        for (; r < e.length && /[a-zA-Z0-9_]/.test(e[r]);) r++;
        if (r < e.length && "(" !== e[r]) {
          ((t += "." + e.slice(n + 1, r)), (n = r));
          continue;
        }
      }
    }
    if ("<" === e[n] && ">" === e[n + 1]) {
      ((t += " + "), (n += 2));
      continue;
    }
    if ("not " === e.slice(n, n + 4)) {
      ((t += "!"), (n += 4));
      continue;
    }
    if (" and " === e.slice(n, n + 5)) {
      ((t += " && "), (n += 5));
      continue;
    }
    if (" or " === e.slice(n, n + 4)) {
      ((t += " || "), (n += 4));
      continue;
    }
    if ("=" === e[n] && "=" === e[n + 1]) {
      ((t += "==="), (n += 2));
      continue;
    }
    if ("!" === e[n] && "=" === e[n + 1]) {
      ((t += "!=="), (n += 2));
      continue;
    }
    ((t += e[n]), n++);
  }
  return t;
}

function rL(e: any) {
  let t = 0,
    n = false;
  for (let r = 0; r < e.length; r++) {
    let i = e[r];
    if ("\\" === i && n) {
      r++;
      continue;
    }
    if ('"' === i) {
      n = !n;
      continue;
    }
    if (!n) {
      if ("([{".includes(i)) t++;
      else if (")]}".includes(i)) t--;
      else if ("|" === i && 0 === t && "|" !== e[r - 1] && ">" !== e[r + 1]) return r;
    }
  }
  return -1;
}

function rC(e: any) {
  let t = 0,
    n = false;
  for (let r = 0; r < e.length - 1; r++) {
    let i = e[r];
    if ("\\" === i && n) {
      r++;
      continue;
    }
    if ('"' === i) {
      n = !n;
      continue;
    }
    if (!n) {
      if ("([{".includes(i)) t++;
      else if (")]}".includes(i)) t--;
      else if ("+" === i && "+" === e[r + 1] && 0 === t) return true;
    }
  }
  return false;
}

function rN(e: any): any {
  let t = [],
    n = 0,
    r = false,
    i = "";
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    if ("\\" === a && r) {
      ((i += a + e[s + 1]), s++);
      continue;
    }
    if ('"' === a) {
      ((r = !r), (i += a));
      continue;
    }
    if (r) {
      i += a;
      continue;
    }
    if ("([{".includes(a)) {
      (n++, (i += a));
      continue;
    }
    if (")]}".includes(a)) {
      (n--, (i += a));
      continue;
    }
    if ("+" === a && "+" === e[s + 1] && 0 === n) {
      (t.push(i.trim()), (i = ""), s++);
      continue;
    }
    i += a;
  }
  return (i.trim() && t.push(i.trim()), t.map((e): any => rk(e)).reduce((e, t) => `${e}.concat(${t})`));
}

function rR(e: any): any {
  if (!(e = e.trim())) return "";
  if (rC(e)) return rN(e);
  let t = "",
    n = 0;
  for (; n < e.length;) {
    if ('"' === e[n]) {
      let r = r_(e, n);
      ((t += rE(e.slice(n, r))), (n = r));
      continue;
    }
    if (
      ":" === e[n] &&
      n < e.length - 1 &&
      /[a-zA-Z_]/.test(e[n + 1]) &&
      (0 === n || /[\s,([{+\-*\/=<>!&|?:^~]/.test(e[n - 1]))
    ) {
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_?!]/.test(e[r]);) r++;
      ((t += JSON.stringify(e.slice(n + 1, r))), (n = r));
      continue;
    }
    if ("%" === e[n] && "{" === e[n + 1]) {
      let r = r$(e, n + 1, "{", "}");
      ((t +=
        "{" +
        rx(e.slice(n + 2, r))
          .map((e) => {
            let t = e.indexOf("=>");
            if (-1 !== t) {
              let n = rk(e.slice(0, t).trim()),
                r = rk(e.slice(t + 2).trim());
              return `[${n}]: ${r}`;
            }
            let n = e.lastIndexOf(":");
            if (
              -1 !== n &&
              e
                .slice(0, n)
                .trim()
                .match(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
            ) {
              let t = e.slice(0, n).trim(),
                r = rk(e.slice(n + 1).trim());
              return `${t}: ${r}`;
            }
            return rk(e);
          })
          .join(", ") +
        "}"),
        (n = r + 1));
      continue;
    }
    if ("{" === e[n]) {
      let r = r$(e, n, "{", "}"),
        i = e.slice(n + 1, r).trim(),
        s = rx(i);
      if (s.length >= 2 || (1 === s.length && "" !== i)) {
        ((t += `__tuple([${s.map((e) => rk(e.trim())).join(", ")}])`), (n = r + 1));
        continue;
      }
    }
    if ("[" === e[n]) {
      let r = r$(e, n, "[", "]"),
        i = e.slice(n + 1, r).trim();
      if (!i) {
        ((t += "[]"), (n = r + 1));
        continue;
      }
      let s = rL(i);
      if (-1 !== s) {
        let e = rx(i.slice(0, s).trim()).map((e) => rk(e.trim()));
        ((t += `[${e.join(", ")}, ...${rk(i.slice(s + 1).trim())}]`), (n = r + 1));
        continue;
      }
      ((t +=
        "[" +
        rx(i)
          .map((e) => rk(e.trim()))
          .join(", ") +
        "]"),
        (n = r + 1));
      continue;
    }
    if ("fn " === e.slice(n, n + 3)) {
      let r = rI(e, n),
        i = e.slice(n + 3, r).trim(),
        s = i.indexOf(" -> ");
      if (-1 !== s) {
        let e = i.slice(0, s).trim(),
          n = i.slice(s + 4).trim();
        t += `function(${e}) { return ${rk(n)}; }`;
      } else t += "function() {}";
      n = r + 3;
      continue;
    }
    if ("&" === e[n]) {
      if ("(" === e[n + 1]) {
        let r = r$(e, n + 1, "(", ")"),
          i = e.slice(n + 2, r),
          s = new Set();
        i.replace(/&(\d+)/g, (e: any, t: any) => (s.add(t), ""));
        let a = Array.from(
            {
              length: s.size > 0 ? Math.max(...[...s].map(Number)) : 1,
            },
            (e, t) => `__a${t + 1}`,
          ).join(", "),
          o = i.replace(/&(\d+)/g, (e: any, t: any) => `__a${t}`);
        ((t += `function(${a}) { return ${rk(o)}; }`), (n = r + 1));
        continue;
      }
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_.?!\/]/.test(e[r]);) r++;
      let i = e.slice(n + 1, r),
        s = i.lastIndexOf("/");
      if (-1 !== s) {
        let e = i.slice(0, s),
          a = Array.from(
            {
              length: parseInt(i.slice(s + 1)),
            },
            (e, t) => `__c${t}`,
          ).join(", "),
          o = e.lastIndexOf(".");
        if (-1 !== o) {
          let n = e.slice(0, o),
            r = e.slice(o + 1);
          t += `function(${a}) { return ${n}.${r}(${a}); }`;
        } else t += `function(${a}) { return ${e}(${a}); }`;
        n = r;
        continue;
      }
    }
    if ("IO.puts(" === e.slice(n, n + 8) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__puts("), (n += 8));
      continue;
    }
    if ("IO.inspect(" === e.slice(n, n + 11) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "IO.inspect("), (n += 11));
      continue;
    }
    if ("Float.round(" === e.slice(n, n + 12) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__floatRound("), (n += 12));
      continue;
    }
    let r = e.slice(n).match(/^Enum\.(\w+)\(/);
    if (r && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Enum." + r[1] + "("), (n += r[0].length));
      continue;
    }
    let i = e.slice(n).match(/^String\.(\w+)\(/);
    if (i && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "String." + i[1] + "("), (n += i[0].length));
      continue;
    }
    let s = e.slice(n).match(/^Float\.(\w+)\(/);
    if (s && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Float." + s[1] + "("), (n += s[0].length));
      continue;
    }
    let a = e.slice(n).match(/^Map\.(\w+)\(/);
    if (a && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Map." + a[1] + "("), (n += a[0].length));
      continue;
    }
    let o = e.slice(n).match(/^List\.(\w+)\(/);
    if (o && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "List." + o[1] + "("), (n += o[0].length));
      continue;
    }
    let l = e.slice(n).match(/^Integer\.(\w+)\(/);
    if (l && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Integer." + l[1] + "("), (n += l[0].length));
      continue;
    }
    let u = e.slice(n).match(/^Stream\.(\w+)\(/);
    if (u && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "Stream." + u[1] + "("), (n += u[0].length));
      continue;
    }
    if ("." === e[n] && "(" === e[n + 1]) {
      ((t += "("), (n += 2));
      continue;
    }
    if ("<" === e[n] && ">" === e[n + 1]) {
      ((t += " + "), (n += 2));
      continue;
    }
    if ("not " === e.slice(n, n + 4)) {
      ((t += "!"), (n += 4));
      continue;
    }
    if (" and " === e.slice(n, n + 5)) {
      ((t += " && "), (n += 5));
      continue;
    }
    if (" or " === e.slice(n, n + 4)) {
      ((t += " || "), (n += 4));
      continue;
    }
    if ("=" === e[n] && "=" === e[n + 1]) {
      ((t += "==="), (n += 2));
      continue;
    }
    if ("!" === e[n] && "=" === e[n + 1]) {
      ((t += "!=="), (n += 2));
      continue;
    }
    if ("+" === e[n] && "+" === e[n + 1]) {
      n += 2;
      let r = (t += "].concat([").slice(0, t.length - 10);
      (e.slice(n).trim(), (t = r + "].concat("), (n += 0));
      continue;
    }
    ((t += e[n]), n++);
  }
  return t;
}

function rI(e: any, t: any) {
  let n = 0,
    r = false,
    i = t + 3;
  for (; i < e.length - 2;) {
    let t = e[i];
    if ('"' === t && !r) {
      ((r = true), i++);
      continue;
    }
    if ('"' === t && r) {
      ((r = false), i++);
      continue;
    }
    if (r) {
      i++;
      continue;
    }
    if (((" do " === e.slice(i, i + 4) || " do" === e.slice(i, i + 3)) && n++, "end" === e.slice(i, i + 3))) {
      if (0 === n) return i;
      n--;
    }
    i++;
  }
  return e.length - 3;
}

function rM(e: any, t: any) {
  let n = [];
  for (let r of (n.push(`(() => { const __s = ${rk(e)};`), t)) {
    let { test: e, bindings: t } = rS(r.pat, "__s"),
      i = t.join(" "),
      s = rk(r.body.trim());
    "true" === e ? n.push(`  { ${i} return ${s}; }`) : n.push(`  if (${e}) { ${i} return ${s}; }`);
  }
  return (n.push('  throw new Error("no case match"); })()'), n.join("\n"));
}

function rA(e: any) {
  let t = ["(() => {"];
  for (let n of e)
    "true" === n.cond ? t.push(`  return ${rk(n.body)};`) : t.push(`  if (${rk(n.cond)}) return ${rk(n.body)};`);
  return (t.push('  throw new Error("no cond match"); })()'), t.join("\n"));
}

function rT(e: any, t: any) {
  let n = rx(e),
    r = [],
    i = [];
  for (let e of n) {
    let t = e.trim(),
      n = t.match(/^(\w+)\s*<-\s*(.+)$/);
    n
      ? r.push({
          variable: n[1],
          source: n[2],
        })
      : i.push(t);
  }
  let s = "",
    a = r.length;
  for (let e = 0; e < a; e++) {
    let t = r[e],
      n = e === a - 1 ? "map" : "flatMap",
      i = e > 0 ? "return " : "";
    s += `${i}__enumToList(${rk(t.source)}).${n}(function(${t.variable}) { `;
  }
  if (i.length > 0) {
    let e = i.map((e) => rk(e)).join(" && ");
    s += `if (!(${e})) return ${a > 1 ? "[]" : "undefined"}; `;
  }
  s += `return ${rk(t)};`;
  for (let e = 0; e < a; e++) s += " })";
  return (i.length > 0 && 1 === a && (s += ".filter(function(x) { return x !== undefined; })"), s);
}

function rD(e: any, t: any) {
  let n = [],
    r = 0,
    i = e[t].trim();
  if (!(/ do$/.test(i) || i.endsWith(" do")))
    return {
      bodyLines: [],
      next: t + 1,
    };
  r = 1;
  let s = t + 1;
  for (; s < e.length;) {
    var a;
    let t = e[s].trim();
    if (!t) {
      (n.push(""), s++);
      continue;
    }
    if (
      (r +=
        (function (e) {
          let t = 0;
          return (/ do$/.test(e) && t++, t);
        })(t) - ("end" === (a = t) || a.startsWith("end ") ? 1 : 0)) <= 0
    ) {
      s++;
      break;
    }
    (n.push(e[s]), s++);
  }
  return {
    bodyLines: n,
    next: s,
  };
}

function rX(e: any) {
  return e.trim()
    ? rx(e)
        .map((e) => {
          let t = e.trim(),
            n = t.indexOf(" \\\\ ");
          if (-1 !== n) {
            let e = t.slice(0, n).trim(),
              r = rk(t.slice(n + 4).trim());
            return `${e} = ${r}`;
          }
          return t;
        })
        .join(", ")
    : "";
}

function rj(e: any): any {
  let t = [],
    n = 0;
  for (; n < e.length;) {
    let r = e[n],
      i = r.trim(),
      s = r.match(/^(\s*)/)?.[1] ?? "";
    if (!i) {
      n++;
      continue;
    }
    let a = i.match(/^case\s+(.+)\s+do$/);
    if (a) {
      let r = a[1],
        i = rO(e, n + 1),
        o = rz(e, n);
      (t.push(s + rM(r, i)), (n = o));
      continue;
    }
    let o = i.match(/^(\w+)\s*=\s*case\s+(.+)\s+do$/);
    if (o) {
      let [, r, i] = o,
        a = rO(e, n + 1),
        l = rz(e, n);
      (t.push(s + `const ${r} = ${rM(i, a)};`), (n = l));
      continue;
    }
    if ("cond do" === i) {
      let r = rB(e, n + 1),
        i = rz(e, n);
      (t.push(s + rA(r)), (n = i));
      continue;
    }
    let l = i.match(/^(\w+)\s*=\s*cond\s+do$/);
    if (l) {
      let r = rB(e, n + 1),
        i = rz(e, n);
      (t.push(s + `const ${l[1]} = ${rA(r)};`), (n = i));
      continue;
    }
    let u = i.match(/^if\s+(.+)\s+do$/);
    if (u) {
      let r = u[1],
        { thenLines: i, elseLines: a, afterEnd: o } = rP(e, n),
        l: any = rj(i),
        c: any = a.length > 0 ? rj(a) : "";
      (t.push(
        s +
          `if (${rk(r)}) {
${l}
${s}}`,
      ),
        c &&
          t.push(` else {
${c}
${s}}`),
        (n = o));
      continue;
    }
    let c = i.match(/^if\s+(.+),\s*do:\s*(.+?)(?:,\s*else:\s*(.+))?$/);
    if (c) {
      let [, e, r, i] = c;
      (i ? t.push(s + `(${rk(e)} ? ${rk(r)} : ${rk(i)})`) : t.push(s + `if (${rk(e)}) { ${rk(r)}; }`), n++);
      continue;
    }
    let f = i.match(/^([{[].+?)\s*=\s*(.+)$/);
    if (f && ("{" === i[0] || "[" === i[0])) {
      let [, e, r] = f,
        i = rk(r),
        a = rS(e, "__pm");
      (t.push(s + `const __pm = ${i}; ${a.bindings.join(" ")}`), n++);
      continue;
    }
    let d = i.match(/^([a-z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (d && !["if", "case", "cond", "def", "defmodule", "do", "end"].includes(d[1])) {
      (t.push(s + `const ${d[1]} = ${rk(d[2])};`), n++);
      continue;
    }
    if (i.startsWith("return ")) {
      (t.push(s + `return ${rk(i.slice(7))};`), n++);
      continue;
    }
    if (i.startsWith("IO.puts(") || i.startsWith("IO.inspect(")) {
      (t.push(s + rk(i) + ";"), n++);
      continue;
    }
    (t.push(s + `return ${rk(i)};`), n++);
  }
  return t.join("\n");
}

function rO(e: any, t: any) {
  let n = [],
    r = t;
  for (; r < e.length;) {
    let t = e[r].trim();
    if ("end" === t || t.startsWith("end ")) break;
    if (!t) {
      r++;
      continue;
    }
    let i = t.indexOf(" -> ");
    if (-1 !== i) {
      let e = t.slice(0, i).trim(),
        r = t.slice(i + 4).trim();
      n.push({
        pat: e,
        body: r,
      });
    }
    r++;
  }
  return n;
}

function rB(e: any, t: any) {
  let n = [],
    r = t;
  for (; r < e.length;) {
    let t = e[r].trim();
    if ("end" === t || t.startsWith("end ")) break;
    if (!t) {
      r++;
      continue;
    }
    let i = t.indexOf(" -> ");
    (-1 !== i &&
      n.push({
        cond: t.slice(0, i).trim(),
        body: t.slice(i + 4).trim(),
      }),
      r++);
  }
  return n;
}

function rP(e: any, t: any) {
  let n = [],
    r = [],
    i = 1,
    s = false,
    a = t + 1;
  for (; a < e.length;) {
    let t = e[a].trim();
    if (((/ do$/.test(t) || "do" === t) && i++, ("end" === t || t.startsWith("end ")) && 0 == --i)) {
      a++;
      break;
    }
    if (1 === i && "else" === t) {
      ((s = true), a++);
      continue;
    }
    (s ? r.push(e[a]) : n.push(e[a]), a++);
  }
  return {
    thenLines: n,
    elseLines: r,
    afterEnd: a,
  };
}

function rz(e: any, t: any) {
  let n = 0;
  for (let r = t; r < e.length; r++) {
    let t = e[r].trim();
    if (((/ do$/.test(t) || "do" === t) && n++, ("end" === t || t.startsWith("end ")) && 0 == --n)) return r + 1;
  }
  return e.length;
}

let rU = 0;

async function rW(e: any) {
  try {
    let t = (function (e) {
      rU = 0;
      let t = (e = (function (e) {
          let t = e.split("\n"),
            n = [],
            r = 0;
          for (; r < t.length;) {
            let e = t[r];
            for (; r + 1 < t.length && t[r + 1].trim().startsWith("|>");)
              ((e = e.trimEnd() + " " + t[r + 1].trim()), r++);
            (n.push(e), r++);
          }
          return n.join("\n");
        })((e = rv(e)))).split("\n"),
        n = [rw],
        r = 0;
      for (; r < t.length;) {
        let e = t[r].trim();
        if (!e) {
          r++;
          continue;
        }
        if (/^defmodule\s+\w+\s+do$/.test(e)) {
          let { code: e, next: i } = (function (e, t) {
            let n = e[t].trim().match(/^defmodule\s+(\w+)\s+do$/);
            if (!n)
              return {
                code: "// unhandled defmodule",
                next: t + 1,
              };
            let r = n[1],
              i = 1,
              s = t + 1,
              a = [];
            for (; s < e.length && i > 0;) {
              let t = e[s].trim();
              ((/ do$/.test(t) || "do" === t) && i++,
                ("end" === t || t.startsWith("end ")) && i--,
                i > 0 && a.push(e[s]),
                s++);
            }
            let o = new Map(),
              l = [],
              u = 0;
            for (; u < a.length;) {
              let e: any = a[u].trim(),
                t: any = e.match(/^def\s+(\w+)\s*\(([^)]*)\)\s+do$/);
              if (t) {
                let [, e, n]: any = t,
                  { bodyLines: r, next: i } = rD(a, u),
                  s = rj(r);
                (o.has(e) || (o.set(e, []), l.push(e)),
                  o.get(e).push({
                    params: n,
                    body: s,
                    isInline: false,
                  }),
                  (u = i));
                continue;
              }
              let n: any = e.match(/^def\s+(\w+)\s*\(([^)]*)\),\s*do:\s*(.+)$/);
              if (n) {
                let [, e, t, r]: any = n;
                (o.has(e) || (o.set(e, []), l.push(e)),
                  o.get(e).push({
                    params: t,
                    body: `return ${rk(r)};`,
                    isInline: true,
                  }),
                  u++);
                continue;
              }
              u++;
            }
            let c = [];
            for (let e of l) {
              var f, d;
              let t = o.get(e);
              if (
                1 !== t.length ||
                ((f = t[0].params).trim() &&
                  rx(f).some((e) => {
                    let t = e.trim();
                    return (
                      t.startsWith(":") ||
                      t.startsWith("{") ||
                      t.startsWith("[") ||
                      /^-?\d/.test(t) ||
                      "_" === t ||
                      "true" === t ||
                      "false" === t ||
                      "nil" === t
                    );
                  }))
              ) {
                Array.from(
                  {
                    length: ((d = t), Math.max(...d.map((e: any) => rx(e.params).length))),
                  },
                  (e, t) => `__a${t}`,
                ).join(", ");
                let n = [`function ${e}(...__args) {`];
                for (let e of t) {
                  let t = rx(e.params),
                    r = [],
                    i = [];
                  for (let e = 0; e < t.length; e++) {
                    let n = rS(t[e].trim(), `__args[${e}]`);
                    ("true" !== n.test && r.push(n.test), i.push(...n.bindings));
                  }
                  let s = r.length > 0 ? r.join(" && ") : "true";
                  n.push(`  if (${s}) { ${i.join(" ")} ${e.body} }`);
                }
                (n.push(`  throw new Error("no match for ${e}");`), n.push("}"), c.push(n.join("\n")));
              } else {
                let n = rX(t[0].params);
                c.push(`function ${e}(${n}) {
${t[0].body}
}`);
              }
            }
            return {
              code: `const ${r} = (() => {
${c.join("\n")}
return { ${l.join(", ")} };
})();`,
              next: s,
            };
          })(t, r);
          (n.push(e), (r = i));
          continue;
        }
        let i = e.match(/^def\s+(\w+)\s*\(([^)]*)\)\s+do$/);
        if (i) {
          let [, e, s] = i,
            { bodyLines: a, next: o } = rD(t, r),
            l = rj(a),
            u = rX(s);
          (n.push(`function ${e}(${u}) {
${l}
}`),
            (r = o));
          continue;
        }
        let s = e.match(/^def\s+(\w+)\s*\(([^)]*)\),\s*do:\s*(.+)$/);
        if (s) {
          let [, e, t, i] = s,
            a = rX(t);
          (n.push(`function ${e}(${a}) { return ${rk(i)}; }`), r++);
          continue;
        }
        let a = e.match(/^case\s+(.+)\s+do$/);
        if (a) {
          let e = a[1],
            i = rO(t, r + 1),
            s = rz(t, r);
          (n.push(rM(e, i) + ";"), (r = s));
          continue;
        }
        if ("cond do" === e) {
          let e = rB(t, r + 1),
            i = rz(t, r);
          (n.push(rA(e) + ";"), (r = i));
          continue;
        }
        let o = e.match(/^if\s+(.+)\s+do$/);
        if (o) {
          let e = o[1],
            { thenLines: i, elseLines: s, afterEnd: a } = rP(t, r),
            l = rj(i),
            u = s.length > 0 ? rj(s) : "";
          (n.push(`if (${rk(e)}) {
${l}
}`),
            u &&
              n.push(`else {
${u}
}`),
            (r = a));
          continue;
        }
        let l = e.match(/^if\s+(.+),\s*do:\s*(.+?)(?:,\s*else:\s*(.+))?$/);
        if (l) {
          let [, e, t, i] = l;
          (i ? n.push(`(${rk(e)} ? ${rk(t)} : ${rk(i)});`) : n.push(`if (${rk(e)}) { ${rk(t)}; }`), r++);
          continue;
        }
        let u = e.match(/^([a-z_]\w*)\s*=\s*case\s+(.+)\s+do$/);
        if (u) {
          let [, e, i] = u,
            s = rO(t, r + 1),
            a = rz(t, r);
          (n.push(`const ${e} = ${rM(i, s)};`), (r = a));
          continue;
        }
        let c = e.match(/^([a-z_]\w*)\s*=\s*cond\s+do$/);
        if (c) {
          let e = c[1],
            i = rB(t, r + 1),
            s = rz(t, r);
          (n.push(`const ${e} = ${rA(i)};`), (r = s));
          continue;
        }
        let f = e.match(/^([a-z_]\w*)\s*=\s*if\s+(.+)\s+do$/);
        if (f) {
          let [, e, i] = f,
            { thenLines: s, elseLines: a, afterEnd: o } = rP(t, r),
            l = rj(s),
            u = a.length > 0 ? rj(a) : "return null;";
          (n.push(`const ${e} = (() => { if (${rk(i)}) {
${l}
} else {
${u}
} })();`),
            (r = o));
          continue;
        }
        let d = e.match(/^for\s+(.+),\s*do:\s*(.+)$/);
        if (d) {
          let e = rT(d[1], d[2]);
          (n.push(e + ";"), r++);
          continue;
        }
        let h = e.match(/^for\s+(.+)\s+do$/);
        if (h) {
          let { bodyLines: e, next: i } = rD(t, r),
            s = e
              .map((e) => e.trim())
              .filter(Boolean)
              .join("\n"),
            a = rT(h[1], s);
          (n.push(a + ";"), (r = i));
          continue;
        }
        let p = e.match(/^([a-z_]\w*)\s*=\s*for\s+(.+),\s*do:\s*(.+)$/);
        if (p) {
          let [, e, t, i] = p,
            s = rT(t, i);
          (n.push(`const ${e} = ${s};`), r++);
          continue;
        }
        let m = e.match(/^([a-z_]\w*)\s*=\s*for\s+(.+)\s+do$/);
        if (m) {
          let [, e, i] = m,
            { bodyLines: s, next: a } = rD(t, r),
            o = rT(
              i,
              s
                .map((e) => e.trim())
                .filter(Boolean)
                .join("\n"),
            );
          (n.push(`const ${e} = ${o};`), (r = a));
          continue;
        }
        let g = e.match(/^([{[].+?)\s*=\s*(.+)$/);
        if (g && ("{" === e[0] || "[" === e[0])) {
          let [, e, t] = g,
            i = rk(t),
            s = `__pm${rU++}`,
            a = rS(e, s);
          (n.push(`const ${s} = ${i}; ${a.bindings.join(" ")}`), r++);
          continue;
        }
        let b = e.match(/^([a-z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
        if (b && !["if", "case", "cond", "def", "defmodule"].includes(b[1])) {
          (n.push(`const ${b[1]} = ${rk(b[2])};`), r++);
          continue;
        }
        if (e.startsWith("IO.puts(") || e.startsWith("IO.inspect(")) {
          (n.push(rk(e) + ";"), r++);
          continue;
        }
        (n.push(rk(e) + ";"), r++);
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

async function rF(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = (e = rv(e)).split("\n"),
          n = [],
          r = 0;
        for (; r < t.length;) {
          let e = t[r].trim();
          if (/^defmodule\s+\w+\s+do$/.test(e)) {
            n.push(t[r]);
            let e = 1;
            for (r++; r < t.length && e > 0;) {
              let i = t[r].trim();
              ((/ do$/.test(i) || "do" === i) && e++, ("end" === i || i.startsWith("end ")) && e--, n.push(t[r]), r++);
            }
            continue;
          }
          if (/^def\s+\w+/.test(e)) {
            if ((n.push(t[r]), / do$/.test(e))) {
              let e = 1;
              for (r++; r < t.length && e > 0;) {
                let i = t[r].trim();
                ((/ do$/.test(i) || "do" === i) && e++,
                  ("end" === i || i.startsWith("end ")) && e--,
                  n.push(t[r]),
                  r++);
              }
            } else r++;
            continue;
          }
          r++;
        }
        return n.join("\n");
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await rW(t),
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

export const elixirRunner: Runner = {
  init: ry,
  isReady: function () {
    return rb;
  },
  run: rW,
  runTests: rF,
};
