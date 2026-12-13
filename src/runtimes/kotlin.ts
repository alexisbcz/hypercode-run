/**
 * kotlin runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let n6 = false;

async function n8() {
  n6 = true;
}

let n4 = `
const __output = [];

function __toString(v) {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) return '[' + v.map(__toString).join(', ') + ']';
  if (typeof v === 'object' && v !== null && typeof v.__str === 'function') return v.__str();
  if (typeof v === 'boolean') return String(v);
  return String(v);
}

function __println() {
  if (arguments.length === 0) { __output.push('\\n'); return; }
  __output.push(__toString(arguments[0]) + '\\n');
}

function __print(v) {
  __output.push(__toString(v));
}

function minOf() { return Math.min.apply(null, arguments); }
function maxOf() { return Math.max.apply(null, arguments); }

const kotlin = {
  math: {
    sqrt: function(x) { return Math.sqrt(x); },
    abs: function(x) { return Math.abs(x); },
    pow: function(a, b) { return Math.pow(a, b); },
    floor: function(x) { return Math.floor(x); },
    ceil: function(x) { return Math.ceil(x); },
    round: function(x) { return Math.round(x); },
    PI: Math.PI,
    E: Math.E,
  }
};

if (!('size' in Array.prototype)) {
  Object.defineProperty(Array.prototype, 'size', { get() { return this.length; }, configurable: true });
}
if (!('contains' in Array.prototype)) {
  Object.defineProperty(Array.prototype, 'contains', { value(x) { return this.includes(x); }, configurable: true });
}

function __ktLet(receiver, fn) {
  if (receiver == null) return null;
  return fn(receiver);
}

function __ktAlso(receiver, fn) {
  if (receiver == null) return null;
  fn(receiver);
  return receiver;
}

function __ktApply(receiver, fn) {
  if (receiver == null) return null;
  fn(receiver);
  return receiver;
}

function __ktRun(receiver, fn) {
  if (receiver == null) return null;
  return fn(receiver);
}

function __ktWith(receiver, fn) {
  return fn(receiver);
}

function __mapOf(obj) {
  return new Proxy(obj, {
    get(target, prop) {
      if (prop === 'size') return Object.keys(target).length;
      if (prop === 'contains' || prop === 'containsKey') return function(k) { return k in target; };
      if (prop === 'containsValue') return function(v) { return Object.values(target).includes(v); };
      if (prop === 'keys') return Object.keys(target);
      if (prop === 'values') return Object.values(target);
      if (prop === 'entries') return Object.entries(target).map(function(e) { return {first: e[0], second: e[1]}; });
      if (prop === '__str') return function() { return '{' + Object.entries(target).map(function(e) { return e[0] + '=' + e[1]; }).join(', ') + '}'; };
      return target[prop];
    }
  });
}
`;

function n3(e: any) {
  return (e = e.replace(/\/\*[\s\S]*?\*\//g, ""))
    .split("\n")
    .map((e: any) => {
      let t = false;
      for (let n = 0; n < e.length - 1; n++) {
        if ("\\" === e[n] && t) {
          n++;
          continue;
        }
        if ('"' === e[n]) {
          t = !t;
          continue;
        }
        if (!t && "/" === e[n] && "/" === e[n + 1]) return e.slice(0, n);
      }
      return e;
    })
    .join("\n");
}

function n5(e: any) {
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

function n9(e: any, t: any, n: any, r: any) {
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

function n7(e: any) {
  return e.trim()
    ? n5(e)
        .map((e) => {
          if (!(e = e.trim())) return e;
          let t = e.indexOf(":");
          if (-1 === t) return e;
          let n = e.slice(0, t).trim(),
            r = e.slice(t + 1).trim(),
            i = 0;
          for (let e = 0; e < r.length; e++) {
            let t = r[e];
            if ("<([{".includes(t)) i++;
            else if (">)]}".includes(t)) i--;
            else if (
              "=" === t &&
              0 === i &&
              "!" !== r[e - 1] &&
              "<" !== r[e - 1] &&
              ">" !== r[e - 1] &&
              "=" !== r[e + 1]
            ) {
              let t = r.slice(e + 1).trim();
              return `${n} = ${rt(t)}`;
            }
          }
          return n;
        })
        .join(", ")
    : "";
}

function re(e: any) {
  let t = (e = e.trim()).indexOf(" -> ");
  if (-1 !== t) {
    let n = e.slice(0, t).trim(),
      r = e.slice(t + 4).trim(),
      i = n5(n)
        .map((e) => {
          let t = (e = e.trim()).indexOf(":");
          return -1 !== t ? e.slice(0, t).trim() : e.trim();
        })
        .join(", "),
      s = rt(r);
    return i.includes(",") ? `(${i}) => ${s}` : `${i} => ${s}`;
  }
  return `it => ${rt(e)}`;
}

function rt(e: any) {
  if (!(e = e.trim())) return "";
  let t = "",
    n = 0;
  for (; n < e.length;) {
    if ('"' === e[n]) {
      let r = (function (e, t) {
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
      })(e, n);
      ((t += (function (e) {
        if (!e.startsWith('"') || !e.includes("$")) return e;
        let t = e.slice(1, -1),
          n = "",
          r = 0;
        for (; r < t.length;) {
          let e = t[r];
          if ("\\" === e) {
            ((n += e + t[r + 1]), (r += 2));
            continue;
          }
          if ("`" === e) {
            ((n += "\\`"), r++);
            continue;
          }
          if ("$" === e) {
            if ("{" === t[r + 1]) {
              let e = n9(t, r + 1, "{", "}");
              ((n += "${" + rt(t.slice(r + 2, e)) + "}"), (r = e + 1));
            } else if (r + 1 < t.length && /[a-zA-Z_]/.test(t[r + 1])) {
              let e = r + 1;
              for (; e < t.length && /[a-zA-Z0-9_]/.test(t[e]);) e++;
              ((n += "${" + t.slice(r + 1, e) + "}"), (r = e));
            } else ((n += e), r++);
          } else ((n += e), r++);
        }
        return "`" + n + "`";
      })(e.slice(n, r))),
        (n = r));
      continue;
    }
    let r = e.slice(n).match(/^(mutableListOf|listOf)\s*\(/);
    if (r && (0 === n || /\W/.test(e[n - 1]))) {
      let i = n + r[0].length - 1,
        s = n9(e, i, "(", ")");
      ((t +=
        "[" +
        n5(e.slice(i + 1, s))
          .map((e) => rt(e.trim()))
          .join(", ") +
        "]"),
        (n = s + 1));
      continue;
    }
    if ("mapOf(" === e.slice(n, n + 6) && (0 === n || /\W/.test(e[n - 1]))) {
      let r = n + 5,
        i = n9(e, r, "(", ")"),
        s = n5(e.slice(r + 1, i)).map((e) => {
          let t = e.indexOf(" to ");
          if (-1 !== t) {
            let n = rt(e.slice(0, t).trim()),
              r = rt(e.slice(t + 4).trim());
            return `${n}: ${r}`;
          }
          return rt(e.trim());
        });
      ((t += `__mapOf({${s.join(", ")}})`), (n = i + 1));
      continue;
    }
    if ("with(" === e.slice(n, n + 5) && (0 === n || /\W/.test(e[n - 1]))) {
      let r = n + 4,
        i = n9(e, r, "(", ")"),
        s = e.slice(r + 1, i).trim(),
        a = i + 1;
      for (; a < e.length && " " === e[a];) a++;
      if (a < e.length && "{" === e[a]) {
        let r = n9(e, a, "{", "}"),
          i = re(e.slice(a + 1, r).trim());
        ((t += `__ktWith(${rt(s)}, ${i})`), (n = r + 1));
        continue;
      }
    }
    if ("println(" === e.slice(n, n + 8) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__println("), (n += 8));
      continue;
    }
    if (e.slice(n).match(/^println\s*\(\s*\)/) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__println()"), (n += e.slice(n).match(/^println\s*\(\s*\)/)[0].length));
      continue;
    }
    if ("print(" === e.slice(n, n + 6) && (0 === n || /\W/.test(e[n - 1]))) {
      ((t += "__print("), (n += 6));
      continue;
    }
    if ("." === e[n] && n > 0 && "." !== e[n - 1]) {
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_]/.test(e[r]);) r++;
      let i = e.slice(n + 1, r);
      if ("size" === i) {
        ((t += ".size"), (n = r));
        continue;
      }
      if (r < e.length && "(" === e[r]) {
        let s = n9(e, r, "(", ")"),
          a = e.slice(r + 1, s),
          o = n5(a)
            .map((e) => rt(e.trim()))
            .join(", ");
        if ("fold" === i || "reduce" === i) {
          let r = s + 1;
          for (; r < e.length && " " === e[r];) r++;
          if (r < e.length && "{" === e[r]) {
            let i = n9(e, r, "{", "}"),
              s = re(e.slice(r + 1, i).trim());
            ((t += `.reduce(${s}, ${rt(a)})`), (n = i + 1));
            continue;
          }
        }
        if ("sortedBy" === i) {
          ((t += `.sort((a, b) => { const fa = (${o})(a), fb = (${o})(b); return fa < fb ? -1 : fa > fb ? 1 : 0; })`),
            (n = s + 1));
          continue;
        }
        let l = {
          uppercase: "toUpperCase",
          lowercase: "toLowerCase",
          contains: "includes",
          startsWith: "startsWith",
          endsWith: "endsWith",
          split: "split",
          trim: "trim",
          trimIndent: "trim",
          trimStart: "trimStart",
          trimEnd: "trimEnd",
          reversed: "reverse",
          toList: "slice",
          toMutableList: "slice",
          joinToString: "join",
        };
        if ("toInt" === i || "toIntOrNull" === i || "toDouble" === i || "toFloat" === i) {
          ((t += `/* .${i}() */`), (n = s + 1));
          continue;
        }
        if ("toString" === i) {
          ((t += ".toString()"), (n = s + 1));
          continue;
        }
        if ("copy" === i) {
          let e = n5(a)
            .map((e) => {
              let t = e.indexOf("=");
              if (-1 !== t && !/[!<>=]/.test(e[t - 1]) && "=" !== e[t + 1]) {
                let n = e.slice(0, t).trim(),
                  r = rt(e.slice(t + 1).trim());
                return `${n}: ${r}`;
              }
              return rt(e.trim());
            })
            .join(", ");
          ((t += `.copy({${e}})`), (n = s + 1));
          continue;
        }
        if ("subList" === i || "sublist" === i) {
          ((t += `.slice(${o})`), (n = s + 1));
          continue;
        }
        if ("getOrDefault" === i) {
          let e = n5(a),
            r = rt(e[0]),
            i = rt(e[1] || "null");
          ((t += `[${r}] ?? ${i}`), (n = s + 1));
          continue;
        }
        let u = (l as any)[i] ?? i;
        ((t += `.${u}(${o})`), (n = s + 1));
        continue;
      }
      let s = e.slice(r);
      if (s.match(/^\s*\{/)) {
        let a = r + s.indexOf("{"),
          o = n9(e, a, "{", "}"),
          l = re(e.slice(a + 1, o).trim());
        switch (i) {
          case "let": {
            let e = t;
            (e.endsWith("?") && (e = e.slice(0, -1)), (t = `__ktLet(${e}, ${l})`));
            break;
          }
          case "also": {
            let e = t;
            (e.endsWith("?") && (e = e.slice(0, -1)), (t = `__ktAlso(${e}, ${l})`));
            break;
          }
          case "apply": {
            let e = t;
            (e.endsWith("?") && (e = e.slice(0, -1)), (t = `__ktApply(${e}, ${l})`));
            break;
          }
          case "run": {
            let e = t;
            (e.endsWith("?") && (e = e.slice(0, -1)), (t = `__ktRun(${e}, ${l})`));
            break;
          }
          case "map":
            t += `.map(${l})`;
            break;
          case "filter":
            t += `.filter(${l})`;
            break;
          case "forEach":
            t += `.forEach(${l})`;
            break;
          case "any":
            t += `.some(${l})`;
            break;
          case "all":
            t += `.every(${l})`;
            break;
          case "count":
            t += `.filter(${l}).length`;
            break;
          case "flatMap":
            t += `.flatMap(${l})`;
            break;
          case "mapIndexed":
            t += `.map((it, idx) => (${l})(idx, it))`;
            break;
          case "forEachIndexed":
            t += `.forEach((it, idx) => (${l})(idx, it))`;
            break;
          case "sortedBy":
            t += `.slice().sort((a, b) => { const fa = (${l})(a), fb = (${l})(b); return fa < fb ? -1 : fa > fb ? 1 : 0; })`;
            break;
          default:
            t += `.${i}(${l})`;
        }
        n = o + 1;
        continue;
      }
      if ("keys" === i) {
        ((t += " && Object.keys()"), (n = r));
        continue;
      }
      if ("values" === i) {
        ((t += " && Object.values()"), (n = r));
        continue;
      }
      ((t += "." + i), (n = r));
      continue;
    }
    if ("{" === e[n] && (0 === n || /[\s=(,!&|?:+\-*/<>]/.test(e[n - 1]))) {
      let r = n9(e, n, "{", "}");
      ((t += re(e.slice(n + 1, r).trim())), (n = r + 1));
      continue;
    }
    if ("?" === e[n] && ":" === e[n + 1]) {
      ((t += "??"), (n += 2));
      continue;
    }
    if ("!" === e[n] && "!" === e[n + 1]) {
      n += 2;
      continue;
    }
    if ("=" === e[n] && "=" === e[n + 1]) {
      "=" === e[n + 2]
        ? ((t += "==="), (n += 3))
        : (n > 0 && /[!<>]/.test(e[n - 1]) ? (t += "==") : (t += "==="), (n += 2));
      continue;
    }
    if ("!" === e[n] && "=" === e[n + 1]) {
      "=" === e[n + 2] ? ((t += "!=="), (n += 3)) : ((t += "!=="), (n += 2));
      continue;
    }
    ((t += e[n]), n++);
  }
  return t;
}

function rn(e: any) {
  let t = e.match(/^(\s*)/)?.[1] ?? "",
    n = e.trim();
  if (!n || "}" === n) return e;
  let r = n.match(/^val\s+(\w+)(?:\s*:\s*[^=]+)?\s*=\s*(.+)$/);
  if (r) return t + `const ${r[1]} = ${rt(r[2].trim())};`;
  let i = n.match(/^var\s+(\w+)(?:\s*:\s*[^=]+)?\s*=\s*(.+)$/);
  if (i) return t + `let ${i[1]} = ${rt(i[2].trim())};`;
  let s = n.match(/^var\s+(\w+)\s*:\s*\S+\s*$/);
  if (s) return t + `let ${s[1]};`;
  let a = n.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
  if (a && !["if", "else", "for", "while", "when", "return", "fun", "val", "var", "class", "data"].includes(a[1]))
    return t + `${a[1]} = ${rt(a[2].trim())};`;
  let o = n.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=)\s*(.+)$/);
  if (o) return t + `${o[1]} ${o[2]} ${rt(o[3].trim())};`;
  if (n.startsWith("return ")) return t + `return ${rt(n.slice(7).trim())};`;
  if ("return" === n) return t + "return;";
  if (/^println\s*\(/.test(n)) {
    let e = rr(n, n.indexOf("("));
    return "" === e.trim() ? t + "__println();" : t + `__println(${rt(e)});`;
  }
  if (/^print\s*\(/.test(n)) {
    let e = rr(n, n.indexOf("("));
    return t + `__print(${rt(e)});`;
  }
  let l = n.match(/^for\s*\(\s*(\w+)\s+in\s+(.+?)\.\.(.*?)\s*\)\s*\{?$/);
  if (l) {
    let [, e, n, r] = l;
    return t + `for (let ${e} = ${rt(n.trim())}; ${e} <= ${rt(r.trim())}; ${e}++) {`;
  }
  let u = n.match(/^for\s*\(\s*(\w+)\s+in\s+(.+?)\s+until\s+(.+?)\s*\)\s*\{?$/);
  if (u) {
    let [, e, n, r] = u;
    return t + `for (let ${e} = ${rt(n.trim())}; ${e} < ${rt(r.trim())}; ${e}++) {`;
  }
  let c = n.match(/^for\s*\(\s*(\w+)\s+in\s+(.+?)\s+downTo\s+(.+?)\s*\)\s*\{?$/);
  if (c) {
    let [, e, n, r] = c;
    return t + `for (let ${e} = ${rt(n.trim())}; ${e} >= ${rt(r.trim())}; ${e}--) {`;
  }
  let f = n.match(/^for\s*\(\s*(\w+)\s+in\s+(.+?)\s*\)\s*\{?$/);
  if (f) {
    let [, e, n] = f;
    return t + `for (const ${e} of ${rt(n.trim())}) {`;
  }
  let d = n.match(/^while\s*\((.+)\)\s*\{?$/);
  if (d) return t + `while (${rt(d[1])}) {`;
  let h = n.match(/^if\s*\((.+)\)\s*\{?$/);
  if (h) return t + `if (${rt(h[1])}) {`;
  let p = n.match(/^}\s*else\s+if\s*\((.+)\)\s*\{?$/);
  return p
    ? t + `} else if (${rt(p[1])}) {`
    : /^}\s*else\s*\{?$/.test(n) || /^else\s*\{?$/.test(n)
      ? t + "} else {"
      : t + rt(n) + ";";
}

function rr(e: any, t: any) {
  let n = n9(e, t, "(", ")");
  return e.slice(t + 1, n);
}

function ri(e: any, t: any, n: any) {
  let r = ["(() => {", `  const __w = ${e};`];
  for (let e of t) {
    let t = e.indexOf(" -> "),
      n = e.slice(0, t).trim(),
      i = e.slice(t + 4).trim();
    "else" === n ? r.push(`  return ${rt(i)};`) : r.push(`  if (__w === ${rt(n)}) return ${rt(i)};`);
  }
  return (r.push("})()"), r.map((e) => n + e).join("\n"));
}

function rs(e: any, t: any) {
  let n = [],
    r = 0;
  for (let n of e[t]) "{" === n ? r++ : "}" === n && r--;
  let i = t + 1;
  for (; i < e.length;) {
    let t = false;
    for (let n of e[i]) {
      if ('"' === n) {
        t = !t;
        continue;
      }
      !t && ("{" === n ? r++ : "}" === n && r--);
    }
    if (r <= 0) {
      i++;
      break;
    }
    (n.push(e[i]), i++);
  }
  return {
    bodyLines: n,
    next: i,
  };
}

function ra(e: any) {
  let t = [],
    n = 0;
  for (; n < e.length;) {
    let r = e[n],
      i = r.trim(),
      s = r.match(/^(\s*)/)?.[1] ?? "";
    if (!i) {
      (t.push(""), n++);
      continue;
    }
    if ("}" === i) {
      (t.push(s + "}"), n++);
      continue;
    }
    let a = i.match(/^(val|var)\s+(\w+)\s*(?::\s*\S+)?\s*=\s*when\s*\((.+)\)\s*\{?$/),
      o = i.match(/^return\s+when\s*\((.+)\)\s*\{?$/),
      l = i.match(/^when\s*\((.+)\)\s*\{?$/);
    if (a || o || l) {
      let { arms: r, next: i } = (function (e, t) {
        let n = [],
          r = 0;
        for (let n of e[t]) "{" === n ? r++ : "}" === n && r--;
        let i = t + 1;
        for (; i < e.length;) {
          let t = e[i].trim();
          if (!t) {
            i++;
            continue;
          }
          for (let e of t) "{" === e ? r++ : "}" === e && r--;
          if (r <= 0) {
            i++;
            break;
          }
          (t.includes(" -> ") && n.push(t), i++);
        }
        return {
          arms: n,
          next: i,
        };
      })(e, n);
      if (a) {
        let [, e, n, i] = a,
          o = "val" === e ? "const" : "let";
        t.push(`${s}${o} ${n} = ${ri(rt(i), r, s)};`);
      } else o ? t.push(`${s}return ${ri(rt(o[1]), r, s)};`) : l && t.push(`${s}${ri(rt(l[1]), r, s)};`);
      n = i;
      continue;
    }
    (t.push(rn(r)), n++);
  }
  return t.join("\n");
}

async function ro(e: any) {
  try {
    let t = (function (e) {
      let t = (e = n3(e)).split("\n"),
        n = [n4],
        r = 0;
      for (; r < t.length;) {
        let e = t[r],
          i = e.trim();
        if (!i) {
          r++;
          continue;
        }
        if (i.startsWith("data class ")) {
          let { code: e, next: i } = (function (e, t) {
            let n = e[t].trim().match(/^data\s+class\s+(\w+)\s*\((.+)\)/);
            if (!n)
              return {
                code: "// unhandled data class",
                next: t + 1,
              };
            let r = n[1],
              i = n5(n[2]).map((e) => {
                let t = (e = e.trim().replace(/^(?:val|var)\s+/, "")).indexOf(":");
                return -1 !== t ? e.slice(0, t).trim() : e.trim();
              }),
              s = i.join(", "),
              a = i.map((e) => `${e}=\${__toString(${e})}`).join(", "),
              o = i.map((e) => `(o && o.${e} !== undefined ? o.${e} : ${e})`).join(", ");
            return {
              code: `function ${r}(${s}) {
  const __self = {
    ${i.join(", ")},
    __str() { return \`${r}(${a})\`; },
    toString() { return this.__str(); },
    copy(o) { return ${r}(${o}); },
  };
  return __self;
}`,
              next: t + 1,
            };
          })(t, r);
          (n.push(e), (r = i));
          continue;
        }
        if (/^fun\s+\w+/.test(i) || /^fun\s+\w+\.\w+/.test(i)) {
          let { code: e, next: i } = (function (e, t) {
            let n = e[t].trim(),
              r = n.match(/^fun\s+(\w+)\.(\w+)\s*\(/);
            if (r)
              return (function (e, t, n, r) {
                let i = e[t].trim(),
                  s = i.indexOf("("),
                  a = n9(i, s, "(", ")"),
                  o = n7(i.slice(s + 1, a)),
                  l = i.slice(a + 1).trim();
                if (l.startsWith(":")) {
                  let e = 0,
                    t = 1;
                  for (; t < l.length;) {
                    let n = l[t];
                    if ("<([{".includes(n)) e++;
                    else if (">)]}".includes(n)) e--;
                    else if (0 === e && ("=" === n || "{" === n)) break;
                    t++;
                  }
                  l = l.slice(t).trim();
                }
                let u =
                  (
                    {
                      String: "String",
                      Int: "Number",
                      Double: "Number",
                      Float: "Number",
                      Boolean: "Boolean",
                      List: "Array",
                      MutableList: "Array",
                    } as any
                  )[n] || n;
                if (l.startsWith("=")) {
                  let e = rt(l.slice(1).trim()),
                    n = o ? `${o}` : "";
                  return {
                    code: `${u}.prototype.${r} = function(${n}) { return ${e}; };`,
                    next: t + 1,
                  };
                }
                let { bodyLines: c, next: f } = rs(e, t),
                  d = ra(c),
                  h = o ? `${o}` : "";
                return {
                  code: `${u}.prototype.${r} = function(${h}) {
${d}
};`,
                  next: f,
                };
              })(e, t, r[1], r[2]);
            let i = n.match(/^fun\s+(\w+)\s*\(/);
            if (!i)
              return {
                code: rn(e[t]),
                next: t + 1,
              };
            let s = i[1],
              a = n.indexOf("("),
              o = n9(n, a, "(", ")");
            if (-1 === o)
              return {
                code: rn(e[t]),
                next: t + 1,
              };
            let l = n7(n.slice(a + 1, o)),
              u = n.slice(o + 1).trim();
            if (u.startsWith(":")) {
              let e = 0,
                t = 1;
              for (; t < u.length;) {
                let n = u[t];
                if ("<([{".includes(n)) e++;
                else if (">)]}".includes(n)) e--;
                else if (0 === e && ("=" === n || "{" === n)) break;
                t++;
              }
              u = u.slice(t).trim();
            }
            if (u.startsWith("=")) {
              let e = u.slice(1).trim();
              return {
                code: `function ${s}(${l}) { return ${rt(e)}; }`,
                next: t + 1,
              };
            }
            if (u.startsWith("{") && u.endsWith("}")) {
              let e = u
                .slice(1, -1)
                .trim()
                .split(";")
                .map((e: any) => rn(e.trim()))
                .filter(Boolean)
                .join(" ");
              return {
                code: `function ${s}(${l}) { ${e} }`,
                next: t + 1,
              };
            }
            let { bodyLines: c, next: f } = rs(e, t),
              d = ra(c);
            return {
              code: `function ${s}(${l}) {
${d}
}`,
              next: f,
            };
          })(t, r);
          (n.push(e), (r = i));
          continue;
        }
        (n.push(rn(e)), r++);
      }
      return (n.push('\nif (typeof main === "function") main();'), n.join("\n"));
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

async function rl(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = (e = n3(e)).split("\n"),
          n = [],
          r = 0;
        for (; r < t.length;) {
          let e = t[r].trim();
          if (e.startsWith("data class ")) {
            (n.push(t[r]), r++);
            continue;
          }
          if (/^fun\s+\w+/.test(e) && !e.startsWith("fun main")) {
            n.push(t[r]);
            let i = 0;
            for (let t of e) "{" === t ? i++ : "}" === t && i--;
            if (i > 0)
              for (r++; r < t.length && i > 0;) {
                let e = t[r],
                  s = false;
                for (let t of e) {
                  if ('"' === t) {
                    s = !s;
                    continue;
                  }
                  !s && ("{" === t ? i++ : "}" === t && i--);
                }
                (n.push(e), r++);
              }
            else r++;
            continue;
          }
          r++;
        }
        return n.join("\n");
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await ro(t),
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

export const kotlinRunner: Runner = {
  init: n8,
  isReady: function () {
    return n6;
  },
  run: ro,
  runTests: rl,
};
