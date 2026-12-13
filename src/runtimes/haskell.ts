/**
 * haskell runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let tg = false;

async function tb() {
  tg = true;
}

// Multi-argument prelude functions that get wrapped with __auto so they
// support partial application (e.g. `map toUpper`, `filter (> 2)`).
const CURRIED_PRELUDE_FUNCTIONS = [
  "map",
  "filter",
  "foldl",
  "foldl_q",
  "foldl1",
  "foldr",
  "foldr1",
  "scanl",
  "scanr",
  "take",
  "drop",
  "takeWhile",
  "dropWhile",
  "zip",
  "zip3",
  "zipWith",
  "zipWith3",
  "concatMap",
  "elem",
  "notElem",
  "maximumBy",
  "minimumBy",
  "replicate",
  "splitAt",
  "span",
  "break_",
  "partition",
  "div",
  "mod",
  "quot",
  "rem",
  "divMod",
  "quotRem",
  "gcd",
  "lcm",
  "subtract",
  "logBase",
  "all",
  "any",
  "const_",
  "until",
  "fromMaybe",
  "maybe",
  "mapMaybe",
  "fmap",
  "compare",
  "comparing",
  "max",
  "min",
  "intersperse",
  "intercalate",
  "sortBy",
  "sortOn",
  "groupBy",
  "isPrefixOf",
  "isSuffixOf",
  "isInfixOf",
  "find",
  "findIndex",
  "elemIndex",
  "lookup",
  "iterate",
  "mapM_",
  "forM_",
  "mapM",
  "forM",
  "flip",
  "Just",
  "uncurry",
  "curry",
  "__compose",
];

// FIX(haskell): the prelude was extended: strings behave like lists of chars,
// Doubles are boxed Numbers (so `show` prints "5.0"), (==) is structural,
// functions support partial application, and Data.Char/Data.List helpers exist.
let ty = `
const __output = [];
function __str(s) { return Array.isArray(s) ? s.join("") : String(s === undefined ? "" : s); }
function putStrLn(s) { __output.push(__str(s) + "\\n"); }
function putStr(s) { __output.push(__str(s)); }
function print(v) { __output.push(__show(v) + "\\n"); }

// ---- partial application -------------------------------------------------
// Wraps an n-ary JS function so it can be called with fewer arguments
// (returns a function waiting for the rest) or more (applies the result).
function __auto(f) {
  if (typeof f !== "function" || f.__auto || f.length === 0) return f;
  const arity = f.length;
  const wrapped = function (...args) {
    if (args.length === arity) return f.apply(null, args);
    if (args.length < arity) {
      const partial = (...more) => wrapped(...args, ...more);
      partial.__auto = true;
      return partial;
    }
    const result = f.apply(null, args.slice(0, arity));
    return result(...args.slice(arity));
  };
  wrapped.__auto = true;
  return wrapped;
}
// Runs a zero-argument IO action defined at top level (e.g. "greet = do ...").
function __runIO(v) { return typeof v === "function" && v.__io ? v() : v; }

// ---- numbers: Doubles are boxed Number objects, Ints are primitives -------
function __double(x) { return new Number(x); }
function __isDouble(x) { return x instanceof Number; }
function __num(r, a, b) { return __isDouble(a) || __isDouble(b) ? __double(r) : r; }
function __add(a, b) { return __num(a + b, a, b); }
function __sub(a, b) { return __num(a - b, a, b); }
function __mul(a, b) { return __num(a * b, a, b); }
function __fdiv(a, b) { return __double(a / b); }
function __pow(a, b) { return __num(a ** b, a, b); }
function __showDouble(x) {
  if (Number.isNaN(x)) return "NaN";
  if (!Number.isFinite(x)) return x > 0 ? "Infinity" : "-Infinity";
  const a = Math.abs(x);
  if (a !== 0 && (a < 0.1 || a >= 1e7)) {
    let [m, e] = x.toExponential().split("e");
    if (!m.includes(".")) m += ".0";
    return m + "e" + (e.startsWith("+") ? e.slice(1) : e);
  }
  let s = String(x);
  if (!s.includes(".")) s += ".0";
  return s;
}

// ---- show ----------------------------------------------------------------
function __show(v) {
  if (v === null || v === undefined) return "Nothing";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (__isDouble(v)) return __showDouble(v.valueOf());
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : __showDouble(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(__show).join(",") + "]";
  if (typeof v === "function") return "<function>";
  if (v.__type === "Just") return "Just " + __showArg(v.value);
  if (v.__type === "Tuple") return "(" + v.values.map(__show).join(",") + ")";
  if (v.__type === "Unit") return "()";
  if (v.__type !== undefined) return v.__type;
  return String(v);
}
// show for a constructor argument: parenthesize negatives and applications.
function __showArg(v) {
  const s = __show(v);
  return /^-/.test(s) || (v && v.__type === "Just") ? "(" + s + ")" : s;
}
function show(v) { return __show(v); }

// ---- equality and ordering ------------------------------------------------
function __eq(a, b) {
  if (a === b) return true;
  if (__isDouble(a) || __isDouble(b) || typeof a === "number") return Number(a) === Number(b);
  if (typeof a === "string" && Array.isArray(b)) return a === b.join("");
  if (Array.isArray(a) && typeof b === "string") return a.join("") === b;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => __eq(x, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object") {
    if (a.__type !== b.__type) return false;
    if ("value" in a) return __eq(a.value, b.value);
    if (a.values) return __eq(a.values, b.values);
    return true;
  }
  return false;
}
const LT = {__type:"LT"}, EQ = {__type:"EQ"}, GT = {__type:"GT"};
const __ctorOrder = {Nothing: 0, Just: 1, LT: 0, EQ: 1, GT: 2};
function __compare(a, b) {
  if (__isDouble(a) || __isDouble(b) || typeof a === "number" || typeof a === "boolean") return Number(a) < Number(b) ? -1 : Number(a) > Number(b) ? 1 : 0;
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  if ((Array.isArray(a) || typeof a === "string") && (Array.isArray(b) || typeof b === "string")) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = __compare(a[i], b[i]); if (c) return c; }
    return a.length - b.length < 0 ? -1 : a.length > b.length ? 1 : 0;
  }
  if (a && b && a.__type === "Tuple") return __compare(a.values, b.values);
  if (a && b && a.__type !== undefined) {
    if (a.__type !== b.__type) return (__ctorOrder[a.__type] ?? 0) - (__ctorOrder[b.__type] ?? 0) < 0 ? -1 : 1;
    return "value" in a ? __compare(a.value, b.value) : 0;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}
function compare(a, b) { const c = __compare(a, b); return c < 0 ? LT : c > 0 ? GT : EQ; }
function __ordToNum(o) { return o === LT || (o && o.__type === "LT") ? -1 : o === GT || (o && o.__type === "GT") ? 1 : 0; }
function comparing(f, a, b) { return compare(f(a), f(b)); }
function max(a, b) { return __compare(a, b) >= 0 ? a : b; }
function min(a, b) { return __compare(a, b) <= 0 ? a : b; }

// ---- lists (JS strings are treated as lists of chars) ----------------------
function __list(xs) { return typeof xs === "string" ? Array.from(xs) : xs; }
function __like(r, xs) { return typeof xs === "string" ? r.join("") : r; }
function __isCharList(r) { return r.every(c => typeof c === "string" && c.length === 1); }
function __append(a, b) {
  if (typeof a === "string" && typeof b === "string") return a + b;
  if (typeof a === "string") return a + __str(b);
  if (typeof b === "string") return __str(a) + b;
  return a.concat(b);
}
function __cons(x, xs) { return typeof xs === "string" && typeof x === "string" ? x + xs : [x, ...__list(xs)]; }
function __index(xs, n) { if (n < 0 || n >= xs.length) throw new Error("Prelude.!!: index too large"); return xs[n]; }
function __range(a, b, step) {
  if (typeof a === "string") return __range(a.charCodeAt(0), b.charCodeAt(0), step).map(c => String.fromCharCode(c));
  step = step || 1;
  const arr = [];
  if (step > 0) { for (let i = a; i <= b; i += step) arr.push(i); }
  else { for (let i = a; i >= b; i += step) arr.push(i); }
  return arr;
}
function __rangeFrom(a, step) {
  // infinite list — we cap at 1000 for safety
  step = step || 1;
  const arr = [];
  for (let i = 0; i < 1000; i++) arr.push(a + i * step);
  return arr;
}
function head(xs) { if (!xs.length) throw new Error("Prelude.head: empty list"); return xs[0]; }
function tail(xs) { if (!xs.length) throw new Error("Prelude.tail: empty list"); return xs.slice(1); }
function last(xs) { if (!xs.length) throw new Error("Prelude.last: empty list"); return xs[xs.length - 1]; }
function init(xs) { return xs.slice(0, -1); }
function length(xs) { return xs.length; }
function null_(xs) { return xs.length === 0; }
function reverse(xs) { return __like(__list(xs).slice().reverse(), xs); }
function map(f, xs) { const r = __list(xs).map(x => f(x)); return typeof xs === "string" && __isCharList(r) ? r.join("") : r; }
function filter(f, xs) { return __like(__list(xs).filter(x => f(x)), xs); }
function foldl(f, z, xs) { return __list(xs).reduce((acc, x) => f(acc, x), z); }
function foldl_q(f, z, xs) { return foldl(f, z, xs); }
function foldl1(f, xs) { return __list(xs).reduce((acc, x) => f(acc, x)); }
function foldr(f, z, xs) { return __list(xs).reduceRight((acc, x) => f(x, acc), z); }
function foldr1(f, xs) { return __list(xs).reduceRight((acc, x) => f(x, acc)); }
function scanl(f, z, xs) { const r = [z]; for (const x of __list(xs)) r.push(f(r[r.length - 1], x)); return r; }
function scanr(f, z, xs) { const r = [z]; for (const x of __list(xs).slice().reverse()) r.unshift(f(x, r[0])); return r; }
function sum(xs) { xs = __list(xs); const r = xs.reduce((a, b) => a + b, 0); return xs.some(__isDouble) ? __double(r) : r; }
function product(xs) { xs = __list(xs); const r = xs.reduce((a, b) => a * b, 1); return xs.some(__isDouble) ? __double(r) : r; }
function take(n, xs) { return xs.slice(0, Math.max(0, n)); }
function drop(n, xs) { return xs.slice(Math.max(0, n)); }
function takeWhile(f, xs) { const l = __list(xs); const i = l.findIndex(x => !f(x)); return __like(i === -1 ? l : l.slice(0, i), xs); }
function dropWhile(f, xs) { const l = __list(xs); const i = l.findIndex(x => !f(x)); return __like(i === -1 ? [] : l.slice(i), xs); }
function zip(xs, ys) { const n = Math.min(xs.length, ys.length); return Array.from({length: n}, (_, i) => ({__type:"Tuple",values:[xs[i],ys[i]]})); }
function zip3(xs, ys, zs) { const n = Math.min(xs.length, ys.length, zs.length); return Array.from({length: n}, (_, i) => ({__type:"Tuple",values:[xs[i],ys[i],zs[i]]})); }
function unzip(ps) { return {__type:"Tuple",values:[ps.map(p => p.values[0]), ps.map(p => p.values[1])]}; }
function zipWith(f, xs, ys) { const n = Math.min(xs.length, ys.length); return Array.from({length: n}, (_, i) => f(xs[i], ys[i])); }
function zipWith3(f, xs, ys, zs) { const n = Math.min(xs.length, ys.length, zs.length); return Array.from({length: n}, (_, i) => f(xs[i], ys[i], zs[i])); }
function concat(xss) { return xss.reduce((a, b) => __append(a, b), xss.length && typeof xss[0] === "string" ? "" : []); }
function concatMap(f, xs) { return concat(__list(xs).map(x => f(x))); }
function elem(x, xs) { return __list(xs).some(y => __eq(x, y)); }
function notElem(x, xs) { return !elem(x, xs); }
function maximum(xs) { xs = __list(xs); if (!xs.length) throw new Error("Prelude.maximum: empty list"); return xs.reduce((a, b) => __compare(b, a) > 0 ? b : a); }
function minimum(xs) { xs = __list(xs); if (!xs.length) throw new Error("Prelude.minimum: empty list"); return xs.reduce((a, b) => __compare(b, a) < 0 ? b : a); }
function maximumBy(f, xs) { return __list(xs).reduce((a, b) => __ordToNum(f(b, a)) >= 0 ? b : a); }
function minimumBy(f, xs) { return __list(xs).reduce((a, b) => __ordToNum(f(b, a)) < 0 ? b : a); }
function replicate(n, x) { return Array.from({length: Math.max(0, n)}, () => x); }
function splitAt(n, xs) { return {__type:"Tuple",values:[xs.slice(0,n),xs.slice(n)]}; }
function span(f, xs) { const l = __list(xs); const i = l.findIndex(x => !f(x)); const p = i === -1 ? l : l.slice(0, i); const q = i === -1 ? [] : l.slice(i); return {__type:"Tuple",values:[__like(p, xs),__like(q, xs)]}; }
function break_(f, xs) { return span(x => !f(x), xs); }
function partition(f, xs) { const l = __list(xs); return {__type:"Tuple",values:[__like(l.filter(x => f(x)), xs), __like(l.filter(x => !f(x)), xs)]}; }
function words(s) { return s.trim().split(/\\s+/).filter(x => x.length > 0); }
function unwords(ws) { return ws.map(__str).join(" "); }
function lines(s) { if (s === "") return []; const r = s.split("\\n"); if (r[r.length - 1] === "") r.pop(); return r; }
function unlines(ls) { return ls.map(l => __str(l) + "\\n").join(""); }
function div(a, b) { return Math.floor(a / b); }
function mod(a, b) { return ((a % b) + b) % b; }
function quot(a, b) { return Math.trunc(a / b); }
function rem(a, b) { return a % b; }
function divMod(a, b) { return {__type:"Tuple",values:[div(a, b), mod(a, b)]}; }
function quotRem(a, b) { return {__type:"Tuple",values:[quot(a, b), rem(a, b)]}; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function lcm(a, b) { return a === 0 || b === 0 ? 0 : Math.abs((a / gcd(a, b)) * b); }
function subtract(a, b) { return __sub(b, a); }
function abs(x) { return __isDouble(x) ? __double(Math.abs(x)) : Math.abs(x); }
function signum(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
function negate(x) { return __isDouble(x) ? __double(-x) : -x; }
function even(x) { return x % 2 === 0; }
function odd(x) { return x % 2 !== 0; }
function fromIntegral(x) { return x; }
function realToFrac(x) { return __double(Number(x)); }
function toInteger(x) { return Math.trunc(x); }
function fromInteger(x) { return x; }
function floor(x) { return Math.floor(x); }
function ceiling(x) { return Math.ceil(x); }
function round(x) { const f = Math.floor(x), d = x - f; return d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f; }
function truncate(x) { return Math.trunc(x); }
function sqrt(x) { return __double(Math.sqrt(x)); }
function exp(x) { return __double(Math.exp(x)); }
function log(x) { return __double(Math.log(x)); }
function logBase(b, x) { return __double(Math.log(x) / Math.log(b)); }
function sin(x) { return __double(Math.sin(x)); }
function cos(x) { return __double(Math.cos(x)); }
function tan(x) { return __double(Math.tan(x)); }
const pi = __double(Math.PI);
function not(b) { return !b; }
function __and(a, b) { return a && b; }
function __or(a, b) { return a || b; }
function all(f, xs) { return __list(xs).every(x => f(x)); }
function any(f, xs) { return __list(xs).some(x => f(x)); }
function flip(f) { return __auto((a, b) => f(b, a)); }
function const_(a, _) { return a; }
function id(x) { return x; }
function __compose(f, g) { return (x) => f(g(x)); }
function until(p, f, x) { while (!p(x)) x = f(x); return x; }
function Just(x) { return {__type:"Just", value:x}; }
const Nothing = {__type:"Nothing"};
const __unit = {__type:"Unit"};
function fromMaybe(def, m) { return m && m.__type === "Just" ? m.value : def; }
function isJust(m) { return !!m && m.__type === "Just"; }
function isNothing(m) { return !m || m.__type === "Nothing"; }
function fromJust(m) { if (!m || m.__type !== "Just") throw new Error("fromJust: Nothing"); return m.value; }
function maybe(def, f, m) { return m && m.__type === "Just" ? f(m.value) : def; }
function mapMaybe(f, xs) { return __list(xs).map(x => f(x)).filter(m => m && m.__type === "Just").map(m => m.value); }
function catMaybes(xs) { return xs.filter(m => m && m.__type === "Just").map(m => m.value); }
function fmap(f, m) {
  if (m && m.__type === "Just") return Just(f(m.value));
  if (m && m.__type === "Nothing") return Nothing;
  return map(f, m);
}
function __bind(m, f) {
  if (m && m.__type === "Nothing") return Nothing;
  if (m && m.__type === "Just") return f(m.value);
  if (Array.isArray(m)) return concatMap(f, m);
  return f(m);
}
function error(msg) { throw new Error(msg); }
function undefined_() { throw new Error("Prelude.undefined"); }
function __fst(t) { return t.values[0]; }
function __snd(t) { return t.values[1]; }
function fst(t) { return t.values[0]; }
function snd(t) { return t.values[1]; }
function curry(f) { return __auto((a, b) => f({__type:"Tuple",values:[a,b]})); }
function uncurry(f) { return (t) => f(t.values[0], t.values[1]); }
function __numToStr(n) { return String(n); }
function __strToNum(s) { return Number(s); }
function __chr(n) { return String.fromCharCode(n); }
function __ord(c) { return c.charCodeAt(0); }
function read(s) { const n = Number(s); return Number.isNaN(n) ? s : n; }
// Data.Char
function ord(c) { return c.charCodeAt(0); }
function chr(n) { return String.fromCharCode(n); }
function toUpper(c) { return c.toUpperCase(); }
function toLower(c) { return c.toLowerCase(); }
function isAlpha(c) { return /^[A-Za-z]$/.test(c); }
function isLetter(c) { return isAlpha(c); }
function isDigit(c) { return /^[0-9]$/.test(c); }
function isAlphaNum(c) { return /^[A-Za-z0-9]$/.test(c); }
function isSpace(c) { return /^\\s$/.test(c); }
function isUpper(c) { return /^[A-Z]$/.test(c); }
function isLower(c) { return /^[a-z]$/.test(c); }
function isPunctuation(c) { return /^[!-\\/:-@\\[-\`{-~]$/.test(c); }
function digitToInt(c) { return parseInt(c, 16); }
function intToDigit(n) { return n.toString(16); }
// Data.List
function intersperse(sep, xs) {
  const l = __list(xs);
  if (l.length === 0) return __like([], xs);
  const res = [l[0]];
  for (let i = 1; i < l.length; i++) { res.push(sep); res.push(l[i]); }
  return __like(res, xs);
}
function intercalate(sep, xss) { return concat(intersperse(sep, xss)); }
function nub(xs) { const r = []; for (const x of __list(xs)) if (!r.some(y => __eq(x, y))) r.push(x); return __like(r, xs); }
function sort(xs) { return __like(__list(xs).slice().sort(__compare), xs); }
function sortBy(f, xs) { return __like(__list(xs).slice().sort((a, b) => __ordToNum(f(a, b))), xs); }
function sortOn(f, xs) { return __like(__list(xs).slice().sort((a, b) => __compare(f(a), f(b))), xs); }
function groupBy(f, xs) {
  const l = __list(xs);
  if (!l.length) return [];
  const res = [[l[0]]];
  for (let i = 1; i < l.length; i++) {
    if (f(res[res.length-1][0], l[i])) res[res.length-1].push(l[i]);
    else res.push([l[i]]);
  }
  return typeof xs === "string" ? res.map(g => g.join("")) : res;
}
function group(xs) { return groupBy(__eq, xs); }
function isPrefixOf(a, b) { return __eq(__list(b).slice(0, a.length), a); }
function isSuffixOf(a, b) { return a.length === 0 || __eq(__list(b).slice(-a.length), a); }
function isInfixOf(a, b) { for (let i = 0; i + a.length <= b.length; i++) if (__eq(__list(b).slice(i, i + a.length), a)) return true; return false; }
function find(f, xs) { for (const x of __list(xs)) if (f(x)) return Just(x); return Nothing; }
function findIndex(f, xs) { const i = __list(xs).findIndex(x => f(x)); return i === -1 ? Nothing : Just(i); }
function elemIndex(x, xs) { return findIndex(y => __eq(x, y), xs); }
function transpose(xss) {
  if (!xss.length) return [];
  const len = Math.max(...xss.map(xs => xs.length));
  return Array.from({length: len}, (_, i) => xss.map(xs => xs[i]).filter(x => x !== undefined));
}
function lookup(k, pairs) {
  for (const p of pairs) {
    if (__eq(p.values[0], k)) return {__type:"Just", value:p.values[1]};
  }
  return Nothing;
}
function iterate(f, x) { const arr = [x]; for(let i=0;i<999;i++) arr.push(f(arr[arr.length-1])); return arr; }
function cycle(xs) { const arr=[]; for(let i=0;i<1000;i++) arr.push(xs[i%xs.length]); return arr; }
function and(xs) { return xs.every(Boolean); }
function or(xs) { return xs.some(Boolean); }
function succ(x) { return typeof x === "string" ? String.fromCharCode(x.charCodeAt(0) + 1) : x + 1; }
function pred(x) { return typeof x === "string" ? String.fromCharCode(x.charCodeAt(0) - 1) : x - 1; }
// IO helpers (actions run eagerly, in evaluation order)
function mapM_(f, xs) { for (const x of __list(xs)) __runIO(f(x)); return __unit; }
function forM_(xs, f) { return mapM_(f, xs); }
function mapM(f, xs) { return __list(xs).map(x => __runIO(f(x))); }
function forM(xs, f) { return mapM(f, xs); }
function sequence_(xs) { return __unit; }
function return_(x) { return x; }
function pure(x) { return x; }
function __showList(xs) {
  // if list of chars (single-char strings), show as string
  if (xs.every(x => typeof x === "string" && x.length === 1)) return JSON.stringify(xs.join(""));
  return "[" + xs.map(__show).join(",") + "]";
}
function __printf(fmt, ...args) {
  let i = 0;
  return fmt.replace(/%[sdif.0-9]+/g, (m) => {
    const v = args[i++];
    if (m === "%d" || m === "%i") return String(Math.trunc(v));
    if (m === "%s") return __str(v);
    if (m.includes("f")) {
      const places = parseInt((m.match(/\\.([0-9]+)f/) || [0,6])[1]);
      return Number(v).toFixed(places);
    }
    return String(v);
  });
}
function printf(fmt, ...args) { __output.push(__printf(fmt, ...args)); }
// Make the multi-argument prelude functions curried (partial application).
${CURRIED_PRELUDE_FUNCTIONS.map((name) => `${name} = __auto(${name});`).join("\n")}
`;

// ---------------------------------------------------------------------------
// FIX(haskell): lexical helpers shared by the translator. They skip string and
// char literals and track bracket depth, so operators/keywords inside nested
// expressions or literals are never mistaken for top-level ones.
// ---------------------------------------------------------------------------

const OPERATOR_CHARS = "!#$%&*+./<=>?@^|-~:\\";
const isOperatorChar = (c: string | undefined) => c !== undefined && OPERATOR_CHARS.includes(c);
const isIdentChar = (c: string | undefined) => c !== undefined && /[\w']/.test(c);
const indentOf = (line: string) => line.match(/^\s*/)![0].length;

/** Index just past the string literal that starts at `i` (a `"`). */
function skipStringLiteral(src: string, i: number): number {
  for (i++; i < src.length && src[i] !== '"'; i++) if (src[i] === "\\") i++;
  return i + 1;
}

/** If a char literal (`'a'`, `'\n'`) starts at `i`, the index just past it; otherwise -1. */
function charLiteralEnd(src: string, i: number): number {
  if (src[i] !== "'" || isIdentChar(src[i - 1])) return -1;
  if (src[i + 1] === "\\") {
    const close = src.indexOf("'", i + 3);
    return close === -1 ? -1 : close + 1;
  }
  return src[i + 2] === "'" ? i + 3 : -1;
}

/** Index of the bracket closing the `(` or `[` at `openAt`. */
function matchingBracketEnd(src: string, openAt: number): number {
  let depth = 0;
  for (let i = openAt; i < src.length;) {
    const c = src[i];
    if (c === '"') {
      i = skipStringLiteral(src, i);
      continue;
    }
    const charEnd = charLiteralEnd(src, i);
    if (charEnd !== -1) {
      i = charEnd;
      continue;
    }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  throw new Error(`Unbalanced brackets in: ${src}`);
}

/** True when `src` is a single bracketed group, e.g. `(a + b)` but not `(a) + (b)`. */
function wrapsWhole(src: string, open: "(" | "["): boolean {
  if (!src.startsWith(open)) return false;
  try {
    return matchingBracketEnd(src, 0) === src.length - 1;
  } catch {
    return false;
  }
}

/**
 * Walks `src` at bracket depth 0, outside literals, calling `visit` with each
 * operator run / identifier / single character. Stops when `visit` returns true.
 */
function scanTopLevel(src: string, visit: (token: string, index: number) => boolean | void): void {
  let depth = 0;
  for (let i = 0; i < src.length;) {
    const c = src[i];
    if (c === '"') {
      i = skipStringLiteral(src, i);
      continue;
    }
    const charEnd = charLiteralEnd(src, i);
    if (charEnd !== -1) {
      i = charEnd;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") {
      depth++;
      i++;
      continue;
    }
    if (c === ")" || c === "]" || c === "}") {
      depth--;
      i++;
      continue;
    }
    let end = i + 1;
    if (isOperatorChar(c)) while (end < src.length && isOperatorChar(src[end])) end++;
    else if (isIdentChar(c)) while (end < src.length && isIdentChar(src[end])) end++;
    if (depth === 0 && visit(src.slice(i, end), i)) return;
    i = end;
  }
}

/** Index of the first top-level standalone operator `op` (so `=` never matches `==`), or -1. */
function findTopLevelOperator(src: string, op: string): number {
  let found = -1;
  scanTopLevel(src, (token, index) => {
    if (token === op) {
      found = index;
      return true;
    }
  });
  return found;
}

/** Index of the first top-level occurrence of the keyword/identifier `word`, or -1. */
const findTopLevelWord = findTopLevelOperator;

/** Splits `src` on a top-level operator (e.g. guards on `|`). */
function splitTopLevelOperator(src: string, op: string): string[] {
  const parts: string[] = [];
  let start = 0;
  scanTopLevel(src, (token, index) => {
    if (token === op) {
      parts.push(src.slice(start, index));
      start = index + op.length;
    }
  });
  parts.push(src.slice(start));
  return parts;
}

/** Splits on a top-level `,` or `;`, dropping empty parts. */
function splitTopLevel(src: string, separator: "," | ";"): string[] {
  return splitTopLevelOperator(src, separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Splits on top-level whitespace: `f (x:xs) "a b"` -> [`f`, `(x:xs)`, `"a b"`]. */
function splitTopLevelWords(src: string): string[] {
  const words: string[] = [];
  let depth = 0,
    current = "";
  for (let i = 0; i < src.length;) {
    const c = src[i];
    if (c === '"' || charLiteralEnd(src, i) !== -1) {
      const end = c === '"' ? skipStringLiteral(src, i) : charLiteralEnd(src, i);
      current += src.slice(i, end);
      i = end;
      continue;
    }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    if (/\s/.test(c) && depth === 0) {
      if (current) words.push(current);
      current = "";
    } else current += c;
    i++;
  }
  if (current) words.push(current);
  return words;
}

/** Removes `-- line` and `{- block -}` comments (pragmas `{-# ... #-}` are kept). */
function stripComments(src: string): string {
  let out = "";
  for (let i = 0; i < src.length;) {
    const c = src[i];
    if (c === '"' || charLiteralEnd(src, i) !== -1) {
      const end = c === '"' ? skipStringLiteral(src, i) : charLiteralEnd(src, i);
      out += src.slice(i, end);
      i = end;
      continue;
    }
    if (src.startsWith("{-", i) && src[i + 2] !== "#") {
      let depth = 1;
      for (i += 2; i < src.length && depth > 0;) {
        if (src.startsWith("{-", i)) (depth++, (i += 2));
        else if (src.startsWith("-}", i)) (depth--, (i += 2));
        else (src[i] === "\n" && (out += "\n"), i++);
      }
      continue;
    }
    if (src.startsWith("--", i) && !isOperatorChar(src[i - 1])) {
      let end = i;
      while (src[end] === "-") end++;
      if (!isOperatorChar(src[end])) {
        while (i < src.length && src[i] !== "\n") i++;
        continue;
      }
    }
    if (isIdentChar(c)) {
      let end = i;
      while (end < src.length && isIdentChar(src[end])) end++;
      out += src.slice(i, end);
      i = end;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/**
 * Splits a layout block (the text after `of`, `let`, `where`) into its items.
 * Lines indented deeper than the items continue the previous item. The first
 * line may sit on the keyword's line, in which case its column is unknown and
 * the item column is taken from the following lines.
 */
function splitLayoutBlock(text: string, separator: "=" | "->"): string[] {
  const lines = text.split("\n");
  const firstLineInline = lines[0].trim() !== "";
  const following = lines.slice(1).filter((line) => line.trim());
  const startsItem = (line: string) => !/^\s*\|/.test(line) && findTopLevelOperator(line, separator) !== -1;
  const itemColumn = firstLineInline
    ? Math.min(Infinity, ...following.filter(startsItem).map(indentOf))
    : following.length
      ? indentOf(following[0])
      : 0;
  const items: string[] = [];
  for (const line of firstLineInline ? lines : lines.slice(1)) {
    if (!line.trim()) continue;
    const isNewItem = items.length === 0 || (indentOf(line) <= itemColumn && (!firstLineInline || startsItem(line)));
    if (isNewItem) items.push(line.trim());
    else items[items.length - 1] += "\n" + line;
  }
  return items.flatMap((item) => splitTopLevel(item, ";"));
}

// ---------------------------------------------------------------------------
// FIX(haskell): names, literals and patterns
// ---------------------------------------------------------------------------

const JS_RESERVED_WORDS = new Set(
  (
    "break case catch class const continue debugger default delete do else enum export extends false finally for " +
    "function if import in instanceof new null return super switch this throw true try typeof var void while with " +
    "yield let static implements interface package private protected public await arguments eval"
  ).split(" "),
);
/** Haskell names whose prelude implementation lives under another JS name. */
const PRELUDE_RENAMES: Record<string, string> = { null: "null_", const: "const_", break: "break_", return: "return_" };

/** Turns a Haskell identifier into a valid JS identifier (`foldl'` -> `foldl_q`). */
function jsName(name: string): string {
  if (PRELUDE_RENAMES[name]) return PRELUDE_RENAMES[name];
  const base = name.replace(/'/g, "_q");
  return JS_RESERVED_WORDS.has(base) ? `${base}_` : base;
}

function compileVariable(name: string): string {
  if (name === "otherwise") return "true";
  if (name === "undefined") return "undefined_()";
  return jsName(name);
}

function compileConstructor(name: string): string {
  if (name === "True") return "true";
  if (name === "False") return "false";
  return jsName(name);
}

function compileCharLiteral(text: string): string {
  const inner = text.slice(1, -1);
  if (inner === '"') return '"\\""';
  if (inner === "\\'") return `"'"`;
  return `"${inner}"`;
}

let uniqueNameCounter = 0;
const freshName = (prefix: string) => `${prefix}${uniqueNameCounter++}`;

/**
 * Compiles a pattern matched against the JS expression `access` into the
 * conditions that must hold (in order) and the `let` bindings it introduces.
 */
function compilePattern(pattern: string, access: string): { conditions: string[]; bindings: string[] } {
  const conditions: string[] = [],
    bindings: string[] = [];
  const visit = (pat: string, acc: string): void => {
    pat = pat.trim();
    if (pat === "_" || pat === "") return;
    if (pat.startsWith("~") || pat.startsWith("!")) return visit(pat.slice(1), acc);
    if (wrapsWhole(pat, "(")) {
      const parts = splitTopLevel(pat.slice(1, -1), ",");
      if (parts.length >= 2) parts.forEach((part, i) => visit(part, `${acc}.values[${i}]`));
      else visit(pat.slice(1, -1), acc);
      return;
    }
    const annotationAt = findTopLevelOperator(pat, "::");
    if (annotationAt !== -1) return visit(pat.slice(0, annotationAt), acc);
    const asPattern = pat.match(/^([a-z_][\w']*)@([\s\S]+)$/);
    if (asPattern) {
      bindings.push(`let ${jsName(asPattern[1])} = ${acc};`);
      return visit(asPattern[2], acc);
    }
    const consAt = findTopLevelOperator(pat, ":");
    if (consAt !== -1) {
      conditions.push(`${acc}.length > 0`);
      visit(pat.slice(0, consAt), `${acc}[0]`);
      visit(pat.slice(consAt + 1), `${acc}.slice(1)`);
      return;
    }
    if (wrapsWhole(pat, "[")) {
      const items = splitTopLevel(pat.slice(1, -1), ",");
      conditions.push(`${acc}.length === ${items.length}`);
      items.forEach((item, i) => visit(item, `${acc}[${i}]`));
      return;
    }
    if (/^-?\d+(\.\d+)?$/.test(pat) || pat.startsWith('"')) {
      conditions.push(`__eq(${acc}, ${pat})`);
      return;
    }
    if (charLiteralEnd(pat, 0) === pat.length) {
      conditions.push(`${acc} === ${compileCharLiteral(pat)}`);
      return;
    }
    if (pat === "True" || pat === "False") {
      conditions.push(`${acc} === ${pat === "True"}`);
      return;
    }
    const constructor = pat.match(/^([A-Z][\w']*)(\s[\s\S]*)?$/);
    if (constructor) {
      conditions.push(`${acc}.__type === "${constructor[1]}"`);
      const args = splitTopLevelWords(constructor[2] ?? "");
      if (constructor[1] === "Just") args.forEach((arg) => visit(arg, `${acc}.value`));
      else args.forEach((arg, i) => visit(arg, `${acc}.values[${i}]`));
      return;
    }
    if (/^[a-z_][\w']*$/.test(pat)) {
      bindings.push(`let ${jsName(pat)} = ${acc};`);
      return;
    }
    throw new Error(`Unsupported pattern: ${pat}`);
  };
  visit(pattern, access);
  return { conditions, bindings };
}

// ---------------------------------------------------------------------------
// FIX(haskell): operator expressions are parsed with a tokenizer and a
// precedence-climbing parser using Haskell's fixities, instead of splitting
// the source text on the first operator found.
// ---------------------------------------------------------------------------

type HsToken = {
  kind: "num" | "str" | "char" | "var" | "con" | "op" | "group" | "kw";
  text: string;
  start: number;
  end: number;
  backtick?: boolean;
};
type CompiledNode = { code: string; head?: string; args?: string[] };
type Fixity = [number, "left" | "right" | "none"];

const EXPRESSION_KEYWORDS = new Set(["if", "then", "else", "case", "of", "let", "in", "do", "where"]);
/** Keywords that open an expression extending to the end of the enclosing one. */
const LEADING_KEYWORDS = new Set(["\\", "if", "case", "let", "do"]);

const OPERATOR_FIXITY: Record<string, Fixity> = {
  ".": [9, "right"],
  "!!": [9, "left"],
  "^": [8, "right"],
  "^^": [8, "right"],
  "**": [8, "right"],
  "*": [7, "left"],
  "/": [7, "left"],
  "+": [6, "left"],
  "-": [6, "left"],
  "<>": [6, "right"],
  ":": [5, "right"],
  "++": [5, "right"],
  "==": [4, "none"],
  "/=": [4, "none"],
  "<": [4, "none"],
  "<=": [4, "none"],
  ">": [4, "none"],
  ">=": [4, "none"],
  "<$>": [4, "left"],
  "&&": [3, "right"],
  "||": [2, "right"],
  ">>": [1, "left"],
  ">>=": [1, "left"],
  $: [0, "right"],
  "$!": [0, "right"],
};
const BACKTICK_FIXITY: Record<string, Fixity> = {
  div: [7, "left"],
  mod: [7, "left"],
  quot: [7, "left"],
  rem: [7, "left"],
  elem: [4, "none"],
  notElem: [4, "none"],
  seq: [0, "right"],
};

function operatorFixity(op: HsToken): Fixity {
  if (op.backtick) return BACKTICK_FIXITY[op.text] ?? [9, "left"];
  return OPERATOR_FIXITY[op.text] ?? [9, "left"];
}

function tokenizeExpression(src: string): HsToken[] {
  const tokens: HsToken[] = [];
  for (let i = 0; i < src.length;) {
    const c = src[i],
      start = i;
    const push = (kind: HsToken["kind"], end: number, text = src.slice(start, end), backtick = false) => {
      tokens.push({ kind, text, start, end, backtick });
      i = end;
    };
    if (/\s/.test(c)) i++;
    else if (c === '"') push("str", skipStringLiteral(src, i));
    else if (charLiteralEnd(src, i) !== -1) push("char", charLiteralEnd(src, i));
    else if (c === "(" || c === "[") push("group", matchingBracketEnd(src, i) + 1);
    else if (c === "`") {
      const close = src.indexOf("`", i + 1);
      if (close === -1) throw new Error(`Unterminated backtick in: ${src}`);
      push(
        "op",
        close + 1,
        src
          .slice(i + 1, close)
          .trim()
          .split(".")
          .pop(),
        true,
      );
    } else if (/\d/.test(c)) push("num", i + src.slice(i).match(/^\d+(\.\d+)?([eE][-+]?\d+)?/)![0].length);
    else if (/[A-Za-z_]/.test(c)) {
      // Qualified names (`Data.Char.toUpper`, `M.lookup`) keep only the last part.
      const word = src.slice(i).match(/^(?:[A-Z][\w']*\.)*[A-Za-z_][\w']*/)![0];
      const name = word.split(".").pop()!;
      const kind = word === name && EXPRESSION_KEYWORDS.has(name) ? "kw" : /^[A-Z]/.test(name) ? "con" : "var";
      push(kind, i + word.length, name);
    } else if (c === "\\" && !isOperatorChar(src[i + 1])) push("kw", i + 1);
    else if (isOperatorChar(c)) {
      let end = i;
      while (end < src.length && isOperatorChar(src[end])) end++;
      push("op", end);
    } else throw new Error(`Unexpected '${c}' in expression: ${src}`);
  }
  return tokens;
}

function emitBinaryOperator(op: HsToken, left: CompiledNode, right: CompiledNode): string {
  const a = left.code,
    b = right.code;
  if (op.backtick) return `${compileVariable(op.text)}(${a}, ${b})`;
  switch (op.text) {
    case "+":
      return `__add(${a}, ${b})`;
    case "-":
      return `__sub(${a}, ${b})`;
    case "*":
      return `__mul(${a}, ${b})`;
    case "/":
      return `__fdiv(${a}, ${b})`;
    case "^":
    case "^^":
    case "**":
      return `__pow(${a}, ${b})`;
    case "==":
      return `__eq(${a}, ${b})`;
    case "/=":
      return `(!__eq(${a}, ${b}))`;
    case "<":
    case "<=":
    case ">":
    case ">=":
      return `(__compare(${a}, ${b}) ${op.text} 0)`;
    case "&&":
    case "||":
      return `(${a} ${op.text} ${b})`;
    case "++":
    case "<>":
      return `__append(${a}, ${b})`;
    case ":":
      return `__cons(${a}, ${b})`;
    case ".":
      return `__compose(${a}, ${b})`;
    case "!!":
      return `__index(${a}, ${b})`;
    case "<$>":
      return `fmap(${a}, ${b})`;
    case ">>=":
      return `__bind(${a}, ${b})`;
    case ">>":
      return `(__runIO(${a}), __runIO(${b}))`;
    case "$":
    case "$!":
      // `when c $ action` only runs the action when c holds.
      if ((left.head === "when" || left.head === "unless") && left.args?.length === 1)
        return compileConditionalAction(left.head, left.args[0], b);
      return `(${a})(${b})`;
  }
  throw new Error(`Unsupported operator: ${op.text}`);
}

/** `when`/`unless` evaluate their action lazily (IO actions run eagerly here). */
function compileConditionalAction(kind: string, condition: string, action: string): string {
  return `(${kind === "unless" ? "!" : ""}(${condition}) ? ${action} : __unit)`;
}

/** `(+)`, `(div)`-style operator used as a curried function. */
function compileOperatorFunction(op: HsToken): string {
  return `__auto((__a, __b) => ${emitBinaryOperator(op, { code: "__a" }, { code: "__b" })})`;
}

function compileOperatorExpression(src: string): string {
  const tokens = tokenizeExpression(src);
  let pos = 0;
  const compileRestFrom = (tok: HsToken) => {
    if (tok.start === 0) throw new Error(`Unsupported expression: ${src}`);
    pos = tokens.length;
    return t$(src.slice(tok.start));
  };
  const startsArgument = (tok: HsToken) => tok.kind !== "op" && (tok.kind !== "kw" || LEADING_KEYWORDS.has(tok.text));

  function compileAtom(tok: HsToken): string {
    switch (tok.kind) {
      case "num":
        return /[.eE]/.test(tok.text) ? `__double(${tok.text})` : tok.text;
      case "str":
        return tok.text;
      case "char":
        return compileCharLiteral(tok.text);
      case "var":
        return compileVariable(tok.text);
      case "con":
        return compileConstructor(tok.text);
      case "group":
        return t$(tok.text);
    }
    throw new Error(`Unexpected '${tok.text}' in expression: ${src}`);
  }

  function parseApplication(): CompiledNode {
    const first = tokens[pos];
    if (first.kind === "kw" && LEADING_KEYWORDS.has(first.text)) return { code: compileRestFrom(first) };
    pos++;
    const head = compileAtom(first);
    const args: string[] = [];
    while (pos < tokens.length && startsArgument(tokens[pos])) {
      const tok = tokens[pos];
      if (tok.kind === "kw") {
        args.push(compileRestFrom(tok));
        break;
      }
      pos++;
      args.push(compileAtom(tok));
    }
    const headName = first.kind === "var" ? first.text : undefined;
    if ((headName === "when" || headName === "unless") && args.length >= 2)
      return { code: compileConditionalAction(headName, args[0], args[1]) };
    return { code: args.length ? `${head}(${args.join(", ")})` : head, head: headName, args };
  }

  function parseExpression(minPrecedence: number): CompiledNode {
    if (pos >= tokens.length) throw new Error(`Incomplete expression: ${src}`);
    let left: CompiledNode;
    const first = tokens[pos];
    if (first.kind === "op" && first.text === "-" && !first.backtick) {
      pos++;
      const operand = parseExpression(7).code;
      left = { code: /^\d+$/.test(operand) ? `(-${operand})` : `negate(${operand})` };
    } else left = parseApplication();
    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.kind !== "op") break;
      if (tok.text === "::" && !tok.backtick) {
        pos = tokens.length; // type annotation: ignored
        break;
      }
      const [precedence, assoc] = operatorFixity(tok);
      if (precedence < minPrecedence) break;
      pos++;
      const right = parseExpression(assoc === "right" ? precedence : precedence + 1);
      left = { code: emitBinaryOperator(tok, left, right) };
    }
    return left;
  }

  const result = parseExpression(0);
  if (pos < tokens.length) throw new Error(`Cannot parse expression near '${tokens[pos].text}': ${src}`);
  return result.code;
}

/** `( ... )`: unit, tuples, tuple constructors, operator sections, or grouping. */
function compileParenExpression(e: string): string {
  const inner = e.slice(1, -1).trim();
  if (!inner) return "__unit";
  if (/^,+$/.test(inner)) {
    const params = Array.from({ length: inner.length + 1 }, (_, i) => `__t${i}`).join(", ");
    return `__auto((${params}) => ({__type:"Tuple",values:[${params}]}))`;
  }
  const parts = splitTopLevel(inner, ",");
  if (parts.length >= 2) return `{__type:"Tuple",values:[${parts.map(t$).join(", ")}]}`;
  let tokens: HsToken[] = [];
  try {
    tokens = tokenizeExpression(inner);
  } catch {
    return `(${t$(inner)})`;
  }
  const first = tokens[0],
    last = tokens[tokens.length - 1];
  if (tokens.length === 1 && first.kind === "op") return compileOperatorFunction(first);
  if (first.kind === "op" && !(first.text === "-" && !first.backtick))
    return `((__x) => ${emitBinaryOperator(first, { code: "__x" }, { code: `(${t$(inner.slice(first.end))})` })})`;
  if (last.kind === "op" && last.text !== "::")
    return `((__x) => ${emitBinaryOperator(last, { code: `(${t$(inner.slice(0, last.start))})` }, { code: "__x" })})`;
  return `(${t$(inner)})`;
}

/** `[ ... ]`: list literals, arithmetic sequences and list comprehensions. */
function compileBracketExpression(e: string): string {
  const inner = e.slice(1, -1).trim();
  if (!inner) return "[]";
  const barAt = findTopLevelOperator(inner, "|");
  if (barAt !== -1) return compileListComprehension(inner.slice(0, barAt), inner.slice(barAt + 1));
  const dotsAt = findTopLevelOperator(inner, "..");
  if (dotsAt !== -1) {
    const [from, next] = splitTopLevel(inner.slice(0, dotsAt), ",");
    const to = inner.slice(dotsAt + 2).trim();
    const fromJs = t$(from);
    const step = next ? `, (${t$(next)}) - (${fromJs})` : "";
    return to ? `__range(${fromJs}, ${t$(to)}${step})` : `__rangeFrom(${fromJs}${step})`;
  }
  return `[${splitTopLevel(inner, ",").map(t$).join(", ")}]`;
}

/** Qualifiers (generators, guards, lets) are applied left to right. */
function compileListComprehension(expr: string, qualifiersText: string): string {
  let open = "",
    close = "";
  for (const qualifier of splitTopLevel(qualifiersText, ",")) {
    const arrowAt = findTopLevelOperator(qualifier, "<-");
    if (arrowAt !== -1) {
      const item = freshName("__g");
      const { conditions, bindings } = compilePattern(qualifier.slice(0, arrowAt), item);
      open += `for (const ${item} of __list(${t$(qualifier.slice(arrowAt + 2))})) { `;
      close += "} ";
      if (conditions.length) {
        open += `if (${conditions.join(" && ")}) { `;
        close += "} ";
      }
      open += bindings.join(" ") + " ";
    } else if (/^let\b/.test(qualifier)) open += compileLocalBindings(qualifier.replace(/^let\b/, "")) + " ";
    else {
      open += `if (${t$(qualifier)}) { `;
      close += "} ";
    }
  }
  return `(() => { const __result = []; ${open}__result.push(${t$(expr)}); ${close}return __result; })()`;
}

/** `\x (a, b) -> body` */
function compileLambda(e: string): string {
  const arrowAt = findTopLevelOperator(e, "->");
  if (arrowAt === -1) throw new Error(`Malformed lambda: ${e}`);
  const bindings: string[] = [];
  const params = splitTopLevelWords(e.slice(1, arrowAt)).map((param, i) => {
    if (param === "_") return `__w${i}`;
    if (/^[a-z_][\w']*$/.test(param)) return jsName(param);
    bindings.push(...compilePattern(param, `__l${i}`).bindings);
    return `__l${i}`;
  });
  const body = t$(e.slice(arrowAt + 2));
  return bindings.length
    ? `__auto((${params.join(", ")}) => { ${bindings.join(" ")} return ${body}; })`
    : `__auto((${params.join(", ")}) => ${body})`;
}

/** Guards `| cond = expr` (or `| cond -> expr` in case alternatives). */
function compileGuards(text: string, separator: "=" | "->"): string {
  return splitTopLevelOperator(text, "|")
    .slice(1)
    .map((guard) => {
      const separatorAt = findTopLevelOperator(guard, separator);
      if (separatorAt === -1) throw new Error(`Malformed guard: ${guard}`);
      const condition = guard.slice(0, separatorAt).trim();
      const result = t$(guard.slice(separatorAt + separator.length));
      return `if (${condition === "otherwise" ? "true" : t$(condition)}) { return ${result}; }`;
    })
    .join(" ");
}

function compileCaseExpression(e: string): string {
  const match = e.match(/^case\s+([\s\S]+?)\s+of\b([\s\S]*)$/);
  if (!match) throw new Error(`Malformed case expression: ${e}`);
  const scrutinee = freshName("__s");
  const branches = splitLayoutBlock(match[2], "->").map((alternative) => {
    const guardAt = findTopLevelOperator(alternative, "|"),
      arrowAt = findTopLevelOperator(alternative, "->");
    if (arrowAt === -1) throw new Error(`Malformed case alternative: ${alternative}`);
    const hasGuards = guardAt !== -1 && guardAt < arrowAt;
    const { conditions, bindings } = compilePattern(alternative.slice(0, hasGuards ? guardAt : arrowAt), scrutinee);
    const body = hasGuards
      ? compileGuards(alternative.slice(guardAt), "->")
      : `return ${t$(alternative.slice(arrowAt + 2))};`;
    const block = `{ ${bindings.join(" ")} ${body} }`;
    return conditions.length ? `if (${conditions.join(" && ")}) ${block}` : block;
  });
  return `((${scrutinee}) => { ${branches.join(" ")} throw new Error("Non-exhaustive patterns in case"); })(${t$(match[1])})`;
}

// ---------------------------------------------------------------------------
// FIX(haskell): function definitions (multiple clauses, patterns, guards,
// where-blocks) and local let/where bindings.
// ---------------------------------------------------------------------------

type ParsedClause = { params: string[]; body?: string; guards?: string; whereText?: string };

/** Parses one clause `name p1 p2 | g = e ... where ...` of the function `name`. */
function parseClause(name: string, source: string): ParsedClause {
  let text = source.replace(/^\s+/, "").slice(name.length);
  let whereText: string | undefined;
  const whereAt = findTopLevelWord(text, "where");
  if (whereAt !== -1) {
    whereText = text.slice(whereAt + "where".length);
    text = text.slice(0, whereAt);
  }
  const guardAt = findTopLevelOperator(text, "|"),
    equalsAt = findTopLevelOperator(text, "=");
  if (guardAt !== -1 && (equalsAt === -1 || guardAt < equalsAt))
    return { params: splitTopLevelWords(text.slice(0, guardAt)), guards: text.slice(guardAt), whereText };
  if (equalsAt === -1) throw new Error(`Cannot parse definition of ${name}: ${source.trim()}`);
  return { params: splitTopLevelWords(text.slice(0, equalsAt)), body: text.slice(equalsAt + 1), whereText };
}

/**
 * Compiles all clauses of a function into one JS function declaration. Each
 * clause is tried in order; a clause whose patterns match but whose guards
 * all fail falls through to the next one, as in Haskell.
 */
function compileFunction(name: string, clauseSources: string[]): string {
  const clauses = clauseSources.map((source) => parseClause(name, source));
  const arity = Math.max(...clauses.map((clause) => clause.params.length));
  const onlyParams = clauses[0].params;
  const usesPlainParams =
    clauses.length === 1 &&
    onlyParams.every((param) => /^[a-z][\w']*$/.test(param)) &&
    new Set(onlyParams).size === onlyParams.length;
  const paramNames = usesPlainParams ? onlyParams.map(jsName) : Array.from({ length: arity }, (_, i) => `__p${i}`);
  const blocks = clauses.map((clause) => {
    const conditions: string[] = [],
      statements: string[] = [];
    if (!usesPlainParams)
      clause.params.forEach((param, i) => {
        const compiled = compilePattern(param, paramNames[i]);
        conditions.push(...compiled.conditions);
        statements.push(...compiled.bindings);
      });
    if (clause.whereText !== undefined) statements.push(compileLocalBindings(clause.whereText));
    statements.push(
      clause.guards !== undefined ? compileGuards(clause.guards, "=") : `return ${t$(clause.body ?? "")};`,
    );
    const block = `{\n${statements.map((statement) => `  ${statement}`).join("\n")}\n}`;
    return conditions.length ? `if (${conditions.join(" && ")}) ${block}` : block;
  });
  return `function ${jsName(name)}(${paramNames.join(", ")}) {
${blocks.join("\n")}
  throw new Error(${JSON.stringify(`Non-exhaustive patterns in function ${name}`)});
}`;
}

/** Turns `function name(...) {` into an anonymous function expression. */
const asFunctionExpression = (declaration: string) => declaration.replace(/^function [^(]*\(/, "function (");

/**
 * Compiles a let/where block into JS statements. Function bindings may have
 * several clauses; bindings are ordered so each comes after those it uses.
 */
function compileLocalBindings(text: string): string {
  type LocalBinding = {
    kind: "function" | "value" | "pattern";
    names: string[];
    sources: string[];
    compile: () => string;
  };
  const bindings: LocalBinding[] = [];
  for (const item of splitLayoutBlock(text, "=")) {
    const equalsAt = findTopLevelOperator(item, "="),
      guardAt = findTopLevelOperator(item, "|");
    const headEnd = guardAt !== -1 && (equalsAt === -1 || guardAt < equalsAt) ? guardAt : equalsAt;
    if (headEnd === -1) throw new Error(`Cannot parse binding: ${item}`);
    const head = splitTopLevelWords(item.slice(0, headEnd));
    const isFunction =
      /^[a-z_][\w']*$/.test(head[0] ?? "") &&
      (head.length > 1 || headEnd === guardAt) &&
      !head.some((word) => /^[!#$%&*+./<=>?@^|\-~:]+$/.test(word));
    if (isFunction) {
      const name = head[0];
      const previous = bindings[bindings.length - 1];
      if (previous && previous.kind === "function" && previous.names[0] === name) {
        previous.sources.push(item);
        continue;
      }
      const binding: LocalBinding = {
        kind: "function",
        names: [name],
        sources: [item],
        compile: () => {
          const fn = asFunctionExpression(compileFunction(name, binding.sources));
          return head.length > 1 || binding.sources.length > 1
            ? `const ${jsName(name)} = __auto(${fn});`
            : `const ${jsName(name)} = (${fn})();`;
        },
      };
      bindings.push(binding);
    } else if (head.length === 1 && /^[a-z_][\w']*$/.test(head[0])) {
      bindings.push({
        kind: "value",
        names: head,
        sources: [item],
        compile: () => `let ${jsName(head[0])} = ${t$(item.slice(equalsAt + 1))};`,
      });
    } else {
      const pattern = item.slice(0, equalsAt);
      const { bindings: patternBindings } = compilePattern(pattern, "__pattern");
      const names = patternBindings.map((binding) => binding.match(/^let (\S+)/)![1]);
      bindings.push({
        kind: "pattern",
        names,
        sources: [item],
        compile: () => {
          const temp = freshName("__b");
          const { bindings: bound } = compilePattern(pattern, temp);
          return `const ${temp} = ${t$(item.slice(equalsAt + 1))}; ${bound.join(" ")}`;
        },
      });
    }
  }
  // Order bindings so each one comes after the bindings it references.
  const byName = new Map<string, LocalBinding>();
  for (const binding of bindings) for (const name of binding.names) byName.set(jsName(name), binding);
  const ordered: LocalBinding[] = [],
    visiting = new Set<LocalBinding>();
  const visit = (binding: LocalBinding) => {
    if (ordered.includes(binding) || visiting.has(binding)) return;
    visiting.add(binding);
    const referenced = binding.sources.join("\n").match(/[A-Za-z_][\w']*/g) ?? [];
    for (const word of referenced) {
      const dependency = byName.get(jsName(word));
      if (dependency && dependency !== binding) visit(dependency);
    }
    ordered.push(binding);
  };
  bindings.forEach(visit);
  return ordered.map((binding) => binding.compile()).join(" ");
}

// ---------------------------------------------------------------------------
// do-blocks
// ---------------------------------------------------------------------------

function tw(e: any): any {
  let t = e.split("\n"),
    n = [],
    r = "",
    i = t.find((e: any) => e.trim())?.match(/^(\s*)/)?.[1].length ?? 0;
  for (let e of t)
    e.trim() && ((e.match(/^(\s*)/)?.[1].length ?? 0) <= i && r ? (n.push(r), (r = e)) : r ? (r += "\n" + e) : (r = e));
  r.trim() && n.push(r);
  // FIX(haskell): statements go through compileDoStatement; the last one's value is returned.
  return n
    .map((statement: string, index: number) => compileDoStatement(statement.trim(), index === n.length - 1))
    .join("\n");
}

function compileDoStatement(statement: string, isLast: boolean): string {
  if (/^let\b/.test(statement) && findTopLevelWord(statement, "in") === -1)
    return `  ${compileLocalBindings(statement.replace(/^let\b/, ""))}`;
  const arrowAt = findTopLevelOperator(statement, "<-");
  const pattern = arrowAt === -1 ? "" : statement.slice(0, arrowAt).trim();
  if (arrowAt !== -1 && /^[\w'\s(),\[\]:@]+$/.test(pattern)) {
    const value = `__runIO(${t$(statement.slice(arrowAt + 2))})`;
    if (/^[a-z_][\w']*$/.test(pattern)) return `  let ${jsName(pattern)} = ${value};`;
    const temp = freshName("__b");
    return `  const ${temp} = ${value}; ${compilePattern(pattern, temp).bindings.join(" ")}`;
  }
  const code = `__runIO(${t$(statement)})`;
  return isLast ? `  return ${code};` : `  ${code};`;
}

// ---------------------------------------------------------------------------
// expressions
// ---------------------------------------------------------------------------

function t$(e: any): any {
  if (!(e = e.trim())) return "undefined";
  if (/^do\b/.test(e)) {
    let t = e.replace(/^do[ \t]*\n?/, ""); /* FIX(haskell): keep the first statement's indentation */
    return `(() => { ${tw(t)} })()`;
  }
  let t = e.match(/^let\s+([\s\S]+?)\s+in\s+([\s\S]+)$/);
  if (t) {
    // FIX(haskell): let-bindings may be functions, patterns or span several lines.
    return `(() => { ${compileLocalBindings(t[1])} return ${t$(t[2])}; })()`;
  }
  let n = (function (e) {
    if (!/^if\s/.test(e)) return null;
    let s = t_(e, "then"),
      a = t_(e, "else");
    if (-1 === s || -1 === a) return null;
    let o = e.slice(3, s).trim();
    return {
      cond: o,
      then_: e.slice(s + 4, a).trim(),
      else_: e.slice(a + 4).trim(),
    };
  })(e);
  if (n) {
    let { cond: e, then_: t, else_: r } = n;
    return `(${t$(e)} ? ${t$(t)} : ${t$(r)})`;
  }
  if (/^case\s+/.test(e)) return compileCaseExpression(e);
  if (e.startsWith("\\")) return compileLambda(e);
  if (wrapsWhole(e, "[")) return compileBracketExpression(e);
  if (wrapsWhole(e, "(")) return compileParenExpression(e);
  return compileOperatorExpression(e);
}

function t_(e: any, t: any) {
  let n = 0;
  for (let r = 0; r <= e.length - t.length; r++) {
    let i = e[r];
    if ("(" === i || "[" === i) {
      n++;
      continue;
    }
    if (")" === i || "]" === i) {
      n--;
      continue;
    }
    if ('"' === i) {
      for (r++; r < e.length && '"' !== e[r];) ("\\" === e[r] && r++, r++);
      continue;
    }
    if (0 === n && e.slice(r, r + t.length) === t) {
      let n = 0 === r ? " " : e[r - 1],
        i = r + t.length >= e.length ? " " : e[r + t.length];
      if (/\s/.test(n) && /\s/.test(i)) return r;
    }
  }
  return -1;
}

// ---------------------------------------------------------------------------
// whole programs
// ---------------------------------------------------------------------------

/** Declarations the translator does not support; they are skipped. */
const SKIPPED_DECLARATIONS = new Set([
  "data",
  "type",
  "newtype",
  "class",
  "instance",
  "deriving",
  "infixl",
  "infixr",
  "infix",
]);
/** A zero-argument top-level binding with one of these bodies is an IO action, run when referenced. */
const IO_ACTION_BODY = /^(do\b|putStrLn\b|putStr\b|print\b|mapM_\b|forM_\b|printf\b|when\b|unless\b)/;

function compileProgram(source: string): string {
  const lines = stripComments(source).split("\n");
  const kept = lines.filter((line: string) => {
    let t = line.trim();
    return !(t.startsWith("{-#") || t.startsWith("module ") || t.startsWith("import ") || /^\w[\w']*\s*::/.test(t));
  });
  const groups: string[] = [];
  for (const line of kept)
    ("" === line || /^\s+/.test(line)) && groups.length > 0
      ? (groups[groups.length - 1] += "\n" + line)
      : groups.push(line);
  const clausesByName = new Map<string, string[]>();
  for (const group of groups) {
    const name = group.trim().match(/^([a-z_][a-zA-Z0-9_']*)/)?.[1];
    if (!name || SKIPPED_DECLARATIONS.has(name)) continue;
    if (!clausesByName.has(name)) clausesByName.set(name, []);
    clausesByName.get(name)!.push(group);
  }
  const functions: string[] = [],
    curryWrappers: string[] = [],
    constants: string[] = [];
  let mainFunction = "function main() {}";
  for (const [name, clauses] of clausesByName) {
    if (name === "main") {
      mainFunction = compileMain(clauses[0]);
      continue;
    }
    const first = parseClause(name, clauses[0]);
    const fn = compileFunction(name, clauses);
    if (clauses.length > 1 || first.params.length > 0) {
      functions.push(fn);
      curryWrappers.push(`${jsName(name)} = __auto(${jsName(name)});`);
    } else if (first.guards === undefined && IO_ACTION_BODY.test((first.body ?? "").trim())) {
      functions.push(`${fn}\n${jsName(name)}.__io = true;`);
    } else {
      constants.push(`var ${jsName(name)} = (${asFunctionExpression(fn)})();`);
    }
  }
  return [ty, ...functions, ...curryWrappers, ...constants, mainFunction, "main();"].join("\n");
}

function compileMain(e: string): string {
  let t = e.replace(/^main\s*=\s*/, "").trim();
  if (t.startsWith("do\n") || "do" === t || t.startsWith("do ")) {
    let e = t.replace(/^do[ \t]*\n?/, ""); /* FIX(haskell): keep the first statement's indentation */
    return `function main() {
${tw(e)}
}`;
  }
  return `function main() {
  __runIO(${t$(t)});
}`;
}

async function tk(e: any) {
  try {
    let t = compileProgram(e);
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

async function tL(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = false;
        for (let e of t) {
          let t = e.trim();
          if (/^main\s*=/.test(t) || /^main\s*$/.test(t)) {
            r = true;
            continue;
          }
          (r && e.startsWith(" ")) || ((r = false), t && !/^\w[\w']*\s*::/.test(t) && n.push(e));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await tk(t),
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

export const haskellRunner: Runner = {
  init: tb,
  isReady: function () {
    return tg;
  },
  run: tk,
  runTests: tL,
};
