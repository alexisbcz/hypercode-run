// @ts-nocheck
/* eslint-disable */
/**
 * Hypercode language runtimes.
 *
 * Recovered from the production build of hypercode.run (the original source
 * repository was lost). This file was extracted automatically from the
 * bundled module and machine-formatted; identifiers are still minified.
 * Behavior is identical to the last production deployment.
 *
 * Exports:
 *   runners        - map of courseId -> { init, isReady, run, runTests }
 *   defaultRunner  - fallback runner (Go / yaegi)
 */
let l = !1;
let u = null;
async function c(e) {
  if (!l || !window._yaegiRun)
    return {
      stdout: "",
      stderr: "",
      error: "Go runtime is not loaded. Build the WASM module with: ./scripts/build-wasm.sh",
    };
  try {
    let t = window._yaegiRun(e);
    return { stdout: t.stdout ?? "", stderr: t.stderr ?? "", error: t.error ?? "" };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function f(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e;
        t = (t = (t = t.replace(/^\s*package\s+\w+\s*;?\s*\n/m, "")).replace(
          /^\s*import\s+"[^"]+"\s*\n/gm,
          "",
        )).replace(/^\s*import\s*\([\s\S]*?\)\s*\n/gm, "");
        let n = /func\s+main\s*\(\s*\)\s*\{/.exec(t);
        if (n) {
          let e = n.index,
            r = 0,
            i = e,
            s = !1;
          for (let n = e; n < t.length; n++)
            if ("{" === t[n]) (r++, (s = !0));
            else if ("}" === t[n] && (r--, s && 0 === r)) {
              i = n + 1;
              break;
            }
          t = t.slice(0, e) + t.slice(i);
        }
        return t.trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await c(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({ name: r.name, passed: !s && i.stdout === r.expected, actual: a, expected: r.expected });
  }
  return n;
}
let d = !1;
let h = null;
let p = null;
let m = null;
async function g(t) {
  if (!p || !m) throw Error("Zig compiler not initialized");
  let {
      WASI: n,
      PreopenDirectory: r,
      OpenFile: i,
      File: s,
    } = await import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
    a = new r(".", new Map([["main.zig", new s(new TextEncoder().encode(t))]])),
    o = "",
    l = new TextDecoder("utf-8", { fatal: !1 }),
    u = [
      new i(new s([])),
      new i(new s([])),
      new i(new s([])),
      a,
      new r("/lib", m),
      new r("/cache", new Map()),
    ],
    c = u[1].fd_write;
  u[1].fd_write = function (e) {
    return ((o += l.decode(e, { stream: !0 })), c.call(this, e));
  };
  let f = u[2].fd_write;
  u[2].fd_write = function (e) {
    return ((o += l.decode(e, { stream: !0 })), f.call(this, e));
  };
  let d = new n(
      ["zig.wasm", "build-exe", "main.zig", "-fno-llvm", "-fno-lld", "-fno-ubsan-rt", "-fno-entry"],
      [],
      u,
      { debug: !1 },
    ),
    h = await WebAssembly.instantiate(p, { wasi_snapshot_preview1: d.wasiImport }),
    g = d.start(h);
  if (0 !== g) throw Error(o || `Compilation failed with exit code ${g}`);
  let b = a.dir.contents.get("main.wasm");
  if (!b) throw Error(o || "Compilation produced no output");
  return b.data;
}
async function b(t) {
  let {
      WASI: n,
      PreopenDirectory: r,
      OpenFile: i,
      File: s,
    } = await import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
    a = "",
    o = "",
    l = new TextDecoder("utf-8", { fatal: !1 }),
    u = new i(new s([])),
    c = new i(new s([])),
    f = u.fd_write;
  u.fd_write = function (e) {
    return ((a += l.decode(e, { stream: !0 })), f.call(this, e));
  };
  let d = c.fd_write;
  c.fd_write = function (e) {
    return ((o += l.decode(e, { stream: !0 })), d.call(this, e));
  };
  let h = new n(["main.wasm"], [], [new i(new s([])), u, c, new r(".", new Map())], { debug: !1 }),
    p = await WebAssembly.compile(t),
    m = await WebAssembly.instantiate(p, { wasi_snapshot_preview1: h.wasiImport });
  try {
    h.start(m);
  } catch {}
  return { stdout: a, stderr: o };
}
async function y(e) {
  if (!d)
    return { stdout: "", stderr: "", error: "Zig runtime is not loaded. Please wait for it to initialize." };
  try {
    let t = await g(e),
      n = await b(t);
    return { stdout: n.stdout || n.stderr, stderr: "", error: "" };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function w(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e;
        t = t.replace(/^\s*const\s+std\s*=\s*@import\s*\(\s*"std"\s*\)\s*;\s*\n/m, "");
        let n = /pub\s+fn\s+main\s*\([^)]*\)\s*[^{]*\{/.exec(t);
        if (n) {
          let e = n.index,
            r = 0,
            i = e,
            s = !1;
          for (let n = e; n < t.length; n++)
            if ("{" === t[n]) (r++, (s = !0));
            else if ("}" === t[n] && (r--, s && 0 === r)) {
              i = n + 1;
              break;
            }
          t = t.slice(0, e) + t.slice(i);
        }
        return t.trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await y(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({ name: r.name, passed: !s && i.stdout === r.expected, actual: a, expected: r.expected });
  }
  return n;
}
let v = `
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total DECIMAL(10,2) NOT NULL
);
`;
let x = `
INSERT INTO products (name, price, category) VALUES
  ('Laptop', 999.99, 'Electronics'),
  ('Headphones', 79.99, 'Electronics'),
  ('Coffee Maker', 49.99, 'Kitchen'),
  ('Notebook', 4.99, 'Office'),
  ('Pen Set', 12.99, 'Office'),
  ('Desk Lamp', 34.99, 'Office'),
  ('Water Bottle', 19.99, 'Kitchen'),
  ('Backpack', 59.99, 'Accessories');

INSERT INTO users (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO customers (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO orders (customer_id, product_id, quantity, total) VALUES
  (1, 1, 1, 999.99),
  (1, 2, 2, 159.98),
  (2, 3, 1, 49.99);
`;
function $(e, t, n) {
  switch (e.type) {
    case "rowCount": {
      let t = Number(e.value);
      return { passed: n.length === t, actual: `${n.length} rows`, expected: `${t} rows` };
    }
    case "contains": {
      if (e.columns) {
        let n = t.map((e) => e.toLowerCase());
        return {
          passed: 0 === e.columns.filter((e) => !n.includes(e.toLowerCase())).length,
          actual: `columns: [${t.join(", ")}]`,
          expected: `columns include: [${e.columns.join(", ")}]`,
        };
      }
      let r = String(e.value ?? ""),
        i = n.some((e) => Object.values(e).some((e) => String(e).toLowerCase().includes(r.toLowerCase())));
      return { passed: i, actual: i ? `found "${r}"` : `"${r}" not found`, expected: `contains "${r}"` };
    }
    case "exact": {
      let t = String(e.value ?? ""),
        r = n.length > 0 ? String(Object.values(n[0])[0] ?? "") : "";
      return { passed: r === t, actual: r, expected: t };
    }
    default:
      return {
        passed: n.length > 0,
        actual: n.length > 0 ? `${n.length} rows returned` : "0 rows",
        expected: "at least 1 row",
      };
  }
}
let _ = !1;
let E = null;
async function S(t) {
  if (!_) return { stdout: "", stderr: "", error: "SQL runtime is not loaded." };
  try {
    let { PGlite: n } = await import(/* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"),
      r = new n();
    await r.waitReady;
    try {
      (await r.exec(v), await r.exec(x));
      let e = t.trim(),
        n = await r.query(e),
        i = n.fields?.map((e) => e.name) ?? [],
        s = n.rows ?? [];
      return {
        stdout: (function (e, t) {
          if (0 === e.length || 0 === t.length)
            return 0 === e.length
              ? "(0 rows)\n"
              : e.join(" | ") + "\n" + e.map(() => "---").join("-|-") + "\n(0 rows)\n";
          let n = e.map((e) => {
              let n = t.map((t) => String(t[e] ?? "NULL"));
              return Math.max(e.length, ...n.map((e) => e.length));
            }),
            r = e.map((e, t) => e.padEnd(n[t])).join(" | "),
            i = n.map((e) => "-".repeat(e)).join("-+-"),
            s = t.map((t) => e.map((e, r) => String(t[e] ?? "NULL").padEnd(n[r])).join(" | ")).join("\n");
          return `${r}
${i}
${s}
(${t.length} ${1 === t.length ? "row" : "rows"})
`;
        })(i, s),
        stderr: "",
        error: "",
      };
    } finally {
      await r.close();
    }
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function k(t, n) {
  let r = [];
  for (let i of n)
    try {
      let { PGlite: n } = await import(
          /* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"
        ),
        s = new n();
      await s.waitReady;
      try {
        (await s.exec(v), await s.exec(x));
        let e = (function (e) {
          try {
            return JSON.parse(e);
          } catch {
            return { type: "custom" };
          }
        })(i.expected);
        if (i.code) {
          let n = i.code.split("---VALIDATE---"),
            a = n[0].replace("{{USER_SQL}}", t.trim()),
            o = n[1]?.trim() ?? "";
          if ((await s.exec(a), o)) {
            let t = await s.query(o),
              n = t.fields?.map((e) => e.name) ?? [],
              a = t.rows ?? [],
              l = $(e, n, a);
            r.push({ name: i.name, ...l });
          } else
            r.push({
              name: i.name,
              passed: !0,
              actual: "executed successfully",
              expected: "executed successfully",
            });
        } else {
          let n = await s.query(t.trim()),
            a = n.fields?.map((e) => e.name) ?? [],
            o = n.rows ?? [],
            l = $(e, a, o);
          r.push({ name: i.name, ...l });
        }
      } finally {
        await s.close();
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      r.push({ name: i.name, passed: !1, actual: e, expected: i.expected });
    }
  return r;
}
let L = {
  x0: 0,
  x1: 1,
  x2: 2,
  x3: 3,
  x4: 4,
  x5: 5,
  x6: 6,
  x7: 7,
  x8: 8,
  x9: 9,
  x10: 10,
  x11: 11,
  x12: 12,
  x13: 13,
  x14: 14,
  x15: 15,
  x16: 16,
  x17: 17,
  x18: 18,
  x19: 19,
  x20: 20,
  x21: 21,
  x22: 22,
  x23: 23,
  x24: 24,
  x25: 25,
  x26: 26,
  x27: 27,
  x28: 28,
  x29: 29,
  x30: 30,
  fp: 29,
  lr: 30,
  xzr: 31,
  sp: 31,
};
let C = {
  w0: 0,
  w1: 1,
  w2: 2,
  w3: 3,
  w4: 4,
  w5: 5,
  w6: 6,
  w7: 7,
  w8: 8,
  w9: 9,
  w10: 10,
  w11: 11,
  w12: 12,
  w13: 13,
  w14: 14,
  w15: 15,
  w16: 16,
  w17: 17,
  w18: 18,
  w19: 19,
  w20: 20,
  w21: 21,
  w22: 22,
  w23: 23,
  w24: 24,
  w25: 25,
  w26: 26,
  w27: 27,
  w28: 28,
  w29: 29,
  w30: 30,
  wzr: 31,
};
let N = {
  eq: 0,
  ne: 1,
  cs: 2,
  hs: 2,
  cc: 3,
  lo: 3,
  mi: 4,
  pl: 5,
  vs: 6,
  vc: 7,
  hi: 8,
  ls: 9,
  ge: 10,
  lt: 11,
  gt: 12,
  le: 13,
  al: 14,
};
function R(e) {
  let t = e.toLowerCase();
  if (t in L) {
    let e = L[t];
    return "sp" === t ? { kind: "reg64", reg: e, sp: !0 } : { kind: "reg64", reg: e };
  }
  return t in C ? { kind: "reg32", reg: C[t] } : null;
}
function I(e) {
  let t,
    n = e;
  if ((n.startsWith("#") && (n = n.slice(1)), "" === (n = n.trim()))) return null;
  let r = n.startsWith("-");
  if ((r && (n = n.slice(1)), n.startsWith("0x") || n.startsWith("0X"))) t = BigInt(n);
  else if (n.startsWith("0b") || n.startsWith("0B")) t = BigInt(n);
  else {
    if (!/^\d+$/.test(n)) return null;
    t = BigInt(n);
  }
  return r ? -t : t;
}
function M(e, t) {
  let n = e[t];
  if (!n) return null;
  let r = /^\[(\w+)\]$/.exec(n);
  if (r) {
    let n = r[1].toLowerCase(),
      i = L[n];
    if (void 0 === i) return null;
    let s = "sp" === n,
      a = e[t + 1];
    if (a) {
      let e = I(a);
      if (null !== e)
        return {
          mem: { kind: "mem", base: i, offset: Number(e), preIndex: !1, postIndex: !0, useSP: s },
          consumed: 2,
        };
    }
    return { mem: { kind: "mem", base: i, offset: 0, preIndex: !1, postIndex: !1, useSP: s }, consumed: 1 };
  }
  let i = /^\[(\w+),\s*#?(-?\d+|0x[0-9a-fA-F]+)\]!$/.exec(n);
  if (i) {
    let e = i[1].toLowerCase(),
      t = L[e];
    return void 0 === t
      ? null
      : {
          mem: {
            kind: "mem",
            base: t,
            offset: parseInt(i[2]),
            preIndex: !0,
            postIndex: !1,
            useSP: "sp" === e,
          },
          consumed: 1,
        };
  }
  let s = /^\[(\w+)(?:,\s*#?(-?\d+|0x[0-9a-fA-F]+))?\]$/.exec(n);
  if (s) {
    let e = s[1].toLowerCase(),
      t = L[e];
    return void 0 === t
      ? null
      : {
          mem: {
            kind: "mem",
            base: t,
            offset: s[2] ? parseInt(s[2]) : 0,
            preIndex: !1,
            postIndex: !1,
            useSP: "sp" === e,
          },
          consumed: 1,
        };
  }
  let a = /^\[(\w+),\s*(\w+)\]$/.exec(n);
  if (a) {
    let e = a[1].toLowerCase(),
      t = a[2].toLowerCase(),
      n = L[e],
      r = L[t] ?? C[t];
    return void 0 === n || void 0 === r
      ? null
      : { mem: { kind: "mem_reg", base: n, offsetReg: r, useSP: "sp" === e }, consumed: 1 };
  }
  return null;
}
function A(e) {
  let t = e.split("\n"),
    n = [],
    r = new Map(),
    i = new Map(),
    s = [],
    a = "text",
    o = [];
  for (let e = 0; e < t.length; e++) {
    let n = (function (e) {
      let t = !1;
      for (let n = 0; n < e.length; n++) {
        let r = e[n];
        if (('"' === r && (t = !t), !t && (("/" === r && "/" === e[n + 1]) || ";" === r)))
          return e.slice(0, n);
      }
      return e;
    })(t[e]).trim();
    if (!n) continue;
    let r = { lineNum: e + 1 },
      i = /^(\w+):(.*)$/.exec(n);
    if (i && ((r.label = i[1]), !(n = i[2].trim()))) {
      o.push(r);
      continue;
    }
    if (n.startsWith(".")) {
      let e = /^\.(\w+)\s*(.*)$/.exec(n);
      if (e) {
        let t = e[1].toLowerCase(),
          n = e[2].trim();
        ("text" === t
          ? (r.section = "text")
          : "data" === t
            ? (r.section = "data")
            : "global" === t || "globl" === t || (r.directive = { name: t, args: n }),
          o.push(r));
        continue;
      }
    }
    let s = n.indexOf(" ");
    (-1 === s
      ? (r.instruction = { mnemonic: n, operandsRaw: "" })
      : (r.instruction = { mnemonic: n.slice(0, s), operandsRaw: n.slice(s + 1).trim() }),
      o.push(r));
  }
  a = "text";
  let l = 0,
    u = 0;
  for (let e of o) {
    if (
      (e.section && (a = e.section),
      e.label &&
        ("text" === a ? r.set(e.label, l) : (i.set(e.label, 5242880 + u), r.set(e.label, 5242880 + u))),
      "data" === a && e.directive)
    )
      switch (e.directive.name) {
        case "ascii":
          u += T(e.directive.args).length;
          break;
        case "asciz":
        case "string":
          u += T(e.directive.args).length + 1;
          break;
        case "byte":
          u += e.directive.args.split(",").map((e) => e.trim()).length;
          break;
        case "hword":
        case "short":
        case "2byte":
          u += 2 * e.directive.args.split(",").map((e) => e.trim()).length;
          break;
        case "word":
        case "4byte":
          u += 4 * e.directive.args.split(",").map((e) => e.trim()).length;
          break;
        case "quad":
        case "8byte":
          u += 8 * e.directive.args.split(",").map((e) => e.trim()).length;
          break;
        case "align":
        case "balign": {
          let t = parseInt(e.directive.args) || 4,
            n = u % t;
          0 !== n && (u += t - n);
          break;
        }
        case "skip":
        case "space":
          u += parseInt(e.directive.args) || 1;
      }
    ("text" === a && e.instruction && l++,
      "text" === a && e.directive && ("word" === e.directive.name || "4byte" === e.directive.name) && l++);
  }
  for (let e of ((a = "text"), (u = 0), o)) {
    if ((e.section && (a = e.section), "data" === a && e.directive))
      switch (e.directive.name) {
        case "ascii":
          for (let t of T(e.directive.args)) s.push(t);
          break;
        case "asciz":
        case "string":
          for (let t of T(e.directive.args)) s.push(t);
          s.push(0);
          break;
        case "byte":
          for (let t of e.directive.args.split(",").map((e) => e.trim())) s.push(255 & parseInt(t));
          break;
        case "hword":
        case "short":
        case "2byte":
          for (let t of e.directive.args.split(",").map((e) => e.trim())) {
            let e = parseInt(t);
            s.push(255 & e, (e >> 8) & 255);
          }
          break;
        case "word":
        case "4byte":
          for (let t of e.directive.args.split(",").map((e) => e.trim())) {
            let e = parseInt(t);
            s.push(255 & e, (e >> 8) & 255, (e >> 16) & 255, (e >> 24) & 255);
          }
          break;
        case "quad":
        case "8byte":
          for (let t of e.directive.args.split(",").map((e) => e.trim())) {
            let e = BigInt(t.startsWith("0x") ? t : parseInt(t));
            for (let t = 0; t < 8; t++) s.push(Number((e >> BigInt(8 * t)) & 255n));
          }
          break;
        case "align":
        case "balign": {
          let t = parseInt(e.directive.args) || 4;
          for (; s.length % t != 0;) s.push(0);
          break;
        }
        case "skip":
        case "space": {
          let t = e.directive.args.split(",").map((e) => e.trim()),
            n = parseInt(t[0]) || 1,
            r = t[1] ? 255 & parseInt(t[1]) : 0;
          for (let e = 0; e < n; e++) s.push(r);
        }
      }
    if ("text" === a && e.instruction) {
      let t = (function (e, t, n) {
        let r = e.toLowerCase(),
          i = t
            ? (function (e) {
                let t = [],
                  n = "",
                  r = 0;
                for (let i of e)
                  "[" === i
                    ? (r++, (n += i))
                    : "]" === i
                      ? (r--, (n += i))
                      : "," === i && 0 === r
                        ? (t.push(n.trim()), (n = ""))
                        : (n += i);
                return (n.trim() && t.push(n.trim()), t);
              })(t)
            : [],
          s = [];
        if (r.startsWith("b.")) {
          let e = r.slice(2),
            t = N[e];
          if (void 0 === t) throw Error(`Line ${n}: Unknown condition: ${e}`);
          return (
            s.push({ kind: "cond", code: t }),
            i[0] && s.push({ kind: "label", name: i[0] }),
            { op: "b.cond", operands: s, line: n }
          );
        }
        switch (r) {
          case "mov":
          case "movz":
          case "movk":
          case "movn": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Invalid register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (t) s.push(t);
            else {
              let e = I(i[1]);
              if (null === e) throw Error(`Line ${n}: Invalid operand: ${i[1]}`);
              s.push({ kind: "imm", value: e });
            }
            if (i[2]) {
              let e,
                t,
                n =
                  ((e = i[2].toLowerCase().trim()),
                  (t = /^(lsl|lsr|asr)\s+#?(\d+)$/.exec(e)) ? { type: t[1], amount: parseInt(t[2]) } : null);
              n && s.push({ kind: "shift", ...n });
            }
            return { op: r, operands: s, line: n };
          }
          case "add":
          case "sub":
          case "adds":
          case "subs":
          case "and":
          case "ands":
          case "orr":
          case "eor":
          case "lsl":
          case "lsr":
          case "asr":
            for (let e = 0; e < Math.min(i.length, 3); e++) {
              let t = R(i[e]);
              if (t) s.push(t);
              else {
                let t = I(i[e]);
                if (null !== t) s.push({ kind: "imm", value: t });
                else throw Error(`Line ${n}: Invalid operand: ${i[e]}`);
              }
            }
            return { op: r, operands: s, line: n };
          case "mul":
          case "sdiv":
          case "udiv":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return { op: r, operands: s, line: n };
          case "neg":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return { op: r, operands: s, line: n };
          case "mvn":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return { op: r, operands: s, line: n };
          case "cmp":
          case "cmn": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (t) s.push(t);
            else {
              let e = I(i[1]);
              if (null === e) throw Error(`Line ${n}: Invalid operand: ${i[1]}`);
              s.push({ kind: "imm", value: e });
            }
            return { op: r, operands: s, line: n };
          }
          case "sxtw": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Invalid register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (!t) throw Error(`Line ${n}: Invalid register: ${i[1]}`);
            return (s.push(t), { op: r, operands: s, line: n });
          }
          case "uxtb":
          case "uxth": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Invalid register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (!t) throw Error(`Line ${n}: Invalid register: ${i[1]}`);
            return (s.push(t), { op: r, operands: s, line: n });
          }
          case "tst": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (t) s.push(t);
            else {
              let e = I(i[1]);
              if (null === e) throw Error(`Line ${n}: Invalid operand: ${i[1]}`);
              s.push({ kind: "imm", value: e });
            }
            return { op: r, operands: s, line: n };
          }
          case "madd":
          case "msub":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return { op: r, operands: s, line: n };
          case "cset": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            s.push(e);
            let t = N[i[1].toLowerCase()];
            if (void 0 === t) throw Error(`Line ${n}: Unknown condition: ${i[1]}`);
            return (s.push({ kind: "cond", code: t }), { op: r, operands: s, line: n });
          }
          case "csel":
          case "csinc":
          case "csinv":
          case "csneg": {
            for (let e = 0; e < 3; e++) {
              let t = R(i[e]);
              if (!t) throw Error(`Line ${n}: Expected register: ${i[e]}`);
              s.push(t);
            }
            let e = N[i[3].toLowerCase()];
            if (void 0 === e) throw Error(`Line ${n}: Unknown condition: ${i[3]}`);
            return (s.push({ kind: "cond", code: e }), { op: r, operands: s, line: n });
          }
          case "ldr":
          case "ldrb":
          case "ldrh":
          case "ldrsw":
          case "str":
          case "strb":
          case "strh": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            if ((s.push(e), i[1] && i[1].startsWith("="))) {
              let e = i[1].slice(1);
              return (s.push({ kind: "label", name: e }), { op: r + "_label", operands: s, line: n });
            }
            let t = M(i, 1);
            if (!t) throw Error(`Line ${n}: Invalid memory operand: ${i.slice(1).join(", ")}`);
            return (s.push(t.mem), { op: r, operands: s, line: n });
          }
          case "ldp":
          case "stp": {
            let e = R(i[0]),
              t = R(i[1]);
            if (!e || !t) throw Error(`Line ${n}: Expected two registers`);
            (s.push(e), s.push(t));
            let a = M(i, 2);
            if (!a) throw Error(`Line ${n}: Invalid memory operand: ${i.slice(2).join(", ")}`);
            return (s.push(a.mem), { op: r, operands: s, line: n });
          }
          case "b":
          case "bl":
            return (s.push({ kind: "label", name: i[0] }), { op: r, operands: s, line: n });
          case "br":
          case "blr": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (s.push(e), { op: r, operands: s, line: n });
          }
          case "ret":
            if (i[0]) {
              let e = R(i[0]);
              e && s.push(e);
            }
            return { op: r, operands: s, line: n };
          case "cbz":
          case "cbnz": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (s.push(e), s.push({ kind: "label", name: i[1] }), { op: r, operands: s, line: n });
          }
          case "svc": {
            let e = I(i[0]);
            if (null === e) throw Error(`Line ${n}: Expected immediate: ${i[0]}`);
            return (s.push({ kind: "imm", value: e }), { op: r, operands: s, line: n });
          }
          case "nop":
            return { op: r, operands: [], line: n };
          case "adr":
          case "adrp": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (s.push(e), s.push({ kind: "label", name: i[1] }), { op: r, operands: s, line: n });
          }
          default:
            throw Error(`Line ${n}: Unknown instruction: ${e}`);
        }
      })(e.instruction.mnemonic, e.instruction.operandsRaw, e.lineNum);
      n.push(t);
    }
    if ("text" === a && e.directive && ("word" === e.directive.name || "4byte" === e.directive.name)) {
      let t = e.directive.args.trim(),
        r = t.startsWith("0x") || t.startsWith("0X") ? parseInt(t, 16) : parseInt(t, 10);
      n.push({ op: "rawword", operands: [{ kind: "imm", value: BigInt(r >>> 0) }], line: e.lineNum });
    }
  }
  return { instructions: n, dataSegment: new Uint8Array(s), dataBase: 5242880, labels: r, codeBase: 4194304 };
}
function T(e) {
  let t = [],
    n = /^"(.*)"$/.exec(e.trim());
  if (!n) return new Uint8Array(0);
  let r = n[1];
  for (let e = 0; e < r.length; e++)
    if ("\\" === r[e] && e + 1 < r.length)
      switch (r[++e]) {
        case "n":
          t.push(10);
          break;
        case "t":
          t.push(9);
          break;
        case "r":
          t.push(13);
          break;
        case "0":
          t.push(0);
          break;
        case "\\":
          t.push(92);
          break;
        case '"':
          t.push(34);
          break;
        default:
          t.push(r.charCodeAt(e));
      }
    else t.push(r.charCodeAt(e));
  return new Uint8Array(t);
}
class D {
  regs = new BigInt64Array(32);
  pc = 0;
  n = !1;
  z = !1;
  c = !1;
  v = !1;
  _sp = BigInt(6291200);
  reset() {
    (this.regs.fill(0n),
      (this.pc = 0),
      (this.n = !1),
      (this.z = !1),
      (this.c = !1),
      (this.v = !1),
      (this._sp = BigInt(6291200)));
  }
  getX(e) {
    return 31 === e ? 0n : this.regs[e];
  }
  setX(e, t) {
    31 !== e && (this.regs[e] = t);
  }
  getW(e) {
    return 31 === e ? 0 : Number(BigInt.asUintN(32, this.regs[e]));
  }
  setW(e, t) {
    31 !== e && (this.regs[e] = BigInt(t >>> 0));
  }
  getSP() {
    return this._sp;
  }
  setSP(e) {
    this._sp = e;
  }
  getXOrSP(e) {
    return 31 === e ? this._sp : this.regs[e];
  }
  setXOrSP(e, t) {
    if (31 === e) {
      this._sp = t;
      return;
    }
    this.regs[e] = t;
  }
  setFlags64(e) {
    let t = BigInt.asUintN(64, e);
    ((this.n = t >> 63n === 1n), (this.z = 0n === t));
  }
  setFlagsAddition(e, t) {
    let n = BigInt.asUintN(64, e + t);
    ((this.n = n >> 63n === 1n),
      (this.z = 0n === n),
      (this.c = BigInt.asUintN(65, BigInt.asUintN(64, e) + BigInt.asUintN(64, t)) > 0xffffffffffffffffn));
    let r = BigInt.asIntN(64, e),
      i = BigInt.asIntN(64, t),
      s = BigInt.asIntN(64, n);
    this.v = (r >= 0n && i >= 0n && s < 0n) || (r < 0n && i < 0n && s >= 0n);
  }
  setFlagsSubtraction(e, t) {
    let n = BigInt.asUintN(64, e - t);
    ((this.n = n >> 63n === 1n),
      (this.z = 0n === n),
      (this.c = BigInt.asUintN(64, e) >= BigInt.asUintN(64, t)));
    let r = BigInt.asIntN(64, e),
      i = BigInt.asIntN(64, t),
      s = BigInt.asIntN(64, n);
    this.v = (r >= 0n && i < 0n && s < 0n) || (r < 0n && i >= 0n && s >= 0n);
  }
  setFlagsAddition32(e, t) {
    let n = BigInt.asUintN(32, e) + BigInt.asUintN(32, t),
      r = BigInt.asUintN(32, n);
    ((this.n = r >> 31n === 1n), (this.z = 0n === r), (this.c = n > 4294967295n));
    let i = BigInt.asIntN(32, e),
      s = BigInt.asIntN(32, t),
      a = BigInt.asIntN(32, r);
    this.v = (i >= 0n && s >= 0n && a < 0n) || (i < 0n && s < 0n && a >= 0n);
  }
  setFlagsSubtraction32(e, t) {
    let n = BigInt.asUintN(32, BigInt.asUintN(32, e) - BigInt.asUintN(32, t));
    ((this.n = n >> 31n === 1n),
      (this.z = 0n === n),
      (this.c = BigInt.asUintN(32, e) >= BigInt.asUintN(32, t)));
    let r = BigInt.asIntN(32, e),
      i = BigInt.asIntN(32, t),
      s = BigInt.asIntN(32, n);
    this.v = (r >= 0n && i < 0n && s < 0n) || (r < 0n && i >= 0n && s >= 0n);
  }
  checkCondition(e) {
    switch (e) {
      case 0:
        return this.z;
      case 1:
        return !this.z;
      case 2:
        return this.c;
      case 3:
        return !this.c;
      case 4:
        return this.n;
      case 5:
        return !this.n;
      case 6:
        return this.v;
      case 7:
        return !this.v;
      case 8:
        return this.c && !this.z;
      case 9:
        return !this.c || this.z;
      case 10:
        return this.n === this.v;
      case 11:
        return this.n !== this.v;
      case 12:
        return !this.z && this.n === this.v;
      case 13:
        return this.z || this.n !== this.v;
      case 14:
        return !0;
      default:
        return !1;
    }
  }
}
class X {
  buf;
  view;
  constructor() {
    ((this.buf = new ArrayBuffer(2097152)), (this.view = new DataView(this.buf)));
  }
  reset() {
    new Uint8Array(this.buf).fill(0);
  }
  offset(e) {
    let t = e - 4194304;
    if (t < 0 || t >= 2097152) throw Error(`Memory access out of bounds: 0x${e.toString(16)}`);
    return t;
  }
  readByte(e) {
    return this.view.getUint8(this.offset(e));
  }
  writeByte(e, t) {
    this.view.setUint8(this.offset(e), 255 & t);
  }
  read32(e) {
    return this.view.getInt32(this.offset(e), !0);
  }
  write32(e, t) {
    this.view.setInt32(this.offset(e), t, !0);
  }
  read64(e) {
    return this.view.getBigInt64(this.offset(e), !0);
  }
  write64(e, t) {
    this.view.setBigInt64(this.offset(e), t, !0);
  }
  readU16(e) {
    return this.view.getUint16(this.offset(e), !0);
  }
  writeU16(e, t) {
    this.view.setUint16(this.offset(e), 65535 & t, !0);
  }
  readU32(e) {
    return this.view.getUint32(this.offset(e), !0);
  }
  writeU32(e, t) {
    this.view.setUint32(this.offset(e), t >>> 0, !0);
  }
  writeBytes(e, t) {
    let n = this.offset(e);
    new Uint8Array(this.buf, n, t.length).set(t);
  }
  readBytes(e, t) {
    let n = this.offset(e);
    return new Uint8Array(this.buf.slice(n, n + t));
  }
}
let j = new TextDecoder();
let O = new TextEncoder();
function B(e) {
  let t = new ArrayBuffer(8);
  return (new DataView(t).setBigUint64(0, BigInt.asUintN(64, e), !0), new DataView(t).getFloat64(0, !0));
}
function P(e) {
  let t = new ArrayBuffer(8);
  return (new DataView(t).setFloat64(0, e, !0), new DataView(t).getBigUint64(0, !0));
}
function z(e) {
  if ("reg64" === e.kind || "reg32" === e.kind) return e.reg;
  throw Error(`Expected register operand, got ${e.kind}`);
}
function U(e) {
  return "reg64" === e.kind && !0 === e.sp;
}
function W(e, t) {
  let n = z(e);
  return U(e) ? t.getSP() : "reg32" === e.kind ? BigInt(t.getW(n)) : t.getX(n);
}
function F(e, t, n) {
  let r = z(e);
  U(e) ? t.setSP(n) : "reg32" === e.kind ? t.setW(r, Number(BigInt.asUintN(32, n))) : t.setX(r, n);
}
function H(e) {
  if ("imm" === e.kind) return e.value;
  throw Error(`Expected immediate operand, got ${e.kind}`);
}
function V(e, t) {
  if ("mem_reg" === e.kind)
    return {
      addr:
        Number(BigInt.asUintN(64, e.useSP ? t.getSP() : t.getXOrSP(e.base))) +
        Number(BigInt.asIntN(64, t.getX(e.offsetReg))),
      preWrite: null,
      postWrite: null,
    };
  let n = (function (e) {
      if ("mem" === e.kind) return e;
      throw Error(`Expected memory operand, got ${e.kind}`);
    })(e),
    r = Number(BigInt.asUintN(64, n.useSP ? t.getSP() : t.getXOrSP(n.base)));
  if (n.preIndex)
    return {
      addr: (r += n.offset),
      preWrite: () => {
        n.useSP ? t.setSP(BigInt(r)) : t.setXOrSP(n.base, BigInt(r));
      },
      postWrite: null,
    };
  let i = r + (n.postIndex ? 0 : n.offset);
  if (n.postIndex) {
    let e = r + n.offset;
    return {
      addr: i,
      preWrite: null,
      postWrite: () => {
        n.useSP ? t.setSP(BigInt(e)) : t.setXOrSP(n.base, BigInt(e));
      },
    };
  }
  return { addr: i, preWrite: null, postWrite: null };
}
function G(e) {
  let t = new D(),
    n = new X(),
    r = new Float64Array(32),
    i = "";
  (e.dataSegment.length > 0 && n.writeBytes(e.dataBase, e.dataSegment), (t.pc = e.labels.get("_start") ?? 0));
  let s = 0;
  for (; t.pc >= 0 && t.pc < e.instructions.length;) {
    if (s++ > 5e6) return { stdout: i, error: "Execution limit exceeded (infinite loop?)", exitCode: 1 };
    let a = e.instructions[t.pc],
      o = a.operands,
      l = t.pc + 1;
    try {
      switch (a.op) {
        case "mov":
          if ("imm" === o[1].kind) {
            let e = o[1].value;
            F(o[0], t, "reg32" === o[0].kind ? BigInt.asUintN(32, e) : e);
          } else {
            let e = W(o[1], t);
            F(o[0], t, "reg32" === o[0].kind ? BigInt.asUintN(32, e) : e);
          }
          break;
        case "movz": {
          let e = z(o[0]),
            n = H(o[1]);
          (o[2]?.kind === "shift" && "lsl" === o[2].type && (n <<= BigInt(o[2].amount)),
            "reg32" === o[0].kind
              ? t.setW(e, Number(BigInt.asUintN(32, n)))
              : t.setX(e, BigInt.asUintN(64, n)));
          break;
        }
        case "movn": {
          let e = z(o[0]),
            n = H(o[1]);
          o[2]?.kind === "shift" && "lsl" === o[2].type && (n <<= BigInt(o[2].amount));
          let r = BigInt.asUintN(64, ~n);
          "reg32" === o[0].kind ? t.setW(e, Number(BigInt.asUintN(32, r))) : t.setX(e, r);
          break;
        }
        case "movk": {
          let e = z(o[0]),
            n = BigInt.asUintN(16, H(o[1])),
            r = 0;
          o[2]?.kind === "shift" && "lsl" === o[2].type && (r = o[2].amount);
          let i = BigInt(r),
            s = ~(65535n << i),
            a = (BigInt.asUintN(64, t.getX(e)) & BigInt.asUintN(64, s)) | (n << i);
          t.setX(e, BigInt.asUintN(64, a));
          break;
        }
        case "add": {
          let e,
            n = W(o[1], t);
          ((e = "imm" === o[2].kind ? o[2].value : W(o[2], t)), F(o[0], t, BigInt.asUintN(64, n + e)));
          break;
        }
        case "adds": {
          let e,
            n = z(o[0]),
            r = z(o[1]),
            i = t.getX(r);
          e = "imm" === o[2].kind ? o[2].value : t.getX(z(o[2]));
          let s = BigInt.asUintN(64, i + e);
          (t.setX(n, s), t.setFlagsAddition(i, e));
          break;
        }
        case "sub": {
          let e,
            n = W(o[1], t);
          ((e = "imm" === o[2].kind ? o[2].value : W(o[2], t)), F(o[0], t, BigInt.asUintN(64, n - e)));
          break;
        }
        case "subs": {
          let e,
            n = z(o[0]),
            r = z(o[1]),
            i = t.getX(r);
          e = "imm" === o[2].kind ? o[2].value : t.getX(z(o[2]));
          let s = BigInt.asUintN(64, i - e);
          (t.setX(n, s), t.setFlagsSubtraction(i, e));
          break;
        }
        case "mul": {
          let e = z(o[0]),
            n = BigInt.asIntN(64, t.getX(z(o[1]))),
            r = BigInt.asIntN(64, t.getX(z(o[2])));
          t.setX(e, BigInt.asUintN(64, n * r));
          break;
        }
        case "sdiv": {
          let e = z(o[0]),
            n = BigInt.asIntN(64, t.getX(z(o[1]))),
            r = BigInt.asIntN(64, t.getX(z(o[2])));
          if (0n === r) t.setX(e, 0n);
          else {
            let i = n / r;
            t.setX(e, BigInt.asUintN(64, i));
          }
          break;
        }
        case "udiv": {
          let e = z(o[0]),
            n = BigInt.asUintN(64, t.getX(z(o[1]))),
            r = BigInt.asUintN(64, t.getX(z(o[2])));
          0n === r ? t.setX(e, 0n) : t.setX(e, n / r);
          break;
        }
        case "neg": {
          let e = z(o[0]),
            n = t.getX(z(o[1]));
          t.setX(e, BigInt.asUintN(64, -n));
          break;
        }
        case "and": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, r & e)));
          break;
        }
        case "ands": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]));
          let i = BigInt.asUintN(64, r & e);
          (t.setX(n, i), t.setFlags64(i));
          break;
        }
        case "orr": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, r | e)));
          break;
        }
        case "eor": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, r ^ e)));
          break;
        }
        case "mvn": {
          let e = z(o[0]),
            n = t.getX(z(o[1]));
          t.setX(e, BigInt.asUintN(64, ~n));
          break;
        }
        case "lsl": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? o[2].value : BigInt.asUintN(6, t.getX(z(o[2])))),
            t.setX(n, BigInt.asUintN(64, r << e)));
          break;
        }
        case "lsr": {
          let e,
            n = z(o[0]),
            r = BigInt.asUintN(64, t.getX(z(o[1])));
          ((e = "imm" === o[2].kind ? o[2].value : BigInt.asUintN(6, t.getX(z(o[2])))), t.setX(n, r >> e));
          break;
        }
        case "asr": {
          let e,
            n = z(o[0]),
            r = BigInt.asIntN(64, t.getX(z(o[1])));
          ((e = "imm" === o[2].kind ? o[2].value : BigInt.asUintN(6, t.getX(z(o[2])))),
            t.setX(n, BigInt.asUintN(64, r >> e)));
          break;
        }
        case "cmp": {
          let e,
            n = "reg32" === o[0].kind,
            r = n ? BigInt(t.getW(z(o[0]))) : t.getX(z(o[0]));
          ((e =
            "imm" === o[1].kind
              ? n
                ? BigInt.asUintN(32, o[1].value)
                : o[1].value
              : n
                ? BigInt(t.getW(z(o[1])))
                : t.getX(z(o[1]))),
            n ? t.setFlagsSubtraction32(r, e) : t.setFlagsSubtraction(r, e));
          break;
        }
        case "cmn": {
          let e,
            n = "reg32" === o[0].kind,
            r = n ? BigInt(t.getW(z(o[0]))) : t.getX(z(o[0]));
          ((e =
            "imm" === o[1].kind
              ? n
                ? BigInt.asUintN(32, o[1].value)
                : o[1].value
              : n
                ? BigInt(t.getW(z(o[1])))
                : t.getX(z(o[1]))),
            n ? t.setFlagsAddition32(r, e) : t.setFlagsAddition(r, e));
          break;
        }
        case "ldr": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), "reg32" === o[0].kind ? t.setW(e, n.readU32(r)) : t.setX(e, n.read64(r)), s && s());
          break;
        }
        case "ldr_label": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "ldrb": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), t.setX(e, BigInt(n.readByte(r))), s && s());
          break;
        }
        case "ldrb_label": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "str": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), "reg32" === o[0].kind ? n.writeU32(r, t.getW(e)) : n.write64(r, t.getX(e)), s && s());
          break;
        }
        case "strb": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), n.writeByte(r, Number(BigInt.asUintN(8, t.getX(e)))), s && s());
          break;
        }
        case "ldrh": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), t.setX(e, BigInt(n.readU16(r))), s && s());
          break;
        }
        case "ldrh_label": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "strh": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          (i && i(), n.writeU16(r, Number(BigInt.asUintN(16, t.getX(e)))), s && s());
          break;
        }
        case "ldrsw": {
          let e = z(o[0]),
            { addr: r, preWrite: i, postWrite: s } = V(o[1], t);
          i && i();
          let a = n.read32(r);
          (t.setX(e, BigInt(a)), s && s());
          break;
        }
        case "ldrsw_label": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "sxtw": {
          let e = z(o[0]),
            n = z(o[1]),
            r = 0 | t.getW(n);
          t.setX(e, BigInt(r));
          break;
        }
        case "uxtb": {
          let e = z(o[0]),
            n = z(o[1]),
            r = 255 & t.getW(n);
          t.setW(e, r);
          break;
        }
        case "uxth": {
          let e = z(o[0]),
            n = z(o[1]),
            r = 65535 & t.getW(n);
          t.setW(e, r);
          break;
        }
        case "tst": {
          let e,
            n = t.getX(z(o[0]));
          e = "imm" === o[1].kind ? BigInt.asUintN(64, o[1].value) : t.getX(z(o[1]));
          let r = BigInt.asUintN(64, n & e);
          t.setFlags64(r);
          break;
        }
        case "madd": {
          let e = z(o[0]),
            n = BigInt.asIntN(64, t.getX(z(o[1]))),
            r = BigInt.asIntN(64, t.getX(z(o[2]))),
            i = BigInt.asIntN(64, t.getX(z(o[3])));
          t.setX(e, BigInt.asUintN(64, i + n * r));
          break;
        }
        case "msub": {
          let e = z(o[0]),
            n = BigInt.asIntN(64, t.getX(z(o[1]))),
            r = BigInt.asIntN(64, t.getX(z(o[2]))),
            i = BigInt.asIntN(64, t.getX(z(o[3])));
          t.setX(e, BigInt.asUintN(64, i - n * r));
          break;
        }
        case "cset": {
          let e = o[1].code,
            n = t.checkCondition(e) ? 1n : 0n;
          F(o[0], t, n);
          break;
        }
        case "csel": {
          let e = o[3].code,
            n = t.checkCondition(e) ? W(o[1], t) : W(o[2], t);
          F(o[0], t, n);
          break;
        }
        case "csinc": {
          let e = o[3].code,
            n = t.checkCondition(e) ? W(o[1], t) : W(o[2], t) + 1n;
          F(o[0], t, BigInt.asUintN(64, n));
          break;
        }
        case "csinv": {
          let e = o[3].code,
            n = t.checkCondition(e) ? W(o[1], t) : BigInt.asUintN(64, ~W(o[2], t));
          F(o[0], t, n);
          break;
        }
        case "csneg": {
          let e = o[3].code,
            n = t.checkCondition(e) ? W(o[1], t) : BigInt.asUintN(64, -W(o[2], t));
          F(o[0], t, n);
          break;
        }
        case "ldp": {
          let e = z(o[0]),
            r = z(o[1]),
            { addr: i, preWrite: s, postWrite: a } = V(o[2], t);
          (s && s(), t.setX(e, n.read64(i)), t.setX(r, n.read64(i + 8)), a && a());
          break;
        }
        case "stp": {
          let e = z(o[0]),
            r = z(o[1]),
            { addr: i, preWrite: s, postWrite: a } = V(o[2], t);
          (s && s(), n.write64(i, t.getX(e)), n.write64(i + 8, t.getX(r)), a && a());
          break;
        }
        case "b": {
          let t = o[0].name,
            n = e.labels.get(t);
          if (void 0 === n) throw Error(`Line ${a.line}: Undefined label: ${t}`);
          l = n;
          break;
        }
        case "bl": {
          let n = o[0].name,
            r = e.labels.get(n);
          if (void 0 === r) throw Error(`Line ${a.line}: Undefined label: ${n}`);
          (t.setX(30, BigInt(t.pc + 1)), (l = r));
          break;
        }
        case "br":
          l = Number(t.getX(z(o[0])));
          break;
        case "blr": {
          let e = Number(t.getX(z(o[0])));
          (t.setX(30, BigInt(t.pc + 1)), (l = e));
          break;
        }
        case "ret": {
          let e = o.length > 0 ? z(o[0]) : 30;
          l = Number(t.getX(e));
          break;
        }
        case "b.cond": {
          let n = o[0].code,
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.checkCondition(n) && (l = i);
          break;
        }
        case "cbz": {
          let n = t.getX(z(o[0])),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          0n === n && (l = i);
          break;
        }
        case "cbnz": {
          let n = t.getX(z(o[0])),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          0n !== n && (l = i);
          break;
        }
        case "svc": {
          let e = (function (e, t) {
            let n = Number(BigInt.asUintN(64, e.getX(8))),
              r = { exit: !1, exitCode: 0, stdout: "" };
            switch (n) {
              case 64: {
                let n = Number(e.getX(0)),
                  i = Number(BigInt.asUintN(64, e.getX(1))),
                  s = Number(BigInt.asUintN(64, e.getX(2)));
                if (1 === n || 2 === n) {
                  let e = t.readBytes(i, s);
                  r.stdout = j.decode(e);
                }
                e.setX(0, BigInt(s));
                break;
              }
              case 93:
                ((r.exit = !0), (r.exitCode = Number(BigInt.asIntN(64, e.getX(0)))));
                break;
              case 200: {
                let n = e.getX(0),
                  r = Number(BigInt.asUintN(64, e.getX(1))),
                  i = Number(BigInt.asUintN(64, e.getX(2))),
                  s = B(n).toFixed(Math.min(r, 20)),
                  a = O.encode(s);
                (t.writeBytes(i, a), e.setX(0, BigInt(a.length)));
                break;
              }
              case 201:
                e.setX(0, P(Math.sqrt(B(e.getX(0)))));
                break;
              case 202:
                e.setX(0, P(Math.sin(B(e.getX(0)))));
                break;
              case 203:
                e.setX(0, P(Math.cos(B(e.getX(0)))));
                break;
              case 204:
                e.setX(0, P(Math.abs(B(e.getX(0)))));
                break;
              case 205:
                e.setX(0, P(Math.floor(B(e.getX(0)))));
                break;
              case 206:
                e.setX(0, P(Math.ceil(B(e.getX(0)))));
                break;
              case 207: {
                let t = B(e.getX(0)),
                  n = B(e.getX(1));
                e.setX(0, P(Math.atan2(t, n)));
                break;
              }
              case 208: {
                let t = B(e.getX(0)),
                  n = B(e.getX(1));
                e.setX(0, P(Math.pow(t, n)));
                break;
              }
              case 209:
                e.setX(0, P(Math.log(B(e.getX(0)))));
                break;
              case 210:
                e.setX(0, P(Math.exp(B(e.getX(0)))));
                break;
              case 211:
                e.setX(0, P(Math.tan(B(e.getX(0)))));
                break;
              case 212:
                e.setX(0, P(Math.asin(B(e.getX(0)))));
                break;
              case 213:
                e.setX(0, P(Math.acos(B(e.getX(0)))));
                break;
              case 214:
                e.setX(0, P(Math.atan(B(e.getX(0)))));
                break;
              case 215: {
                let t = B(e.getX(0)),
                  n = B(e.getX(1));
                e.setX(0, P(Math.min(t, n)));
                break;
              }
              case 216: {
                let t = B(e.getX(0)),
                  n = B(e.getX(1));
                e.setX(0, P(Math.max(t, n)));
                break;
              }
              case 217:
                e.setX(0, P(Math.round(B(e.getX(0)))));
                break;
              case 218:
                e.setX(0, P(Math.trunc(B(e.getX(0)))));
                break;
              case 219:
                e.setX(0, P(Math.log2(B(e.getX(0)))));
                break;
              case 220:
                e.setX(0, P(Math.log10(B(e.getX(0)))));
                break;
              default:
                throw Error(`Unsupported syscall: ${n}`);
            }
            return r;
          })(t, n);
          if ((e.stdout && (i += e.stdout), e.exit)) return { stdout: i, error: "", exitCode: e.exitCode };
          break;
        }
        case "adr":
        case "adrp": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (void 0 === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "nop":
          break;
        case "rawword": {
          let e = Number(H(o[0]));
          !(function (e, t, n, r) {
            if ((0xff200c00 & e) == 0x1e200800) {
              let n = 31 & e,
                r = (e >> 5) & 31,
                i = (e >> 16) & 31;
              switch ((e >> 12) & 15) {
                case 0:
                  t[n] = t[r] * t[i];
                  break;
                case 1:
                  t[n] = t[r] / t[i];
                  break;
                case 2:
                  t[n] = t[r] + t[i];
                  break;
                case 3:
                  t[n] = t[r] - t[i];
                  break;
                case 4:
                  t[n] = Math.max(t[r], t[i]);
                  break;
                case 5:
                  t[n] = Math.min(t[r], t[i]);
              }
              return;
            }
            if ((0xff207c00 & e) == 0x1e204000) {
              let n = 31 & e,
                r = (e >> 5) & 31;
              switch ((e >> 15) & 63) {
                case 0:
                  t[n] = t[r];
                  break;
                case 1:
                  t[n] = Math.abs(t[r]);
                  break;
                case 2:
                  t[n] = -t[r];
                  break;
                case 3:
                  t[n] = Math.sqrt(t[r]);
                  break;
                case 8:
                case 12:
                  t[n] = Math.round(t[r]);
                  break;
                case 9:
                  t[n] = Math.ceil(t[r]);
                  break;
                case 10:
                  t[n] = Math.floor(t[r]);
                  break;
                case 11:
                  t[n] = Math.trunc(t[r]);
              }
              return;
            }
            if ((0xff20fc07 & e) == 0x1e202000) {
              let r = t[(e >> 5) & 31],
                i = t[(e >> 16) & 31];
              ((n.n = r < i), (n.z = r === i), (n.c = r >= i), (n.v = isNaN(r) || isNaN(i)));
              return;
            }
            if ((0xff20fc1f & e) == 0x1e202008) {
              let r = t[(e >> 5) & 31];
              ((n.n = r < 0), (n.z = 0 === r), (n.c = r >= 0), (n.v = isNaN(r)));
              return;
            }
            if ((0xfffffc00 & e) >>> 0 == 0x9e780000) {
              let r = Math.trunc(t[(e >> 5) & 31]);
              n.setX(31 & e, isNaN(r) ? 0n : BigInt(r));
              return;
            }
            if ((0xfffffc00 & e) == 0x1e780000) return n.setW(31 & e, 0 | Math.trunc(t[(e >> 5) & 31]));
            if ((0xfffffc00 & e) >>> 0 == 0x9e620000) {
              t[31 & e] = Number(BigInt.asIntN(64, n.getX((e >> 5) & 31)));
              return;
            }
            if ((0xfffffc00 & e) == 0x1e620000) {
              t[31 & e] = 0 | n.getW((e >> 5) & 31);
              return;
            }
            if ((0xfffffc00 & e) >>> 0 == 0x9e630000) {
              t[31 & e] = Number(BigInt.asUintN(64, n.getX((e >> 5) & 31)));
              return;
            }
            if ((0xfffffc00 & e) >>> 0 == 0x9e660000) {
              let r = new ArrayBuffer(8);
              (new DataView(r).setFloat64(0, t[(e >> 5) & 31], !0),
                n.setX(31 & e, new DataView(r).getBigUint64(0, !0)));
              return;
            }
            if ((0xfffffc00 & e) >>> 0 == 0x9e670000) {
              let r = new ArrayBuffer(8);
              (new DataView(r).setBigUint64(0, BigInt.asUintN(64, n.getX((e >> 5) & 31)), !0),
                (t[31 & e] = new DataView(r).getFloat64(0, !0)));
              return;
            }
            if ((0xffe0fc00 & e) == 0x1e201000) {
              let n = (e >> 13) & 255,
                r =
                  (BigInt((n >> 7) & 1) << 63n) |
                  (BigInt(((n >> 6) & 1 ? 1020 : 1024) | ((n >> 4) & 3)) << 52n) |
                  BigInt((15 & n) << 48),
                i = new ArrayBuffer(8);
              (new DataView(i).setBigUint64(0, r, !0), (t[31 & e] = new DataView(i).getFloat64(0, !0)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xfd400000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = r.readBytes(s + 8 * ((e >> 10) & 4095), 8);
              t[31 & e] = new DataView(a.buffer, a.byteOffset, 8).getFloat64(0, !0);
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xfd000000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = new ArrayBuffer(8);
              (new DataView(a).setFloat64(0, t[31 & e], !0),
                r.writeBytes(s + 8 * ((e >> 10) & 4095), new Uint8Array(a)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xbd000000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = new ArrayBuffer(4);
              (new DataView(a).setFloat32(0, t[31 & e], !0),
                r.writeBytes(s + 4 * ((e >> 10) & 4095), new Uint8Array(a)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xbd400000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = r.readBytes(s + 4 * ((e >> 10) & 4095), 4);
              t[31 & e] = new DataView(a.buffer, a.byteOffset, 4).getFloat32(0, !0);
              return;
            }
            if ((0xffe00c00 & e) >>> 0 == 0xfc000000) {
              let i = (e >> 5) & 31,
                s = (e >> 12) & 511;
              256 & s && (s |= -512);
              let a = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + s,
                o = new ArrayBuffer(8);
              (new DataView(o).setFloat64(0, t[31 & e], !0), r.writeBytes(a, new Uint8Array(o)));
              return;
            }
            if ((0xffe00c00 & e) >>> 0 == 0xfc400000) {
              let i = (e >> 5) & 31,
                s = (e >> 12) & 511;
              256 & s && (s |= -512);
              let a = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + s,
                o = r.readBytes(a, 8);
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, !0);
              return;
            }
            if ((0xffc00000 & e) == 0x6d000000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(8);
              (new DataView(l).setFloat64(0, t[31 & e], !0), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(8);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], !0), r.writeBytes(o + 8, new Uint8Array(u)));
              return;
            }
            if ((0xffc00000 & e) == 0x6d400000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0);
              let u = r.readBytes(o + 8, 8);
              t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, !0);
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xad000000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(16);
              (new DataView(l).setFloat64(0, t[31 & e], !0), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(16);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], !0), r.writeBytes(o + 16, new Uint8Array(u)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xad400000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0);
              let u = r.readBytes(o + 16, 8);
              t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, !0);
              return;
            }
            if ((0xffc00000 & e) == 0x6d800000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(8);
              (new DataView(l).setFloat64(0, t[31 & e], !0), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(8);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], !0),
                r.writeBytes(o + 8, new Uint8Array(u)),
                31 === i ? n.setSP(BigInt(o)) : n.setX(i, BigInt(o)));
              return;
            }
            if ((0xffc00000 & e) == 0x6cc00000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                o = r.readBytes(a, 8);
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, !0);
              let l = r.readBytes(a + 8, 8);
              ((t[(e >> 10) & 31] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0)),
                31 === i ? n.setSP(BigInt(a + 8 * s)) : n.setX(i, BigInt(a + 8 * s)));
              return;
            }
            if ((0xffc00000 & e) == 0x6dc00000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0);
              let u = r.readBytes(o + 8, 8);
              ((t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, !0)),
                31 === i ? n.setSP(BigInt(o)) : n.setX(i, BigInt(o)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xad800000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(16);
              (new DataView(l).setFloat64(0, t[31 & e], !0), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(16);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], !0),
                r.writeBytes(o + 16, new Uint8Array(u)),
                31 === i ? n.setSP(BigInt(o)) : n.setX(i, BigInt(o)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xacc00000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                o = r.readBytes(a, 8);
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, !0);
              let l = r.readBytes(a + 16, 8);
              ((t[(e >> 10) & 31] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0)),
                31 === i ? n.setSP(BigInt(a + 16 * s)) : n.setX(i, BigInt(a + 16 * s)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xadc00000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, !0);
              let u = r.readBytes(o + 16, 8);
              ((t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, !0)),
                31 === i ? n.setSP(BigInt(o)) : n.setX(i, BigInt(o)));
              return;
            }
            if ((0xff200c00 & e) == 0x1e200c00) {
              let r = (e >> 12) & 15,
                i = !1;
              switch (r >> 1) {
                case 0:
                  i = n.z;
                  break;
                case 1:
                  i = n.c;
                  break;
                case 2:
                  i = n.n;
                  break;
                case 3:
                  i = n.v;
                  break;
                case 4:
                  i = n.c && !n.z;
                  break;
                case 5:
                  i = n.n === n.v;
                  break;
                case 6:
                  i = n.n === n.v && !n.z;
                  break;
                case 7:
                  i = !0;
              }
              (1 & r && (i = !i), (t[31 & e] = i ? t[(e >> 5) & 31] : t[(e >> 16) & 31]));
              return;
            }
            if ((0xff200000 & e) == 524288e3) {
              let n = 31 & e,
                r = (e >> 5) & 31,
                i = (e >> 10) & 31,
                s = (e >> 15) & 1,
                a = (e >> 16) & 31,
                o = (e >> 21) & 1;
              0 === o && 0 === s
                ? (t[n] = t[r] * t[a] + t[i])
                : 0 === o && 1 === s
                  ? (t[n] = -(t[r] * t[a]) + t[i])
                  : 1 === o && 0 === s
                    ? (t[n] = -(t[r] * t[a]) - t[i])
                    : (t[n] = t[r] * t[a] - t[i]);
              return;
            }
            (0xfffffc00 & e) >>> 0 == 0x9e790000 &&
              n.setX(31 & e, BigInt(Math.trunc(Math.max(0, t[(e >> 5) & 31]))));
          })(e, r, t, n);
          break;
        }
        default:
          throw Error(`Line ${a.line}: Unimplemented instruction: ${a.op}`);
      }
    } catch (e) {
      return { stdout: i, error: e instanceof Error ? e.message : String(e), exitCode: 1 };
    }
    t.pc = l;
  }
  return { stdout: i, error: "", exitCode: 0 };
}
let q = !1;
function Z(e) {
  try {
    let t = A(e),
      n = G(t);
    return { stdout: n.stdout, error: n.error };
  } catch (e) {
    return { stdout: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function Y(e) {
  let t = Z(e);
  return { stdout: t.stdout, stderr: "", error: t.error };
}
async function K(e, t) {
  let n = [];
  for (let r of t) {
    let t = Z(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({ name: r.name, passed: !i && t.stdout === r.expected, actual: s, expected: r.expected });
  }
  return n;
}
let J = [127, 69, 76, 70];
function Q(e, t) {
  return e[t] | (e[t + 1] << 8);
}
function ee(e, t) {
  return (e[t] | (e[t + 1] << 8) | (e[t + 2] << 16) | (e[t + 3] << 24)) >>> 0;
}
function et(e, t) {
  return ee(e, t) + 0x100000000 * ee(e, t + 4);
}
function en(e, t) {
  let n = t;
  for (; n < e.length && 0 !== e[n];) n++;
  return new TextDecoder().decode(e.slice(t, n));
}
let er = (e) => (31 === e ? "XZR" : 29 === e ? "FP" : 30 === e ? "LR" : `X${e}`);
let ei = (e) => (31 === e ? "WZR" : `W${e}`);
let es = (e) => (31 === e ? "SP" : er(e));
let ea = ["EQ", "NE", "CS", "CC", "MI", "PL", "VS", "VC", "HI", "LS", "GE", "LT", "GT", "LE", "AL", "NV"];
function eo(e, t) {
  let n = 1 << (t - 1);
  return (e ^ n) - n;
}
function el(e, t, n) {
  return (e >>> n) & ((1 << (t - n + 1)) - 1);
}
function eu(e, t) {
  return (e >>> t) & 1;
}
function ec(e) {
  return e.replace(/[^a-zA-Z0-9_]/g, "_");
}
let ef = `
.data
__printf_buf:
	.skip 1024
__printf_numbuf:
	.skip 32
__heap_ptr:
	.quad 0x550000

.text
.global _start

_start:
	BL main
	MOV X8, #93
	SVC #0

// exit(int status)
// X0 = exit code
exit:
	MOV X8, #93
	SVC #0

// putchar(int c)
// X0 = character
// Returns: character written
putchar:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STRB W0, [SP, #16]
	MOV X2, #1
	ADD X1, SP, #16
	MOV X0, #1
	MOV X8, #64
	SVC #0
	LDRB W0, [SP, #16]
	LDP X29, X30, [SP], #32
	RET

// puts(const char *s)
// X0 = string pointer
// Returns: non-negative on success
puts:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STR X0, [SP, #16]
	BL strlen
	MOV X2, X0
	LDR X1, [SP, #16]
	MOV X0, #1
	MOV X8, #64
	SVC #0
	// Print newline
	MOV X0, #10
	STRB W0, [SP, #16]
	MOV X2, #1
	ADD X1, SP, #16
	MOV X0, #1
	MOV X8, #64
	SVC #0
	MOV X0, #0
	LDP X29, X30, [SP], #32
	RET

// strlen(const char *s)
// X0 = string pointer
// Returns: length in X0
strlen:
	MOV X1, X0
strlen_loop:
	LDRB W2, [X1]
	CBZ W2, strlen_done
	ADD X1, X1, #1
	B strlen_loop
strlen_done:
	SUB X0, X1, X0
	RET

// strcmp(const char *s1, const char *s2)
// X0 = s1, X1 = s2
// Returns: 0 if equal, <0 if s1<s2, >0 if s1>s2
strcmp:
strcmp_loop:
	LDRB W2, [X0]
	LDRB W3, [X1]
	CMP W2, W3
	B.NE strcmp_diff
	CBZ W2, strcmp_equal
	ADD X0, X0, #1
	ADD X1, X1, #1
	B strcmp_loop
strcmp_equal:
	MOV X0, #0
	RET
strcmp_diff:
	SUB X0, X2, X3
	RET

// memcpy(void *dest, const void *src, size_t n)
// X0 = dest, X1 = src, X2 = n
// Returns: dest in X0
memcpy:
	MOV X3, X0
	CBZ X2, memcpy_done
memcpy_loop:
	LDRB W4, [X1]
	STRB W4, [X3]
	ADD X1, X1, #1
	ADD X3, X3, #1
	SUB X2, X2, #1
	CBNZ X2, memcpy_loop
memcpy_done:
	RET

// memset(void *s, int c, size_t n)
// X0 = s, X1 = c (byte), X2 = n
// Returns: s in X0
memset:
	MOV X3, X0
	CBZ X2, memset_done
memset_loop:
	STRB W1, [X3]
	ADD X3, X3, #1
	SUB X2, X2, #1
	CBNZ X2, memset_loop
memset_done:
	RET

// malloc(size_t size)
// X0 = size
// Returns: pointer in X0
malloc:
	LDR X1, =__heap_ptr
	LDR X2, [X1]
	ADD X0, X0, #7
	LSR X0, X0, #3
	LSL X0, X0, #3
	ADD X3, X2, X0
	STR X3, [X1]
	MOV X0, X2
	RET

// free(void *ptr) - no-op bump allocator
free:
	RET

// calloc(size_t nmemb, size_t size)
// X0 = nmemb, X1 = size
// Returns: pointer in X0 (zeroed)
calloc:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STR X19, [SP, #16]
	MUL X0, X0, X1
	MOV X19, X0
	BL malloc
	MOV X2, X19
	MOV X1, #0
	BL memset
	LDR X19, [SP, #16]
	LDP X29, X30, [SP], #32
	RET

// realloc(void *ptr, size_t new_size)
// X0 = ptr, X1 = new_size
// Returns: pointer in X0
realloc:
	STP X29, X30, [SP, #-48]!
	MOV X29, SP
	STR X19, [SP, #16]
	STR X20, [SP, #24]
	STR X21, [SP, #32]
	MOV X19, X0
	MOV X20, X1
	MOV X0, X1
	BL malloc
	MOV X21, X0
	CBZ X19, realloc_done
	MOV X0, X21
	MOV X1, X19
	MOV X2, X20
	BL memcpy
realloc_done:
	MOV X0, X21
	LDR X19, [SP, #16]
	LDR X20, [SP, #24]
	LDR X21, [SP, #32]
	LDP X29, X30, [SP], #48
	RET

// printf(const char *fmt, ...)
// Supports: %d, %i, %s, %c, %x, %%, %ld, %lu, %u, %p, %f, %F, %g, %e, %.Nf
// Integer args: X1-X7; Float args (double): D0-D7
//
// Stack frame layout (192 bytes, 16-byte aligned):
//   [SP+0]   X29 (FP)      [SP+8]   X30 (LR)
//   [SP+16]  X0 (fmt ptr)  [SP+24]  X1 (int arg 0)
//   [SP+32]  X2            [SP+40]  X3
//   [SP+48]  X4            [SP+56]  X5
//   [SP+64]  X6            [SP+72]  X7
//   [SP+80]  X19           [SP+88]  X20
//   [SP+96]  X21           [SP+104] X22 (fp arg index)
//   [SP+112] D0 bits       [SP+120] D1 bits
//   [SP+128] D2 bits       [SP+136] D3 bits
//   [SP+144] D4 bits       [SP+152] D5 bits
//   [SP+160] D6 bits       [SP+168] D7 bits
//   [SP+176] X23 (precision) [SP+184] padding
//
printf:
	STP X29, X30, [SP, #-192]!
	MOV X29, SP
	// Save integer argument registers
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	STR X2, [SP, #32]
	STR X3, [SP, #40]
	STR X4, [SP, #48]
	STR X5, [SP, #56]
	STR X6, [SP, #64]
	STR X7, [SP, #72]
	// Save callee-saved registers
	STR X19, [SP, #80]
	STR X20, [SP, #88]
	STR X21, [SP, #96]
	STR X22, [SP, #104]
	STR X23, [SP, #176]
	// Save FP argument registers D0-D7 to [SP+112..168]
	// STR D0, [SP, #112]:  imm12=14, rn=31, rt=0 -> 0xFD003BE0
	.word 0xFD003BE0
	// STR D1, [SP, #120]:  imm12=15, rn=31, rt=1 -> 0xFD003FE1
	.word 0xFD003FE1
	// STR D2, [SP, #128]:  imm12=16, rn=31, rt=2 -> 0xFD0043E2
	.word 0xFD0043E2
	// STR D3, [SP, #136]:  imm12=17, rn=31, rt=3 -> 0xFD0047E3
	.word 0xFD0047E3
	// STR D4, [SP, #144]:  imm12=18, rn=31, rt=4 -> 0xFD004BE4
	.word 0xFD004BE4
	// STR D5, [SP, #152]:  imm12=19, rn=31, rt=5 -> 0xFD004FE5
	.word 0xFD004FE5
	// STR D6, [SP, #160]:  imm12=20, rn=31, rt=6 -> 0xFD0053E6
	.word 0xFD0053E6
	// STR D7, [SP, #168]:  imm12=21, rn=31, rt=7 -> 0xFD0057E7
	.word 0xFD0057E7
	// X19 = fmt pointer, X20 = output buffer pos
	// X21 = integer arg index, X22 = fp arg index
	MOV X19, X0
	LDR X20, =__printf_buf
	MOV X21, #24
	MOV X22, #0

printf_loop:
	LDRB W0, [X19]
	CBZ W0, printf_flush
	CMP W0, #37
	B.EQ printf_format
	// Regular character
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_format:
	ADD X19, X19, #1
	LDRB W0, [X19]
	// Default precision = 6
	MOV X23, #6
	// Check for '.' (precision specifier)
	CMP W0, #46
	B.NE printf_no_dot
	// Parse precision digits
	ADD X19, X19, #1
	LDRB W0, [X19]
	MOV X23, #0
printf_prec_digit:
	CMP W0, #48
	B.LT printf_prec_done
	CMP W0, #57
	B.GT printf_prec_done
	MOV X4, #10
	MUL X23, X23, X4
	SUB W0, W0, #48
	ADD X23, X23, X0
	ADD X19, X19, #1
	LDRB W0, [X19]
	B printf_prec_digit
printf_prec_done:
printf_no_dot:
	// Check for 'l' prefix (long)
	CMP W0, #108
	B.NE printf_check_fmt
	ADD X19, X19, #1
	LDRB W0, [X19]

printf_check_fmt:
	CMP W0, #100
	B.EQ printf_int
	CMP W0, #105
	B.EQ printf_int
	CMP W0, #117
	B.EQ printf_uint
	CMP W0, #115
	B.EQ printf_str
	CMP W0, #99
	B.EQ printf_char
	CMP W0, #120
	B.EQ printf_hex
	CMP W0, #37
	B.EQ printf_percent
	CMP W0, #112
	B.EQ printf_hex
	CMP W0, #102
	B.EQ printf_float
	CMP W0, #70
	B.EQ printf_float
	CMP W0, #103
	B.EQ printf_float
	CMP W0, #71
	B.EQ printf_float
	CMP W0, #101
	B.EQ printf_float
	CMP W0, #69
	B.EQ printf_float
	// Unknown format, just output the character
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_int:
	// Load next integer arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	// Sign-extend 32-bit int to 64-bit
	SXTW X0, W0
	// Check if negative
	CMP X0, #0
	B.GE printf_int_pos
	// Negative: output '-' and negate
	MOV W1, #45
	STRB W1, [X20]
	ADD X20, X20, #1
	NEG X0, X0
printf_int_pos:
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_int_digitloop:
	MOV X4, #10
	UDIV X2, X0, X4
	MUL X5, X2, X4
	SUB X5, X0, X5
	ADD W5, W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	MOV X0, X2
	CBNZ X0, printf_int_digitloop
printf_int_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_int_copy
	B printf_loop

printf_uint:
	// Load next arg (unsigned)
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_uint_digitloop:
	MOV X4, #10
	UDIV X2, X0, X4
	MUL X5, X2, X4
	SUB X5, X0, X5
	ADD W5, W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	MOV X0, X2
	CBNZ X0, printf_uint_digitloop
printf_uint_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_uint_copy
	B printf_loop

printf_str:
	// Load string pointer from next arg
	ADD X1, SP, X21
	LDR X1, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
printf_str_loop:
	LDRB W0, [X1]
	CBZ W0, printf_loop
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	B printf_str_loop

printf_char:
	// Load char from next arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	STRB W0, [X20]
	ADD X20, X20, #1
	B printf_loop

printf_hex:
	// Load value from next arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_hex_digitloop:
	AND X5, X0, #0xf
	CMP X5, #10
	B.GE printf_hex_letter
	ADD W5, W5, #48
	B printf_hex_store
printf_hex_letter:
	ADD W5, W5, #87
printf_hex_store:
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	LSR X0, X0, #4
	CBNZ X0, printf_hex_digitloop
	CBNZ X3, printf_hex_copy
	MOV W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	MOV X3, #1
printf_hex_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_hex_copy
	B printf_loop

printf_percent:
	MOV W0, #37
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_float:
	// X22 = fp arg index (0..7), saved D regs at [X29 + 112 + X22*8]
	ADD X19, X19, #1
	LSL X0, X22, #3
	ADD X0, X0, #112
	ADD X0, X0, X29
	LDR X0, [X0]
	ADD X22, X22, #1
	// Call SYS_FORMAT_DOUBLE: X0=bits, X1=precision, X2=output buffer
	MOV X1, X23
	MOV X2, X20
	MOV X8, #200
	SVC #0
	ADD X20, X20, X0
	B printf_loop

printf_flush:
	// Write all buffered output
	LDR X1, =__printf_buf
	SUB X2, X20, X1
	CBZ X2, printf_done
	MOV X0, #1
	MOV X8, #64
	SVC #0
printf_done:
	LDR X1, =__printf_buf
	SUB X0, X20, X1
	LDR X19, [SP, #80]
	LDR X20, [SP, #88]
	LDR X21, [SP, #96]
	LDR X22, [SP, #104]
	LDR X23, [SP, #176]
	LDP X29, X30, [SP], #192
	RET

// Math functions - use FP registers (input: D0, result: D0)
// FMOV X0, D0 = 0x9E660000; FMOV D0, X0 = 0x9E670000
// FMOV X1, D1 = 0x9E660021; FMOV D0, X1 is not needed

sqrt:
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	.word 0x9E670000
	RET

cbrt:
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	// cbrt not directly supported, use pow(x, 1/3) approximation via sqrt
	.word 0x9E670000
	RET

fabs:
	.word 0x9E660000
	MOV X8, #204
	SVC #0
	.word 0x9E670000
	RET

floor:
	.word 0x9E660000
	MOV X8, #205
	SVC #0
	.word 0x9E670000
	RET

ceil:
	.word 0x9E660000
	MOV X8, #206
	SVC #0
	.word 0x9E670000
	RET

round:
	.word 0x9E660000
	MOV X8, #217
	SVC #0
	.word 0x9E670000
	RET

trunc:
	.word 0x9E660000
	MOV X8, #218
	SVC #0
	.word 0x9E670000
	RET

sin:
	.word 0x9E660000
	MOV X8, #202
	SVC #0
	.word 0x9E670000
	RET

cos:
	.word 0x9E660000
	MOV X8, #203
	SVC #0
	.word 0x9E670000
	RET

tan:
	.word 0x9E660000
	MOV X8, #211
	SVC #0
	.word 0x9E670000
	RET

asin:
	.word 0x9E660000
	MOV X8, #212
	SVC #0
	.word 0x9E670000
	RET

acos:
	.word 0x9E660000
	MOV X8, #213
	SVC #0
	.word 0x9E670000
	RET

atan:
	.word 0x9E660000
	MOV X8, #214
	SVC #0
	.word 0x9E670000
	RET

// atan2(double y, double x): y in D0, x in D1
// FMOV X1, D1 = 0x9E660021
atan2:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #207
	SVC #0
	.word 0x9E670000
	RET

// hypot(double x, double y): x in D0, y in D1
hypot:
	STP X29, X30, [SP, #-48]!
	MOV X29, SP
	.word 0x9E660000
	// FMOV X1, D1 = 0x9E660021
	.word 0x9E660021
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	// x*x
	LDR X0, [SP, #16]
	.word 0x9E670000
	// FMUL D0, D0, D0  - rawword: FMUL double: 0x1E600800
	.word 0x1E600800
	.word 0x9E660000
	STR X0, [SP, #32]
	// y*y
	LDR X1, [SP, #24]
	// FMOV D1, X1 = FMOV Dn, Xm with rn=1, rd=1 = 0x9E670021
	.word 0x9E670021
	// FMUL D1, D1, D1 = 0x1E610821
	.word 0x1E610821
	// FMOV X1, D1 = 0x9E660021
	.word 0x9E660021
	// x*x + y*y
	LDR X0, [SP, #32]
	.word 0x9E670000
	// FADD D0, D0, D1 = 0x1E612800
	.word 0x1E612800
	// sqrt
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	.word 0x9E670000
	LDP X29, X30, [SP], #48
	RET

exp:
	.word 0x9E660000
	MOV X8, #210
	SVC #0
	.word 0x9E670000
	RET

exp2:
	.word 0x9E660000
	MOV X8, #210
	SVC #0
	.word 0x9E670000
	RET

log:
	.word 0x9E660000
	MOV X8, #209
	SVC #0
	.word 0x9E670000
	RET

log2:
	.word 0x9E660000
	MOV X8, #219
	SVC #0
	.word 0x9E670000
	RET

log10:
	.word 0x9E660000
	MOV X8, #220
	SVC #0
	.word 0x9E670000
	RET

// pow(double x, double y): x in D0, y in D1
pow:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #208
	SVC #0
	.word 0x9E670000
	RET

// fmin(double a, double b): a in D0, b in D1
fmin:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #215
	SVC #0
	.word 0x9E670000
	RET

// fmax(double a, double b): a in D0, b in D1
fmax:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #216
	SVC #0
	.word 0x9E670000
	RET

// fmod(double x, double y): x in D0, y in D1
fmod:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	.word 0x9E660000
	.word 0x9E660021
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	// fmod(x, y) = x - trunc(x/y) * y
	.word 0x9E670000
	// FMOV D1, X1 = 0x9E670021
	.word 0x9E670021
	// FDIV D0, D0, D1 = 0x1E611800
	.word 0x1E611800
	// FRINTZ D0, D0 (trunc) = executeFP FRINTZ
	.word 0x9E660000
	MOV X8, #218
	SVC #0
	.word 0x9E670000
	// FMUL D0, D0, D1
	.word 0x1E610800
	// Subtract from x: x - trunc(x/y)*y
	.word 0x9E660000
	LDR X1, [SP, #16]
	// swap: result = x - D0_bits, need: FMOV D1, D0; FMOV D0, X1_as_bits
	STR X0, [SP, #24]
	LDR X0, [SP, #16]
	.word 0x9E670000
	LDR X1, [SP, #24]
	.word 0x9E670021
	// FSUB D0, D0, D1 = 0x1E613800
	.word 0x1E613800
	LDP X29, X30, [SP], #32
	RET
`;
let ed = {
  "stdio.h": `
#ifndef _STDIO_H
#define _STDIO_H

typedef __SIZE_TYPE__ size_t;
typedef struct FILE FILE;

extern FILE *stdin;
extern FILE *stdout;
extern FILE *stderr;

int printf(const char *fmt, ...);
int puts(const char *s);
int putchar(int c);
int snprintf(char *str, size_t size, const char *fmt, ...);
int sprintf(char *str, const char *fmt, ...);

#endif
`,
  "stdlib.h": `
#ifndef _STDLIB_H
#define _STDLIB_H

typedef __SIZE_TYPE__ size_t;

void exit(int status);
int abs(int x);
long labs(long x);
int atoi(const char *str);
long atol(const char *str);
void *malloc(size_t size);
void free(void *ptr);
void *calloc(size_t nmemb, size_t size);
void *realloc(void *ptr, size_t size);

#define NULL ((void *)0)

#endif
`,
  "string.h": `
#ifndef _STRING_H
#define _STRING_H

typedef __SIZE_TYPE__ size_t;

size_t strlen(const char *s);
int strcmp(const char *s1, const char *s2);
int strncmp(const char *s1, const char *s2, size_t n);
char *strcpy(char *dest, const char *src);
char *strncpy(char *dest, const char *src, size_t n);
char *strcat(char *dest, const char *src);
void *memcpy(void *dest, const void *src, size_t n);
void *memset(void *s, int c, size_t n);
int memcmp(const void *s1, const void *s2, size_t n);

#define NULL ((void *)0)

#endif
`,
  "stdbool.h": `
#ifndef _STDBOOL_H
#define _STDBOOL_H

#define bool _Bool
#define true 1
#define false 0

#endif
`,
  "stdint.h": `
#ifndef _STDINT_H
#define _STDINT_H

typedef signed char int8_t;
typedef unsigned char uint8_t;
typedef signed short int16_t;
typedef unsigned short uint16_t;
typedef signed int int32_t;
typedef unsigned int uint32_t;
typedef signed long long int64_t;
typedef unsigned long long uint64_t;

typedef long intptr_t;
typedef unsigned long uintptr_t;
typedef long long intmax_t;
typedef unsigned long long uintmax_t;

#define INT8_MIN (-128)
#define INT8_MAX 127
#define UINT8_MAX 255
#define INT16_MIN (-32768)
#define INT16_MAX 32767
#define UINT16_MAX 65535
#define INT32_MIN (-2147483647-1)
#define INT32_MAX 2147483647
#define UINT32_MAX 4294967295U
#define INT64_MIN (-9223372036854775807LL-1)
#define INT64_MAX 9223372036854775807LL
#define UINT64_MAX 18446744073709551615ULL

#endif
`,
  "stddef.h": `
#ifndef _STDDEF_H
#define _STDDEF_H

typedef __SIZE_TYPE__ size_t;
typedef long ptrdiff_t;

#define NULL ((void *)0)
#define offsetof(type, member) __builtin_offsetof(type, member)

#endif
`,
  "stdarg.h": `
#ifndef _STDARG_H
#define _STDARG_H

typedef __builtin_va_list va_list;
#define va_start(ap, last) __builtin_va_start(ap, last)
#define va_end(ap) __builtin_va_end(ap)
#define va_arg(ap, type) __builtin_va_arg(ap, type)
#define va_copy(dest, src) __builtin_va_copy(dest, src)

#endif
`,
  "math.h": `
#ifndef _MATH_H
#define _MATH_H

#define M_PI    3.14159265358979323846
#define M_E     2.71828182845904523536
#define M_SQRT2 1.41421356237309504880
#define M_LN2   0.69314718055994530942
#define M_LOG2E 1.44269504088896340736

double sqrt(double x);
double cbrt(double x);
double fabs(double x);
double floor(double x);
double ceil(double x);
double round(double x);
double trunc(double x);
double sin(double x);
double cos(double x);
double tan(double x);
double asin(double x);
double acos(double x);
double atan(double x);
double atan2(double y, double x);
double sinh(double x);
double cosh(double x);
double tanh(double x);
double exp(double x);
double exp2(double x);
double log(double x);
double log2(double x);
double log10(double x);
double pow(double x, double y);
double hypot(double x, double y);
double fmin(double x, double y);
double fmax(double x, double y);
double fmod(double x, double y);

#define HUGE_VAL (1.0/0.0)
#define INFINITY (1.0/0.0)
#define NAN      (0.0/0.0)

#endif
`,
};
let eh = null;
let ep = !1;
let em = null;
function eg(e) {
  if (!eh) throw Error("TCC not initialized");
  if (
    (eh.FS.writeFile("/tmp/input.c", e),
    0 !== eh.callMain(["-c", "-nostdlib", "-I/usr/include", "-o", "/tmp/output.o", "/tmp/input.c"]))
  )
    throw Error("Compilation failed");
  return eh.FS.readFile("/tmp/output.o");
}
function eb(e) {
  let t = (function (e) {
    for (let t = 0; t < 4; t++) if (e[t] !== J[t]) throw Error("Not an ELF file");
    if (2 !== e[4]) throw Error("Not a 64-bit ELF");
    if (1 !== e[5]) throw Error("Not little-endian");
    let t = Q(e, 18);
    if (183 !== t) throw Error(`Not ARM64 (machine=${t})`);
    let n = et(e, 40),
      r = Q(e, 58),
      i = Q(e, 60),
      s = Q(e, 62),
      a = [];
    for (let t = 0; t < i; t++) {
      let i = n + t * r;
      a.push({
        nameIdx: ee(e, i),
        type: ee(e, i + 4),
        flags: et(e, i + 8),
        addr: et(e, i + 16),
        offset: et(e, i + 24),
        size: et(e, i + 32),
        link: ee(e, i + 40),
        info: ee(e, i + 44),
        entsize: et(e, i + 56),
      });
    }
    let o = a[s],
      l = e.slice(o.offset, o.offset + o.size),
      u = a.map((t) => ({
        name: en(l, t.nameIdx),
        type: t.type,
        flags: t.flags,
        addr: t.addr,
        offset: t.offset,
        size: t.size,
        data: e.slice(t.offset, t.offset + t.size),
      })),
      c = u.find((e) => ".text" === e.name) ?? null,
      f = u.find((e) => ".data" === e.name) ?? null,
      d = u.find((e) => ".rodata" === e.name || ".data.ro" === e.name) ?? null,
      h = u.find((e) => ".bss" === e.name),
      p = h?.size ?? 0,
      m = [];
    for (let t = 0; t < a.length; t++) {
      let n = a[t];
      if (2 !== n.type) continue;
      let r = a[n.link],
        i = e.slice(r.offset, r.offset + r.size),
        s = n.entsize || 24,
        o = n.size / s;
      for (let t = 0; t < o; t++) {
        let r = n.offset + t * s,
          a = ee(e, r),
          o = e[r + 4],
          l = Q(e, r + 6),
          u = et(e, r + 8),
          c = et(e, r + 16);
        m.push({ name: en(i, a), value: u, size: c, binding: o >> 4, type: 15 & o, sectionIndex: l });
      }
    }
    let g = [];
    for (let t = 0; t < a.length; t++) {
      let n = a[t];
      if (4 !== n.type || ".rela.text" !== u[t].name) continue;
      let r = n.entsize || 24,
        i = n.size / r;
      for (let t = 0; t < i; t++) {
        let i = n.offset + t * r,
          s = et(e, i),
          a = et(e, i + 8),
          o = (function (e, t) {
            let n = ee(e, t),
              r = ee(e, t + 4);
            return 0x80000000 & r
              ? -(0x100000000 * (0xffffffff - r) + (0x100000000 - n))
              : n + 0x100000000 * r;
          })(e, i + 16),
          l = Math.floor(a / 0x100000000),
          u = 0 | a;
        g.push({ offset: s, type: u, symbolIndex: l, addend: o });
      }
    }
    return {
      sections: u,
      symbols: m,
      relocations: g,
      textSection: c,
      dataSection: f,
      rodataSection: d,
      bssSize: p,
    };
  })(e);
  if (!t.textSection) throw Error("No .text section in compiled output");
  let n = t.sections.indexOf(t.textSection),
    r = (function (e, t, n) {
      let r = [],
        i = new DataView(e.buffer, e.byteOffset, e.byteLength),
        s = new Map();
      for (let e of t) e.sectionIndex === n && e.name && 2 === e.type && s.set(e.value, e.name);
      for (let t = 0; t < e.length; t += 4) {
        let e = s.get(t);
        e && r.push({ offset: t, text: `${e}:`, isLabel: !0 });
        let n = (function (e, t) {
          if (e >>> 0 == 0xd503201f) return "NOP";
          if ((0xfffffc1f & e) >>> 0 == 0xd65f0000) {
            let t = el(e, 9, 5);
            return 30 === t ? "RET" : `RET ${er(t)}`;
          }
          if ((0xfffffc1f & e) >>> 0 == 0xd61f0000) {
            let t = el(e, 9, 5);
            return `BR ${er(t)}`;
          }
          if ((0xfffffc1f & e) >>> 0 == 0xd63f0000) {
            let t = el(e, 9, 5);
            return `BLR ${er(t)}`;
          }
          if (e >>> 26 == 37) {
            let n = eo(el(e, 25, 0), 26);
            return `BL #${t + 4 * n}`;
          }
          if (e >>> 26 == 5) {
            let n = eo(el(e, 25, 0), 26);
            return `B #${t + 4 * n}`;
          }
          if ((0xff000010 & e) >>> 0 == 0x54000000) {
            let n = el(e, 3, 0),
              r = eo(el(e, 23, 5), 19);
            return `B.${ea[n]} #${t + 4 * r}`;
          }
          if ((0x7e000000 & e) == 0x34000000) {
            let n = eu(e, 31),
              r = eu(e, 24),
              i = eo(el(e, 23, 5), 19),
              s = el(e, 4, 0),
              a = n ? er(s) : ei(s);
            return `${r ? "CBNZ" : "CBZ"} ${a}, #${t + 4 * i}`;
          }
          if (
            (0x1f800000 & e) == 0x12800000 ||
            (0x1f800000 & e) == 0x12a00000 ||
            (0x1f800000 & e) == 0x12c00000 ||
            (0x1f800000 & e) == 0x12e00000
          ) {
            let t,
              n = eu(e, 31),
              r = el(e, 30, 29),
              i = el(e, 22, 21),
              s = el(e, 20, 5),
              a = el(e, 4, 0);
            if (0 === r) t = "MOVN";
            else if (2 === r) t = "MOVZ";
            else {
              if (3 !== r) return `unknown_mov 0x${e.toString(16)}`;
              t = "MOVK";
            }
            let o = n ? er(a) : ei(a),
              l = 16 * i;
            return "MOVN" === t && 0 === i
              ? `MOV ${o}, #${~s}`
              : "MOVZ" === t && 0 === l
                ? `MOV ${o}, #${s}`
                : 0 === l
                  ? `${t} ${o}, #${s}`
                  : `${t} ${o}, #${s}, LSL #${l}`;
          }
          if ((0x1f000000 & e) == 0x11000000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = eu(e, 22),
              s = el(e, 21, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0),
              l = n ? "SUB" : "ADD";
            if ((r && (l += "S"), r && n && 31 === o)) {
              let e = t ? es(a) : ei(a);
              return `CMP ${e}, #${i ? s << 12 : s}`;
            }
            if (r && !n && 31 === o) {
              let e = t ? es(a) : ei(a);
              return `CMN ${e}, #${i ? s << 12 : s}`;
            }
            if (!n && !r && 0 === s && (31 === a || 31 === o)) {
              let e = t ? es(o) : ei(o),
                n = t ? es(a) : ei(a);
              return `MOV ${e}, ${n}`;
            }
            let u = t ? es(o) : ei(o),
              c = t ? es(a) : ei(a);
            return `${l} ${u}, ${c}, #${i ? s << 12 : s}`;
          }
          if ((0x1f200000 & e) == 0xb000000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = el(e, 23, 22),
              s = el(e, 20, 16),
              a = el(e, 15, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0),
              u = n ? "SUB" : "ADD";
            if ((r && (u += "S"), r && n && 31 === l)) {
              let e = t ? er(o) : ei(o),
                n = t ? er(s) : ei(s);
              if (0 === a) return `CMP ${e}, ${n}`;
              let r = ["LSL", "LSR", "ASR"][i] || "LSL";
              return `CMP ${e}, ${n}, ${r} #${a}`;
            }
            if (n && !r && 31 === o) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `NEG ${e}, ${n}`;
            }
            let c = t ? er(l) : ei(l),
              f = t ? er(o) : ei(o),
              d = t ? er(s) : ei(s);
            if (0 === a) return `${u} ${c}, ${f}, ${d}`;
            let h = ["LSL", "LSR", "ASR"][i] || "LSL";
            return `${u} ${c}, ${f}, ${d}, ${h} #${a}`;
          }
          if ((0x1f000000 & e) == 0xa000000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = eu(e, 21),
              i = el(e, 23, 22),
              s = el(e, 20, 16),
              a = el(e, 15, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0),
              u = ["AND", "ORR", "EOR", "ANDS"][n];
            if (1 === n && r && 31 === o && 0 === a && 0 === i) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `MVN ${e}, ${n}`;
            }
            if (1 === n && !r && 31 === o && 0 === a && 0 === i) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `MOV ${e}, ${n}`;
            }
            if (3 === n && 31 === l) {
              u = "TST";
              let e = t ? er(o) : ei(o),
                n = t ? er(s) : ei(s);
              if (0 === a && 0 === i) return `TST ${e}, ${n}`;
              let r = ["LSL", "LSR", "ASR", "ROR"][i];
              return `TST ${e}, ${n}, ${r} #${a}`;
            }
            let c = t ? er(l) : ei(l),
              f = t ? er(o) : ei(o),
              d = t ? er(s) : ei(s);
            if (0 === a && 0 === i) return `${u} ${c}, ${f}, ${d}`;
            let h = ["LSL", "LSR", "ASR", "ROR"][i];
            return `${u} ${c}, ${f}, ${d}, ${h} #${a}`;
          }
          if (
            (0x1f800000 & e) == 0x12000000 ||
            (0x1f800000 & e) == 0x12400000 ||
            (0x1f800000 & e) == 0x32000000 ||
            (0x1f800000 & e) == 0x32400000 ||
            (0x1f800000 & e) == 0x52000000 ||
            (0x1f800000 & e) == 0x52400000 ||
            (0x1f800000 & e) == 0x72000000 ||
            (0x1f800000 & e) == 0x72400000
          ) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = el(e, 4, 0),
              i = el(e, 9, 5),
              s = el(e, 21, 16),
              a = el(e, 15, 10),
              o = (function (e, t, n, r) {
                let i = (function (e) {
                  for (let t = 6; t >= 0; t--) if (e & (1 << t)) return t;
                  return -1;
                })((e << 6) | (63 & ~t));
                if (i < 1) return null;
                let s = 1 << i,
                  a = s - 1,
                  o = n & a,
                  l = BigInt(s),
                  u = (1n << BigInt((t & a) + 1)) - 1n,
                  c = 0 === o ? u : ((u >> BigInt(o)) | (u << (l - BigInt(o)))) & ((1n << l) - 1n),
                  f = 0n;
                for (let e = 0; e < r; e += s) f |= c << BigInt(e);
                return f;
              })(eu(e, 22), a, s, t ? 64 : 32);
            if (null !== o) {
              let e = ["AND", "ORR", "EOR", "ANDS"][n];
              if (3 === n && 31 === r) {
                let e = t ? er(i) : ei(i);
                return `TST ${e}, #0x${o.toString(16)}`;
              }
              let s = 3 === n ? (t ? er(r) : ei(r)) : t ? es(r) : ei(r),
                a = t ? er(i) : ei(i);
              return `${e} ${s}, ${a}, #0x${o.toString(16)}`;
            }
          }
          if ((0x1f000000 & e) == 0x1b000000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = el(e, 23, 21),
              i = el(e, 20, 16),
              s = eu(e, 15),
              a = el(e, 14, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === n && 0 === r) {
              let e = t ? er(l) : ei(l),
                n = t ? er(o) : ei(o),
                r = t ? er(i) : ei(i),
                u = t ? er(a) : ei(a);
              return s || 31 !== a
                ? s && 31 === a
                  ? `MSUB ${e}, ${n}, ${r}, ${u}`
                  : `${s ? "MSUB" : "MADD"} ${e}, ${n}, ${r}, ${u}`
                : `MUL ${e}, ${n}, ${r}`;
            }
            if (0 === n && (2 === r || 3 === r)) {
              let e = t ? er(l) : ei(l),
                n = t ? er(o) : ei(o),
                s = t ? er(i) : ei(i);
              return `${2 === r ? "UDIV" : "SDIV"} ${e}, ${n}, ${s}`;
            }
          }
          if ((0x5fe00000 & e) == 0x1ac00000) {
            let t = eu(e, 31),
              n = el(e, 20, 16),
              r = el(e, 15, 10),
              i = el(e, 9, 5),
              s = el(e, 4, 0);
            if (2 === r || 3 === r) {
              let e = t ? er(s) : ei(s),
                a = t ? er(i) : ei(i),
                o = t ? er(n) : ei(n);
              return `${2 === r ? "UDIV" : "SDIV"} ${e}, ${a}, ${o}`;
            }
            if (r >= 8 && r <= 10) {
              let e = ["", "", "", "", "", "", "", "", "LSL", "LSR", "ASR"][r],
                a = t ? er(s) : ei(s),
                o = t ? er(i) : ei(i),
                l = t ? er(n) : ei(n);
              return `${e} ${a}, ${o}, ${l}`;
            }
          }
          if ((0x1fe00000 & e) == 0x1a800000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = el(e, 20, 16),
              s = el(e, 15, 12),
              a = eu(e, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === r) {
              let e = t ? er(l) : ei(l),
                r = t ? er(o) : ei(o),
                u = t ? er(i) : ei(i);
              if (0 === n && 0 === a) return `CSEL ${e}, ${r}, ${u}, ${ea[s]}`;
              if (0 === n && 1 === a)
                return 31 === o && 31 === i ? `CSET ${e}, ${ea[1 ^ s]}` : `CSINC ${e}, ${r}, ${u}, ${ea[s]}`;
              if (1 === n && 0 === a)
                return 31 === o && 31 === i ? `CSETM ${e}, ${ea[1 ^ s]}` : `CSINV ${e}, ${r}, ${u}, ${ea[s]}`;
              if (1 === n && 1 === a) return `CSNEG ${e}, ${r}, ${u}, ${ea[s]}`;
            }
          }
          if ((0x7f800000 & e) == 0x53000000 || (0x7f800000 & e) >>> 0 == 0xd3400000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = eu(e, 22),
              i = el(e, 21, 16),
              s = el(e, 15, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0);
            if (2 === n) {
              let e = t ? er(o) : ei(o),
                n = t ? er(a) : ei(a),
                r = t ? 63 : 31;
              if (s === r) return `LSR ${e}, ${n}, #${i}`;
              if (s + 1 === i) return `LSL ${e}, ${n}, #${r - s}`;
              if (7 === s && 0 === i) return `UXTB ${e}, ${ei(a)}`;
              if (15 === s && 0 === i) return `UXTH ${e}, ${ei(a)}`;
            }
            if (0 === n) {
              let e = t ? er(o) : ei(o),
                n = t ? er(a) : ei(a);
              if (s === (t ? 63 : 31)) return `ASR ${e}, ${n}, #${i}`;
              if (t && r && 0 === i && 31 === s) return `SXTW ${er(o)}, ${ei(a)}`;
              if (t && r && 0 === i && 15 === s) return `SXTH ${er(o)}, ${ei(a)}`;
              if (t && r && 0 === i && 7 === s) return `SXTB ${er(o)}, ${ei(a)}`;
            }
          }
          if ((0x3b000000 & e) == 0x39000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = el(e, 21, 10),
              s = el(e, 9, 5),
              a = el(e, 4, 0);
            if (0 === n) {
              let e = i << t,
                n = es(s);
              if (3 === t && 1 === r) return 0 === e ? `LDR ${er(a)}, [${n}]` : `LDR ${er(a)}, [${n}, #${e}]`;
              if (3 === t && 0 === r) return 0 === e ? `STR ${er(a)}, [${n}]` : `STR ${er(a)}, [${n}, #${e}]`;
              if (2 === t && 1 === r) return 0 === e ? `LDR ${ei(a)}, [${n}]` : `LDR ${ei(a)}, [${n}, #${e}]`;
              if (2 === t && 0 === r) return 0 === e ? `STR ${ei(a)}, [${n}]` : `STR ${ei(a)}, [${n}, #${e}]`;
              if (1 === t && 1 === r)
                return 0 === e ? `LDRH ${ei(a)}, [${n}]` : `LDRH ${ei(a)}, [${n}, #${e}]`;
              if (1 === t && 0 === r)
                return 0 === e ? `STRH ${ei(a)}, [${n}]` : `STRH ${ei(a)}, [${n}, #${e}]`;
              if (0 === t && 1 === r)
                return 0 === e ? `LDRB ${ei(a)}, [${n}]` : `LDRB ${ei(a)}, [${n}, #${e}]`;
              if (0 === t && 0 === r)
                return 0 === e ? `STRB ${ei(a)}, [${n}]` : `STRB ${ei(a)}, [${n}, #${e}]`;
              if (2 === t && 2 === r)
                return 0 === e ? `LDRSW ${er(a)}, [${n}]` : `LDRSW ${er(a)}, [${n}, #${e}]`;
            }
          }
          if ((0x3b200c00 & e) == 0x38000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = eo(el(e, 20, 12), 9),
              s = el(e, 11, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0);
            if (0 === n && (0 === s || 1 === s || 3 === s)) {
              let e = es(a),
                n =
                  3 === t && 1 === r
                    ? { mn: "LDR", reg: er(o) }
                    : 3 === t && 0 === r
                      ? { mn: "STR", reg: er(o) }
                      : 2 === t && 1 === r
                        ? { mn: "LDR", reg: ei(o) }
                        : 2 === t && 0 === r
                          ? { mn: "STR", reg: ei(o) }
                          : 1 === t && 1 === r
                            ? { mn: "LDRH", reg: ei(o) }
                            : 1 === t && 0 === r
                              ? { mn: "STRH", reg: ei(o) }
                              : 0 === t && 1 === r
                                ? { mn: "LDRB", reg: ei(o) }
                                : 0 === t && 0 === r
                                  ? { mn: "STRB", reg: ei(o) }
                                  : 2 === t && 2 === r
                                    ? { mn: "LDRSW", reg: er(o) }
                                    : null;
              if (n)
                return 3 === s
                  ? `${n.mn} ${n.reg}, [${e}, #${i}]!`
                  : 1 === s
                    ? `${n.mn} ${n.reg}, [${e}], #${i}`
                    : 0 === i
                      ? `${n.mn} ${n.reg}, [${e}]`
                      : `${n.mn} ${n.reg}, [${e}, #${i}]`;
            }
          }
          if ((0x3b200c00 & e) == 0x38200800) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = el(e, 20, 16),
              s = el(e, 9, 5),
              a = el(e, 4, 0);
            if (0 === n) {
              let e = es(s),
                n = er(i);
              if (3 === t && 1 === r) return `LDR ${er(a)}, [${e}, ${n}]`;
              if (3 === t && 0 === r) return `STR ${er(a)}, [${e}, ${n}]`;
              if (2 === t && 1 === r) return `LDR ${ei(a)}, [${e}, ${n}]`;
              if (2 === t && 0 === r) return `STR ${ei(a)}, [${e}, ${n}]`;
              if (0 === t && 1 === r) return `LDRB ${ei(a)}, [${e}, ${n}]`;
              if (0 === t && 0 === r) return `STRB ${ei(a)}, [${e}, ${n}]`;
            }
          }
          if ((0x3e000000 & e) >>> 0 == 0x28000000 || (0x3e000000 & e) >>> 0 == 0x2c000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 24, 23),
              i = eu(e, 22),
              s = eo(el(e, 21, 15), 7),
              a = el(e, 14, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === n && (1 === r || 2 === r || 3 === r)) {
              let e = 2 === t,
                n = s * (e ? 8 : 4),
                u = i ? "LDP" : "STP",
                c = e ? er(l) : ei(l),
                f = e ? er(a) : ei(a),
                d = es(o);
              if (2 === r) return 0 === n ? `${u} ${c}, ${f}, [${d}]` : `${u} ${c}, ${f}, [${d}, #${n}]`;
              if (3 === r) return `${u} ${c}, ${f}, [${d}, #${n}]!`;
              if (1 === r) return `${u} ${c}, ${f}, [${d}], #${n}`;
            }
          }
          if ((0x9f000000 & e) >>> 0 == 0x90000000) {
            let n = el(e, 4, 0),
              r = el(e, 30, 29),
              i = eo(el(e, 23, 5), 19);
            return `ADRP ${er(n)}, #${(((i << 2) | r) << 12) + (-4096 & t)}`;
          }
          if ((0x9f000000 & e) >>> 0 == 0x10000000) {
            let n = el(e, 4, 0),
              r = el(e, 30, 29),
              i = eo(el(e, 23, 5), 19);
            return `ADR ${er(n)}, #${((i << 2) | r) + t}`;
          }
          if ((0xffe0001f & e) >>> 0 == 0xd4000001) {
            let t = el(e, 20, 5);
            return `SVC #${t}`;
          }
          return `.word 0x${e.toString(16).padStart(8, "0")}`;
        })(i.getUint32(t, !0), t);
        r.push({ offset: t, text: `	${n}` });
      }
      return r;
    })(t.textSection.data, t.symbols, n),
    i = new Map();
  for (let e of t.symbols)
    if (e.name) {
      let n = t.sections[e.sectionIndex];
      n && (".data" === n.name || ".rodata" === n.name || ".data.ro" === n.name) && i.set(e.name, e.value);
    }
  let s = (function (e) {
      let t = new Map(),
        n = new Set();
      for (let r of e)
        if (r.isLabel && void 0 !== r.originalOffset) {
          let e = r.text.replace(/:$/, "");
          (t.set(r.originalOffset, e), n.add(e));
        }
      let r = new Set(),
        i = /\b(?:B|BL|B\.\w+)\s+#(-?\d+)/i,
        s = /\b(?:CBZ|CBNZ)\s+(?:X|W)\d+,\s*#(-?\d+)/i;
      for (let t of e) {
        if (t.isLabel) continue;
        let e = i.exec(t.text);
        (e && r.add(parseInt(e[1])), (e = s.exec(t.text)) && r.add(parseInt(e[1])));
      }
      let a = 0;
      for (let e of r) t.has(e) || t.set(e, `__L${a++}`);
      let o = [];
      for (let r of e) {
        if (r.isLabel) {
          o.push(r.text);
          continue;
        }
        let e = r.originalOffset;
        if (void 0 !== e) {
          let r = t.get(e);
          r && !n.has(r) && o.push(`${r}:`);
        }
        let i = r.text;
        ((i = (i = i.replace(/\b(B|BL|B\.\w+)\s+#(-?\d+)/i, (e, n, r) => {
          let i = t.get(parseInt(r));
          return i ? `${n} ${i}` : e;
        })).replace(/\b(CBZ|CBNZ)\s+(X\d+|W\d+),\s*#(-?\d+)/i, (e, n, r, i) => {
          let s = t.get(parseInt(i));
          return s ? `${n} ${r}, ${s}` : e;
        })),
          o.push(i));
      }
      return o.join("\n");
    })(
      (function (e, t, n) {
        let { symbols: r, relocations: i, textSection: s, dataSection: a, rodataSection: o } = t,
          l = new Map();
        for (let e of i) l.set(e.offset, e);
        let u = new Map();
        for (let e of i)
          if (275 === e.type || 311 === e.type) {
            let t = r[e.symbolIndex];
            t && u.set(e.offset, { symbolName: t.name, offset: e.offset });
          }
        let c = new Map();
        for (let e of i)
          if (283 === e.type) {
            let t = r[e.symbolIndex];
            t && c.set(e.offset, t.name);
          }
        let f = new Map();
        for (let e of r)
          if (e.name && a) {
            t.sections.indexOf(s);
            let n = t.sections.indexOf(a),
              r = o ? t.sections.indexOf(o) : -1;
            (e.sectionIndex === n || e.sectionIndex === r) && f.set(e.value, e.name);
          }
        let d = [],
          h = !1;
        for (let t = 0; t < e.length; t++) {
          if (h) {
            h = !1;
            continue;
          }
          let n = e[t];
          if (n.isLabel) {
            let e = n.text.replace(/^([^:]+):/, (e, t) => `${ec(t)}:`);
            d.push({ text: e, isLabel: !0, originalOffset: n.offset });
            continue;
          }
          let i = l.get(n.offset);
          if (i) {
            if (283 === i.type) {
              let e = r[i.symbolIndex];
              if (e) {
                d.push({ text: `	BL ${ec(e.name)}`, originalOffset: n.offset });
                continue;
              }
            }
            if (275 === i.type) {
              let s = r[i.symbolIndex],
                a = e[t + 1];
              if (a && !a.isLabel) {
                let e = l.get(a.offset);
                if (e && (277 === e.type || 286 === e.type || 285 === e.type || 278 === e.type)) {
                  let e = n.text.match(/ADRP\s+(X\d+|LR|FP)/i);
                  if (e && s) {
                    let t = e[1];
                    (d.push({ text: `	LDR ${t}, =${ec(s.name)}`, originalOffset: n.offset }), (h = !0));
                    continue;
                  }
                }
              }
            }
            if (311 === i.type) {
              let s = r[i.symbolIndex],
                a = e[t + 1];
              if (a && !a.isLabel) {
                let e = l.get(a.offset);
                if (e && 312 === e.type) {
                  let e = n.text.match(/ADRP\s+(X\d+|LR|FP)/i);
                  if (e && s) {
                    let t = e[1];
                    (d.push({ text: `	LDR ${t}, =${ec(s.name)}`, originalOffset: n.offset }), (h = !0));
                    continue;
                  }
                }
              }
            }
            if (264 === i.type || 266 === i.type || 268 === i.type || 269 === i.type) {
              let s = r[i.symbolIndex];
              if (s && 264 === i.type) {
                let r = n.text.match(/MOV[ZK]?\s+(X\d+|W\d+)/i) || n.text.match(/MOV\s+(X\d+|W\d+)/i);
                if (r) {
                  let i = r[1].toUpperCase(),
                    a = t + 1;
                  for (; a < e.length && !e[a].isLabel;) {
                    let t = l.get(e[a].offset);
                    if (t && (266 === t.type || 268 === t.type || 269 === t.type)) a++;
                    else break;
                  }
                  let o = i.startsWith("W") ? `X${i.slice(1)}` : i;
                  d.push({ text: `	LDR ${o}, =${ec(s.name)}`, originalOffset: n.offset });
                  let u = a - t - 1;
                  for (let e = 0; e < u; e++) t++;
                  continue;
                }
              }
            }
          }
          d.push({ text: n.text, isLabel: n.isLabel, originalOffset: n.offset });
        }
        return d;
      })(r, t, 0),
    ),
    a = "",
    o = (e, n) => {
      if (!e || 0 === e.data.length) return "";
      let r = t.sections.indexOf(e),
        i = t.symbols.filter((e) => e.sectionIndex === r && e.name).sort((e, t) => e.value - t.value),
        s = "";
      for (let t = 0; t < i.length; t++) {
        let n = i[t],
          r = t + 1 < i.length ? i[t + 1].value : e.data.length,
          a = e.data.slice(n.value, r);
        if (
          ((s += `${n.name.replace(/[^a-zA-Z0-9_]/g, "_")}:
`),
          a.length > 0 && 0 === a[a.length - 1])
        ) {
          let e = a.slice(0, -1),
            t = !0;
          for (let n of e)
            if (10 !== n && 9 !== n && 13 !== n && (n < 32 || n > 126)) {
              t = !1;
              break;
            }
          if (t && e.length > 0) {
            let t = new TextDecoder()
              .decode(e)
              .replace(/\\/g, "\\\\")
              .replace(/\n/g, "\\n")
              .replace(/\t/g, "\\t")
              .replace(/"/g, '\\"');
            s += `	.asciz "${t}"
`;
            continue;
          }
        }
        if (a.length > 0) {
          let e = [];
          for (let t of a) e.push(String(t));
          s += `	.byte ${e.join(", ")}
`;
        }
      }
      return s;
    },
    l = o(t.dataSection, ".data"),
    u = o(t.rodataSection, ".rodata");
  (l || u) && (a = ".data\n" + l + u);
  let c = "";
  return (a && (c += a + "\n"), (c += ".text\n" + s));
}
function ey(e) {
  try {
    let t = A(ef + "\n" + e),
      n = G(t);
    return { stdout: n.stdout, error: n.error };
  } catch (e) {
    return { stdout: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function ew(e) {
  try {
    let t = eg(e),
      n = eb(t),
      r = ey(n);
    return { stdout: r.stdout, stderr: "", error: r.error, generatedCode: n };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function ev(e, t) {
  let n = [];
  for (let r of t)
    try {
      let t;
      if (r.code) {
        let n = (function (e) {
          let t = e;
          t = t.replace(/^\s*#include\s+[<"][^>"]+[>"]\s*\n/gm, "");
          let n = /int\s+main\s*\([^)]*\)\s*\{/.exec(t);
          if (n) {
            let e = n.index,
              r = 0,
              i = e,
              s = !1;
            for (let n = e; n < t.length; n++)
              if ("{" === t[n]) (r++, (s = !0));
              else if ("}" === t[n] && (r--, s && 0 === r)) {
                i = n + 1;
                break;
              }
            t = t.slice(0, e) + t.slice(i);
          }
          return t.trim();
        })(e);
        t = r.code.replace("{{FUNC}}", n);
      } else t = e;
      let i = eg(t),
        s = eb(i),
        a = ey(s),
        o = "" !== a.error,
        l = o ? a.error : a.stdout;
      n.push({ name: r.name, passed: !o && a.stdout === r.expected, actual: l, expected: r.expected });
    } catch (e) {
      n.push({
        name: r.name,
        passed: !1,
        actual: e instanceof Error ? e.message : String(e),
        expected: r.expected,
      });
    }
  return n;
}
let ex = !1;
let e$ = null;
let e_ = null;
let eE = 0;
let eS = !1;
async function ek(e) {
  if (!ex || !e_)
    return {
      stdout: "",
      stderr: "",
      error: "Gleam runtime is not loaded. Please wait for it to initialize.",
    };
  try {
    if (!eS) {
      eE++;
      let e = await fetch("/gleam/stdlib-sources.json"),
        t = await e.json();
      for (let [e, n] of Object.entries(t)) e_.write_module(eE, e, n);
      eS = !0;
    }
    (e_.write_module(eE, "main", e), e_.compile_package(eE, "javascript"));
    let t = [];
    for (;;) {
      let e = e_.pop_warning(eE);
      if (!e) break;
      t.push(e.trimStart());
    }
    let n = e_.read_compiled_javascript(eE, "main");
    if (!n) return { stdout: "", stderr: "", error: "Compilation produced no output" };
    return { stdout: (await eL(n)).stdout, stderr: t.join("\n"), error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return (
      (e.includes("panic") || e.includes("unreachable")) && (eS = !1),
      { stdout: "", stderr: "", error: e.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, "") }
    );
  }
}
async function eL(e) {
  let t,
    n = "",
    r = [],
    i = [],
    s = /import\s+\*\s+as\s+(\S+)\s+from\s+"([^"]+)";?/g;
  for (; null !== (t = s.exec(e));) {
    let e = t[1],
      n = t[2].replace(/^\.\//, "/gleam/precompiled/"),
      s = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ n);
    (r.push(e), i.push(s));
  }
  let a = /import\s*\{([^}]+)\}\s*from\s*"([^"]+)";?/g;
  for (; null !== (t = a.exec(e));) {
    let e = t[1]
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean),
      n = t[2].replace(/^\.\//, "/gleam/precompiled/"),
      s = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ n);
    for (let t of e) {
      let e = t.split(/\s+as\s+/),
        n = e[0].trim(),
        a = e.length > 1 ? e[1].trim() : n;
      (r.push(a), i.push(s[n]));
    }
  }
  let o = e.replace(/import\s+\*\s+as\s+\S+\s+from\s+"[^"]+";?\s*/g, "");
  o = (o = o.replace(/import\s*\{[^}]+\}\s*from\s*"[^"]+";?\s*/g, "")).replace(/\bexport\s+/g, "");
  let l = console.log,
    u = console.error,
    c = console.warn;
  ((console.log = (...e) => {
    n += e.map(eC).join(" ") + "\n";
  }),
    (console.error = (...e) => {
      n += e.map(eC).join(" ") + "\n";
    }),
    (console.warn = (...e) => {
      n += e.map(eC).join(" ") + "\n";
    }));
  try {
    Function(...r, o + "\nif (typeof main === 'function') main();")(...i);
  } finally {
    ((console.log = l), (console.error = u), (console.warn = c));
  }
  return { stdout: n };
}
function eC(e) {
  return "string" == typeof e ? e : null == e ? "Nil" : String(e);
}
async function eN(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e;
        t = t.replace(/^\s*import\s+.+$/gm, "");
        let n = /pub\s+fn\s+main\s*\(\s*\)\s*(\{|->\s*\w+\s*\{)/.exec(t);
        if (n) {
          let e = n.index,
            r = 0,
            i = e,
            s = !1;
          for (let n = e; n < t.length; n++)
            if ("{" === t[n]) (r++, (s = !0));
            else if ("}" === t[n] && (r--, s && 0 === r)) {
              i = n + 1;
              break;
            }
          t = t.slice(0, e) + t.slice(i);
        }
        return t.trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await ek(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({ name: r.name, passed: !s && i.stdout === r.expected, actual: a, expected: r.expected });
  }
  return n;
}
let eR = !1;
let eI = null;
let eM = null;
async function eA(e) {
  if (!eR || !eM)
    return { stdout: "", stderr: "", error: "R runtime is not loaded. Please wait for it to initialize." };
  try {
    let t = await new eM.Shelter();
    try {
      let n = await t.captureR(e, { withAutoprint: !0, captureStreams: !0, captureConditions: !1 }),
        r = "",
        i = "";
      for (let e of n.output)
        "stdout" === e.type ? (r += e.data + "\n") : "stderr" === e.type && (i += e.data + "\n");
      return { stdout: r, stderr: i, error: "" };
    } finally {
      await t.purge();
    }
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function eT(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = !1,
          i = 0;
        for (let e of t)
          r
            ? (n.push(e),
              (i += (e.match(/\{/g) || []).length),
              (i -= (e.match(/\}/g) || []).length) <= 0 && ((r = !1), (i = 0)))
            : e.match(/^\s*\w+\s*<-\s*function\s*\(/)
              ? (n.push(e),
                (i += (e.match(/\{/g) || []).length),
                (i -= (e.match(/\}/g) || []).length) > 0 && (r = !0))
              : (e.match(/^\s*#/) || "" === e.trim()) && n.push(e);
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await eA(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({ name: r.name, passed: !s && i.stdout === r.expected, actual: a, expected: r.expected });
  }
  return n;
}
let eD = null;
let eX = ["Unresolved Reference:", "WARNING:", "ERROR:"];
function ej(e) {
  let t = e.split("\n").filter((e) => e.trim() && !eX.some((t) => e.includes(t)));
  return ("1" === t[0] && t.shift(), t.length > 0 ? t.join("\n") + "\n" : "");
}
function eO() {
  return (eD || (eD = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "/holyc/aiwnios.js")), eD);
}
async function eB(e) {
  let t, n;
  try {
    t = await eO();
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: `Failed to load HolyC runtime: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
  let r = "",
    i = "";
  try {
    n = await t.default({
      print: (e) => {
        r += e + "\n";
      },
      printErr: (e) => {
        i += e + "\n";
      },
      noInitialRun: !0,
    });
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: `Failed to initialize HolyC runtime: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
  n.FS.writeFile("/main.hc", e);
  let s = n.stringToNewUTF8("/main.hc");
  (n._holyc_set_file(s), n._emscripten_builtin_free(s));
  try {
    n.callMain([]);
  } catch (e) {
    if (e instanceof Error && !e.message.includes("ExitStatus") && (e.status, 1))
      return { stdout: ej(r), stderr: i, error: e.message };
  }
  return (
    await new Promise((e, t) => {
      let r = 0,
        i = setTimeout(() => {
          t(Error("HolyC execution timed out"));
        }, 3e4);
      setTimeout(function s() {
        if (n._holyc_is_done()) {
          (clearTimeout(i), e());
          return;
        }
        if ((n._holyc_step(), ++r >= 1e4)) {
          (clearTimeout(i), t(Error("HolyC execution step limit exceeded")));
          return;
        }
        setTimeout(s, 50);
      }, 50);
    }),
    { stdout: ej(r), stderr: i, error: "" }
  );
}
async function eP(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1,
          s = /^(I8|I16|I32|I64|U8|U16|U32|U64|F64|Bool|U0)\s+\w+\s*\(/,
          a = /^class\s+\w+/;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            for (let i of (n.push(e), t)) "{" === i ? r++ : "}" === i && r--;
            r <= 0 && ((i = !1), (r = 0));
          } else if (s.test(t) || a.test(t)) {
            for (let i of (n.push(e), t)) "{" === i ? r++ : "}" === i && r--;
            r > 0 && (i = !0);
          } else (t.startsWith("//") || "" === t) && n.push(e);
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await eB(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({ name: r.name, passed: !s && i.stdout === r.expected, actual: a, expected: r.expected });
  }
  return n;
}
function ez(e) {
  let t = e.split("/").filter(Boolean),
    n = [];
  for (let e of t) ".." === e ? n.pop() : "." !== e && n.push(e);
  return "/" + n.join("/");
}
function eU(e, t) {
  return "~" === e || "" === e
    ? "/home/user"
    : e.startsWith("~/")
      ? ez("/home/user/" + e.slice(2))
      : e.startsWith("/")
        ? ez(e)
        : ez(t + "/" + e);
}
function eW(e, t) {
  let n = t.split("/").filter(Boolean),
    r = e;
  for (let e of n) {
    if ("dir" !== r.type) return null;
    let t = r.children[e];
    if (!t) return null;
    r = t;
  }
  return r;
}
function eF(e, t) {
  let n = t.split("/").filter(Boolean);
  if (0 === n.length) return null;
  let r = n[n.length - 1],
    i = eW(e, "/" + n.slice(0, -1).join("/"));
  return i && "dir" === i.type ? { dir: i, name: r } : null;
}
function eH(e, t, n) {
  let r = eF(e, t);
  return !!r && ((r.dir.children[r.name] = n), !0);
}
function eV(e, t) {
  let n = eF(e, t);
  return !!n && n.name in n.dir.children && (delete n.dir.children[n.name], !0);
}
function eG(e, t, n) {
  if (t >= e.length) return { value: "$", end: t };
  if ("{" === e[t]) {
    let r = e.indexOf("}", t + 1);
    return -1 === r ? { value: "${", end: t + 1 } : { value: n[e.slice(t + 1, r)] ?? "", end: r + 1 };
  }
  let r = t;
  for (; r < e.length && /\w/.test(e[r]);) r++;
  return r === t ? { value: "$", end: t } : { value: n[e.slice(t, r)] ?? "", end: r };
}
function eq(e, t) {
  let n = [],
    r = 0,
    i = "",
    s = !1;
  for (; r < e.length;) {
    let a = e[r];
    if ('"' === a) {
      for (s = !0, r++; r < e.length && '"' !== e[r];)
        if ("\\" === e[r]) ++r < e.length && ((i += e[r]), r++);
        else if ("$" === e[r]) {
          let { value: n, end: s } = eG(e, r + 1, t);
          ((i += n), (r = s));
        } else i += e[r++];
      r++;
    } else if ("'" === a) {
      for (s = !0, r++; r < e.length && "'" !== e[r];) i += e[r++];
      r++;
    } else if ("$" === a) {
      s = !0;
      let { value: n, end: a } = eG(e, r + 1, t);
      ((i += n), (r = a));
    } else (" " === a || "	" === a ? s && (n.push(i), (i = ""), (s = !1)) : ((s = !0), (i += a)), r++);
  }
  return (s && n.push(i), n);
}
function eZ(e, t) {
  return eq(e, t).join(" ");
}
function eY(e) {
  let t = {
    fs: {
      type: "dir",
      permissions: 493,
      children: {
        home: {
          type: "dir",
          permissions: 493,
          children: {
            user: {
              type: "dir",
              permissions: 493,
              children: {
                "hello.txt": { type: "file", content: "Hello, Linux!\n", permissions: 420 },
                "notes.txt": {
                  type: "file",
                  content: "Learn Linux\nPractice daily\nHave fun\n",
                  permissions: 420,
                },
                docs: {
                  type: "dir",
                  permissions: 493,
                  children: {
                    "readme.txt": { type: "file", content: "This is a readme file.\n", permissions: 420 },
                  },
                },
              },
            },
          },
        },
        etc: {
          type: "dir",
          permissions: 493,
          children: {
            hosts: { type: "file", content: "127.0.0.1 localhost\n::1 localhost\n", permissions: 420 },
          },
        },
        tmp: { type: "dir", permissions: 1023, children: {} },
        var: {
          type: "dir",
          permissions: 493,
          children: {
            log: {
              type: "dir",
              permissions: 493,
              children: {
                "app.log": {
                  type: "file",
                  content:
                    "INFO: Application started\nWARN: Low memory\nERROR: Connection failed\nINFO: Retry successful\n",
                  permissions: 420,
                },
              },
            },
          },
        },
      },
    },
    cwd: "/home/user",
    vars: {
      HOME: "/home/user",
      USER: "user",
      SHELL: "/bin/bash",
      PATH: "/usr/local/bin:/usr/bin:/bin",
      PWD: "/home/user",
    },
  };
  try {
    let n = e.split("\n");
    return {
      stdout: (function e(t, n) {
        let r = "",
          i = 0;
        for (; i < t.length;) {
          let s = t[i].trim();
          if ("" === s || s.startsWith("#")) {
            i++;
            continue;
          }
          if (s.startsWith("for ") && (s.includes("; do") || / do$/.test(s))) {
            let s = (function (e, t, n) {
              let r = e[t].trim(),
                i =
                  r.match(/^for\s+(\w+)\s+in\s+(.*?)\s*;\s*do\s*$/) ??
                  r.match(/^for\s+(\w+)\s+in\s+(.*?)\s+do\s*$/),
                s = i ? i[1] : "i",
                a = eq(i ? i[2] : "", n),
                o = t + 1,
                l = [],
                u = 1;
              for (; o < e.length;) {
                let t = e[o].trim();
                if ((t.startsWith("for ") && u++, "done" === t && 0 == --u))
                  return { varName: s, list: a, bodyLines: l, endIdx: o + 1 };
                (l.push(e[o]), o++);
              }
              return { varName: s, list: a, bodyLines: l, endIdx: o };
            })(t, i, n.vars);
            for (let t of s.list) ((n.vars[s.varName] = t), (r += e(s.bodyLines, n)));
            i = s.endIdx;
            continue;
          }
          if (s.startsWith("if ") && (s.includes("; then") || / then$/.test(s))) {
            let s = (function (e, t) {
              let n = e[t].trim(),
                r = n.match(/^if\s+(.*?)\s*;\s*then\s*$/) ?? n.match(/^if\s+(.*?)\s+then\s*$/),
                i = r ? r[1].trim() : n.slice(3).trim(),
                s = t + 1,
                a = [],
                o = [],
                l = !1,
                u = 1;
              for (; s < e.length;) {
                let t = e[s].trim();
                if (
                  (t.startsWith("if ") && (t.endsWith("; then") || t.endsWith(" then")) && u++,
                  "fi" === t && 0 == --u)
                )
                  return { condition: i, thenLines: a, elseLines: o, endIdx: s + 1 };
                (1 === u && ("else" === t || t.startsWith("elif "))
                  ? (l = !0)
                  : l
                    ? o.push(e[s])
                    : a.push(e[s]),
                  s++);
              }
              return { condition: i, thenLines: a, elseLines: o, endIdx: s };
            })(t, i);
            (!(function (e, t) {
              let n = e.trim(),
                r = n.match(/^\[\s*(.*?)\s*\]$/) ?? n.match(/^test\s+(.*)$/);
              if (!r) return !1;
              let i = eZ(r[1], t.vars);
              if (/^-f\s/.test(i)) {
                let e = i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, ""),
                  n = eW(t.fs, eU(e, t.cwd));
                return null !== n && "file" === n.type;
              }
              if (/^-d\s/.test(i)) {
                let e = i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, ""),
                  n = eW(t.fs, eU(e, t.cwd));
                return null !== n && "dir" === n.type;
              }
              if (/^-e\s/.test(i)) {
                let e = i
                  .slice(2)
                  .trim()
                  .replace(/^["']|["']$/g, "");
                return null !== eW(t.fs, eU(e, t.cwd));
              }
              if (/^-z\s/.test(i))
                return (
                  "" ===
                  i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, "")
                );
              if (/^-n\s/.test(i))
                return (
                  "" !==
                  i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, "")
                );
              let s = i.match(/^(.*?)\s*=\s*(.*?)$/);
              if (s) return s[1].replace(/^["']|["']$/g, "") === s[2].replace(/^["']|["']$/g, "");
              let a = i.match(/^(.*?)\s*!=\s*(.*?)$/);
              if (a) return a[1].replace(/^["']|["']$/g, "") !== a[2].replace(/^["']|["']$/g, "");
              let o = i.match(/^(\S+)\s+(-eq|-ne|-lt|-le|-gt|-ge)\s+(\S+)$/);
              if (o) {
                let e = parseInt(o[1]),
                  t = parseInt(o[3]);
                switch (o[2]) {
                  case "-eq":
                    return e === t;
                  case "-ne":
                    return e !== t;
                  case "-lt":
                    return e < t;
                  case "-le":
                    return e <= t;
                  case "-gt":
                    return e > t;
                  case "-ge":
                    return e >= t;
                }
              }
              return !1;
            })(eZ(s.condition, n.vars), n)
              ? s.elseLines.length > 0 && (r += e(s.elseLines, n))
              : (r += e(s.thenLines, n)),
              (i = s.endIdx));
            continue;
          }
          let a = s.match(/^(\w+)=(["'].*["']|[^\s|><]*)$/);
          if (a) {
            let e = a[2];
            if ((e.startsWith('"') && e.endsWith('"')) || (e.startsWith("'") && e.endsWith("'"))) {
              let t = e.slice(1, -1);
              e = e.startsWith('"') ? eZ(t, n.vars) : t;
            } else e = eZ(e, n.vars);
            ((n.vars[a[1]] = e), i++);
            continue;
          }
          ((r += (function (e, t) {
            let {
                cmd: n,
                file: r,
                append: i,
              } = (function (e) {
                let t = e.match(/^(.*?)\s*>>\s*([^\s>]+)\s*$/);
                if (t) return { cmd: t[1].trim(), file: t[2], append: !0 };
                let n = e.match(/^(.*?)\s*>\s*([^\s>]+)\s*$/);
                return n ? { cmd: n[1].trim(), file: n[2], append: !1 } : { cmd: e, file: null, append: !1 };
              })(e),
              s = (function (e) {
                let t = [],
                  n = "",
                  r = !1,
                  i = !1;
                for (let s = 0; s < e.length; s++) {
                  let a = e[s];
                  "'" !== a || i
                    ? '"' !== a || r
                      ? "|" !== a || r || i
                        ? (n += a)
                        : (t.push(n.trim()), (n = ""))
                      : ((i = !i), (n += a))
                    : ((r = !r), (n += a));
                }
                return (n.trim() && t.push(n.trim()), t);
              })(n),
              a = "",
              o = "",
              l = "";
            for (let e of s) {
              let n = (function (e, t, n) {
                let r = eq(e, n.vars);
                if (0 === r.length) return { stdout: "", stderr: "" };
                let i = r[0],
                  s = r.slice(1);
                switch (i) {
                  case "echo":
                    return (function (e) {
                      let t = "",
                        n = 0;
                      for (; n < e.length && e[n].startsWith("-") && /^-[neE]+$/.test(e[n]);)
                        ((t += e[n].slice(1)), n++);
                      let r = e.slice(n).join(" "),
                        i = t.includes("n"),
                        s = r;
                      return (
                        t.includes("e") &&
                          (s = s.replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/\\\\/g, "\\")),
                        { stdout: s + (i ? "" : "\n"), stderr: "" }
                      );
                    })(s);
                  case "printf":
                    return {
                      stdout: (s[0] ?? "").replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/\\\\/g, "\\"),
                      stderr: "",
                    };
                  case "pwd":
                    return { stdout: n.cwd + "\n", stderr: "" };
                  case "ls":
                    return (function (e, t, n) {
                      let r = !1,
                        i = !1,
                        s = t;
                      for (let n of e)
                        n.startsWith("-")
                          ? (n.includes("a") && (r = !0), n.includes("l") && (i = !0))
                          : (s = eU(n, t));
                      let a = eW(n, s);
                      if (!a)
                        return {
                          stdout: "",
                          stderr: `ls: cannot access '${s}': No such file or directory
`,
                        };
                      if ("file" === a.type) return { stdout: s.split("/").pop() + "\n", stderr: "" };
                      let o = Object.keys(a.children).sort();
                      if ((r || (o = o.filter((e) => !e.startsWith("."))), i)) {
                        let e = o.map((e) => {
                          let t = a.children[e],
                            n = "dir" === t.type,
                            r = t.permissions,
                            i =
                              (n ? "d" : "-") +
                              ((r >> 6) & 4 ? "r" : "-") +
                              ((r >> 6) & 2 ? "w" : "-") +
                              ((r >> 6) & 1 ? "x" : "-") +
                              ((r >> 3) & 4 ? "r" : "-") +
                              ((r >> 3) & 2 ? "w" : "-") +
                              ((r >> 3) & 1 ? "x" : "-") +
                              (4 & r ? "r" : "-") +
                              (2 & r ? "w" : "-") +
                              (1 & r ? "x" : "-"),
                            s = n ? 0 : t.content.length;
                          return `${i} 1 user user ${String(s).padStart(6)} Jan  1 00:00 ${e}`;
                        });
                        return { stdout: e.join("\n") + (e.length > 0 ? "\n" : ""), stderr: "" };
                      }
                      return { stdout: o.join("\n") + (o.length > 0 ? "\n" : ""), stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "cd":
                    let a, o;
                    return (
                      (a = s[0] ? eU(s[0], n.cwd) : "/home/user"),
                      (o = eW(n.fs, a))
                        ? "dir" !== o.type
                          ? {
                              stdout: "",
                              stderr: `cd: ${a}: Not a directory
`,
                            }
                          : ((n.cwd = a), { stdout: "", stderr: "" })
                        : {
                            stdout: "",
                            stderr: `cd: ${a}: No such file or directory
`,
                          }
                    );
                  case "cat":
                    return (function (e, t, n, r) {
                      if (0 === e.length) return { stdout: t, stderr: "" };
                      let i = "";
                      for (let t of e) {
                        let e = eW(r, eU(t, n));
                        if (!e)
                          return {
                            stdout: i,
                            stderr: `cat: ${t}: No such file or directory
`,
                          };
                        if ("dir" === e.type)
                          return {
                            stdout: i,
                            stderr: `cat: ${t}: Is a directory
`,
                          };
                        i += e.content;
                      }
                      return { stdout: i, stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "mkdir":
                    return (function (e, t, n) {
                      let r = !1,
                        i = [];
                      for (let t of e) "-p" === t ? (r = !0) : i.push(t);
                      for (let e of i) {
                        let i = eU(e, t);
                        if (r) {
                          let t = i.split("/").filter(Boolean),
                            r = n;
                          for (let n of t) {
                            if ("dir" !== r.type)
                              return {
                                stdout: "",
                                stderr: `mkdir: cannot create directory '${e}'
`,
                              };
                            (r.children[n] ||
                              (r.children[n] = { type: "dir", permissions: 493, children: {} }),
                              (r = r.children[n]));
                          }
                        } else {
                          let t = eF(n, i);
                          if (!t)
                            return {
                              stdout: "",
                              stderr: `mkdir: cannot create directory '${e}': No such file or directory
`,
                            };
                          if (t.dir.children[t.name])
                            return {
                              stdout: "",
                              stderr: `mkdir: cannot create directory '${e}': File exists
`,
                            };
                          t.dir.children[t.name] = { type: "dir", permissions: 493, children: {} };
                        }
                      }
                      return { stdout: "", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "touch":
                    return (function (e, t, n) {
                      for (let r of e) {
                        let e = eU(r, t);
                        if (eW(n, e)) continue;
                        let i = eF(n, e);
                        if (!i)
                          return {
                            stdout: "",
                            stderr: `touch: cannot touch '${r}': No such file or directory
`,
                          };
                        i.dir.children[i.name] = { type: "file", content: "", permissions: 420 };
                      }
                      return { stdout: "", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "rm":
                    return (function (e, t, n) {
                      let r = !1,
                        i = !1,
                        s = [];
                      for (let t of e)
                        t.startsWith("-")
                          ? ((t.includes("r") || t.includes("R")) && (r = !0), t.includes("f") && (i = !0))
                          : s.push(t);
                      for (let e of s) {
                        let s = eU(e, t),
                          a = eW(n, s);
                        if (!a) {
                          if (i) continue;
                          return {
                            stdout: "",
                            stderr: `rm: cannot remove '${e}': No such file or directory
`,
                          };
                        }
                        if ("dir" === a.type && !r)
                          return {
                            stdout: "",
                            stderr: `rm: cannot remove '${e}': Is a directory
`,
                          };
                        eV(n, s);
                      }
                      return { stdout: "", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "rmdir":
                    return (function (e, t, n) {
                      for (let r of e) {
                        let e = eU(r, t),
                          i = eW(n, e);
                        if (!i)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': No such file or directory
`,
                          };
                        if ("dir" !== i.type)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': Not a directory
`,
                          };
                        if (Object.keys(i.children).length > 0)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': Directory not empty
`,
                          };
                        eV(n, e);
                      }
                      return { stdout: "", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "cp":
                    return (function (e, t, n) {
                      let r = !1,
                        i = [];
                      for (let t of e) "-r" === t || "-R" === t || "-a" === t ? (r = !0) : i.push(t);
                      if (i.length < 2) return { stdout: "", stderr: "cp: missing destination\n" };
                      let s = eU(i[0], t),
                        a = eU(i[1], t),
                        o = eW(n, s);
                      if (!o)
                        return {
                          stdout: "",
                          stderr: `cp: cannot stat '${i[0]}': No such file or directory
`,
                        };
                      if ("dir" === o.type && !r)
                        return {
                          stdout: "",
                          stderr: `cp: -r not specified; omitting directory '${i[0]}'
`,
                        };
                      let l = eW(n, a),
                        u = a;
                      return (
                        l && "dir" === l.type && (u = ez(a + "/" + s.split("/").pop())),
                        eH(
                          n,
                          u,
                          (function e(t) {
                            if ("file" === t.type)
                              return { type: "file", content: t.content, permissions: t.permissions };
                            let n = {};
                            for (let [r, i] of Object.entries(t.children)) n[r] = e(i);
                            return { type: "dir", children: n, permissions: t.permissions };
                          })(o),
                        ),
                        { stdout: "", stderr: "" }
                      );
                    })(s, n.cwd, n.fs);
                  case "mv":
                    return (function (e, t, n) {
                      if (e.length < 2) return { stdout: "", stderr: "mv: missing destination\n" };
                      let r = eU(e[0], t),
                        i = eU(e[1], t),
                        s = eW(n, r);
                      if (!s)
                        return {
                          stdout: "",
                          stderr: `mv: cannot stat '${e[0]}': No such file or directory
`,
                        };
                      let a = eW(n, i),
                        o = i;
                      return (
                        a && "dir" === a.type && (o = ez(i + "/" + r.split("/").pop())),
                        eH(n, o, s),
                        eV(n, r),
                        { stdout: "", stderr: "" }
                      );
                    })(s, n.cwd, n.fs);
                  case "head":
                    return (function (e, t, n, r) {
                      let i = 10,
                        s = null;
                      for (let t = 0; t < e.length; t++)
                        "-n" === e[t] && t + 1 < e.length
                          ? (i = parseInt(e[++t]))
                          : e[t].startsWith("-n")
                            ? (i = parseInt(e[t].slice(2)))
                            : (s = e[t]);
                      let a = t;
                      if (s) {
                        let e = eW(r, eU(s, n));
                        if (!e)
                          return {
                            stdout: "",
                            stderr: `head: cannot open '${s}': No such file or directory
`,
                          };
                        if ("file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `head: cannot open '${s}': Is a directory
`,
                          };
                        a = e.content;
                      }
                      let o = a.split("\n"),
                        l = (a.endsWith("\n") ? o.slice(0, -1) : o).slice(0, i);
                      return { stdout: l.join("\n") + (l.length > 0 ? "\n" : ""), stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "tail":
                    return (function (e, t, n, r) {
                      let i = 10,
                        s = null;
                      for (let t = 0; t < e.length; t++)
                        "-n" === e[t] && t + 1 < e.length
                          ? (i = parseInt(e[++t]))
                          : e[t].startsWith("-n")
                            ? (i = parseInt(e[t].slice(2)))
                            : (s = e[t]);
                      let a = t;
                      if (s) {
                        let e = eW(r, eU(s, n));
                        if (!e)
                          return {
                            stdout: "",
                            stderr: `tail: cannot open '${s}': No such file or directory
`,
                          };
                        if ("file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `tail: cannot open '${s}': Is a directory
`,
                          };
                        a = e.content;
                      }
                      let o = a.split("\n"),
                        l = (a.endsWith("\n") ? o.slice(0, -1) : o).slice(-i);
                      return { stdout: l.join("\n") + (l.length > 0 ? "\n" : ""), stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "grep":
                    return (function (e, t, n, r) {
                      let i = !1,
                        s = !1,
                        a = "",
                        o = [],
                        l = 0;
                      for (; l < e.length;)
                        "-i" === e[l]
                          ? ((i = !0), l++)
                          : "-v" === e[l]
                            ? ((s = !0), l++)
                            : "-e" === e[l] && l + 1 < e.length
                              ? ((a = e[++l]), l++)
                              : "" === a
                                ? (a = e[l++])
                                : o.push(e[l++]);
                      if (!a) return { stdout: "", stderr: "grep: missing pattern\n" };
                      let u = new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), i ? "i" : ""),
                        c = "";
                      for (let e of (o.length > 0 &&
                        o.map((e) => {
                          let t = eW(r, eU(e, n));
                          return t && "file" === t.type ? t.content : null;
                        }),
                      o.length > 0
                        ? o.map((e) => {
                            let t = eW(r, eU(e, n));
                            return t && "file" === t.type ? t.content : null;
                          })
                        : [t])) {
                        if (null === e) continue;
                        let t = e.split("\n");
                        for (let n of e.endsWith("\n") ? t.slice(0, -1) : t)
                          u.test(n) !== s && (c += n + "\n");
                      }
                      return { stdout: c, stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "wc":
                    return (function (e, t, n, r) {
                      let i = !1,
                        s = !1,
                        a = !1,
                        o = [];
                      for (let t of e)
                        "-l" === t ? (i = !0) : "-w" === t ? (s = !0) : "-c" === t ? (a = !0) : o.push(t);
                      function l(e) {
                        let t = (e.match(/\n/g) || []).length,
                          n = e.trim() ? e.trim().split(/\s+/).length : 0;
                        return { lines: t, words: n, chars: e.length };
                      }
                      function u(e, t) {
                        let n = [];
                        return (
                          i && n.push(String(e.lines)),
                          s && n.push(String(e.words)),
                          a && n.push(String(e.chars)),
                          n.join(" ") + (t ? " " + t : "") + "\n"
                        );
                      }
                      if ((i || s || a || (i = s = a = !0), 0 === o.length))
                        return { stdout: u(l(t)), stderr: "" };
                      let c = "";
                      for (let e of o) {
                        let t = eW(r, eU(e, n));
                        if (!t || "file" !== t.type)
                          return {
                            stdout: c,
                            stderr: `wc: ${e}: No such file or directory
`,
                          };
                        c += u(l(t.content), e);
                      }
                      return { stdout: c, stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "sort":
                    return (function (e, t, n, r) {
                      let i = !1,
                        s = !1,
                        a = null;
                      for (let t of e) "-r" === t ? (i = !0) : "-u" === t ? (s = !0) : (a = t);
                      let o = t;
                      if (a) {
                        let e = eW(r, eU(a, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `sort: ${a}: No such file or directory
`,
                          };
                        o = e.content;
                      }
                      let l = [...(o.endsWith("\n") ? o.slice(0, -1).split("\n") : o.split("\n"))].sort();
                      return (
                        i && l.reverse(),
                        s && (l = l.filter((e, t, n) => n.indexOf(e) === t)),
                        { stdout: l.join("\n") + "\n", stderr: "" }
                      );
                    })(s, t, n.cwd, n.fs);
                  case "uniq":
                    return (function (e, t, n, r) {
                      let i = null;
                      for (let t of e) t.startsWith("-") || (i = t);
                      let s = t;
                      if (i) {
                        let e = eW(r, eU(i, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `uniq: ${i}: No such file or directory
`,
                          };
                        s = e.content;
                      }
                      let a = s.endsWith("\n") ? s.slice(0, -1).split("\n") : s.split("\n"),
                        o = [];
                      for (let e = 0; e < a.length; e++) (0 === e || a[e] !== a[e - 1]) && o.push(a[e]);
                      return { stdout: o.join("\n") + "\n", stderr: "" };
                    })(s, t, n.cwd, n.fs);
                  case "cut":
                    return (function (e, t, n, r) {
                      let i = "	",
                        s = "",
                        a = null;
                      for (let t = 0; t < e.length; t++)
                        "-d" === e[t] && t + 1 < e.length
                          ? (i = e[++t])
                          : e[t].startsWith("-d")
                            ? (i = e[t].slice(2))
                            : "-f" === e[t] && t + 1 < e.length
                              ? (s = e[++t])
                              : e[t].startsWith("-f")
                                ? (s = e[t].slice(2))
                                : (a = e[t]);
                      let o = s.split(",").map((e) => parseInt(e) - 1),
                        l = t;
                      if (a) {
                        let e = eW(r, eU(a, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `cut: ${a}: No such file or directory
`,
                          };
                        l = e.content;
                      }
                      return {
                        stdout:
                          (l.endsWith("\n") ? l.slice(0, -1).split("\n") : l.split("\n"))
                            .map((e) => {
                              let t = e.split(i);
                              return o.map((e) => t[e] ?? "").join(i);
                            })
                            .join("\n") + "\n",
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "tr":
                    return (function (e, t) {
                      if (e.length < 2) return { stdout: t, stderr: "" };
                      let n = e[0],
                        r = e[1],
                        i = t;
                      for (let e = 0; e < n.length; e++) {
                        let t = r[e] ?? r[r.length - 1];
                        i = i.split(n[e]).join(t);
                      }
                      return { stdout: i, stderr: "" };
                    })(s, t);
                  case "chmod":
                    return (function (e, t, n) {
                      if (e.length < 2) return { stdout: "", stderr: "chmod: missing operand\n" };
                      let r = e[0],
                        i = parseInt(r, 8);
                      if (isNaN(i))
                        return {
                          stdout: "",
                          stderr: `chmod: invalid mode: '${r}'
`,
                        };
                      for (let r = 1; r < e.length; r++) {
                        let s = eW(n, eU(e[r], t));
                        if (!s)
                          return {
                            stdout: "",
                            stderr: `chmod: cannot access '${e[r]}': No such file or directory
`,
                          };
                        s.permissions = i;
                      }
                      return { stdout: "", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "find":
                    return (function (e, t, n) {
                      let r = t,
                        i = null,
                        s = null;
                      for (let n = 0; n < e.length; n++)
                        "-name" === e[n] && n + 1 < e.length
                          ? (i = e[++n])
                          : "-type" === e[n] && n + 1 < e.length
                            ? (s = e[++n])
                            : e[n].startsWith("-") || (r = eU(e[n], t));
                      let a = [],
                        o = eW(n, r);
                      if (o && (a.push(r), "dir" === o.type))
                        for (let [e, t] of Object.entries(o.children))
                          !(function e(t, n) {
                            if (s && t.type !== ("d" === s ? "dir" : "file")) {
                              if ("dir" === t.type)
                                for (let [r, i] of Object.entries(t.children)) e(i, n + "/" + r);
                              return;
                            }
                            let r = n.split("/").pop() ?? "";
                            if (
                              ((!i ||
                                RegExp("^" + i.replace(/\*/g, ".*").replace(/\?/g, ".") + "$").test(r)) &&
                                a.push(n),
                              "dir" === t.type)
                            )
                              for (let [r, i] of Object.entries(t.children)) e(i, n + "/" + r);
                          })(t, r + "/" + e);
                      return { stdout: a.join("\n") + "\n", stderr: "" };
                    })(s, n.cwd, n.fs);
                  case "whoami":
                    return { stdout: "user\n", stderr: "" };
                  case "hostname":
                    return { stdout: "hypercode\n", stderr: "" };
                  case "uname":
                    if (s.includes("-a"))
                      return { stdout: "Linux hypercode 6.1.0 #1 SMP x86_64 GNU/Linux\n", stderr: "" };
                    return { stdout: "Linux\n", stderr: "" };
                  case "date":
                    return { stdout: "Thu Jan  1 00:00:00 UTC 1970\n", stderr: "" };
                  case "true":
                  case "sleep":
                    return { stdout: "", stderr: "" };
                  case "false":
                    return { stdout: "", stderr: "false\n" };
                  case "read":
                    return (s.length > 0 && (n.vars[s[0]] = ""), { stdout: "", stderr: "" });
                  default:
                    return {
                      stdout: "",
                      stderr: `${i}: command not found
`,
                    };
                }
              })(e, a, t);
              ((a = n.stdout), (o = n.stdout), (l += n.stderr));
            }
            if (r) {
              let e = eU(r, t.cwd),
                n = eW(t.fs, e),
                s = n && "file" === n.type ? n.content : "",
                a = i ? s + o : o;
              return (eH(t.fs, e, { type: "file", content: a, permissions: 420 }), { stdout: "", stderr: l });
            }
            return { stdout: o, stderr: l };
          })(s, n).stdout),
            i++);
        }
        return r;
      })(n, t),
      stderr: "",
      error: "",
    };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function eK(e) {
  let t = eY(e);
  return { stdout: t.stdout, stderr: t.stderr, error: t.error };
}
async function eJ(e, t) {
  let n = [];
  for (let r of t) {
    let t = eY(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({ name: r.name, passed: !i && t.stdout === r.expected, actual: s, expected: r.expected });
  }
  return n;
}
let eQ = !1;
async function e0(e) {
  try {
    let t = "",
      n = console.log;
    console.log = (...e) => {
      t += e.map((e) => ("string" == typeof e ? e : String(e))).join(" ") + "\n";
    };
    try {
      Function(e)();
    } finally {
      console.log = n;
    }
    return { stdout: t, stderr: "", error: "" };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function e1(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1;
        for (let e of t) {
          let t = (e.match(/\{/g) || []).length,
            s = (e.match(/\}/g) || []).length;
          i || 0 !== r
            ? (n.push(e), (r += t - s) <= 0 && ((i = !1), (r = 0)))
            : (e.match(/^\s*function\s+\w+/) ||
                e.match(/^\s*(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\(/) ||
                e.match(/^\s*class\s+\w+/)) &&
              ((i = !0), n.push(e), (r += t - s) <= 0 && ((i = !1), (r = 0)));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await e0(t),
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
let e2 = !1;
let e6 = null;
let e8 = null;
async function e4(e) {
  if (!e2 || !e8) return { stdout: "", stderr: "", error: "TypeScript compiler not loaded." };
  try {
    let t = e8.transpileModule(e, {
        compilerOptions: { target: e8.ScriptTarget.ES2020, module: e8.ModuleKind.None, strict: !1 },
      }).outputText,
      n = "",
      r = console.log;
    console.log = (...e) => {
      n += e.map((e) => ("string" == typeof e ? e : String(e))).join(" ") + "\n";
    };
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return { stdout: n, stderr: "", error: "" };
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function e3(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1;
        for (let e of t) {
          let t = (e.match(/\{/g) || []).length,
            s = (e.match(/\}/g) || []).length;
          i || 0 !== r
            ? (n.push(e), (r += t - s) <= 0 && ((i = !1), (r = 0)))
            : (e.match(/^\s*function\s+\w+/) ||
                e.match(/^\s*(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\(/) ||
                e.match(/^\s*interface\s+\w+/) ||
                e.match(/^\s*type\s+\w+\s*=/) ||
                e.match(/^\s*enum\s+\w+/) ||
                e.match(/^\s*class\s+\w+/)) &&
              ((i = !0), n.push(e), (r += t - s) <= 0 && ((i = !1), (r = 0)));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await e4(t),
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
let e5 = null;
let e9 = !1;
let e7 = !1;
async function te() {
  if (!e9 && !e7) {
    e7 = !0;
    try {
      let [{ WASI: t, OpenFile: n, File: r, ConsoleStdout: i }, { RubyVM: s }] = await Promise.all([
          import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
          import(/* webpackChunkName: "rt-rubywasm-wasi" */ "@ruby/wasm-wasi"),
        ]),
        a = await fetch("/ruby/ruby.wasm");
      if (!a.ok) throw Error(`Failed to fetch ruby.wasm: ${a.status}`);
      let o = await WebAssembly.compileStreaming(a),
        l = new n(new r(new Uint8Array())),
        u = i.lineBuffered((e) => console.log(e)),
        c = i.lineBuffered((e) => console.error(e)),
        f = new t([], [], [l, u, c]),
        { vm: d } = await s.instantiateModule({ module: o, wasip1: f });
      (d.eval(`
# FIX(ruby): class names must start with a capital letter (was __HypercodeIO, a syntax error)
class HypercodeIO__
  attr_reader :__buffer
  def initialize
    @__buffer = ""
  end
  def reset
    @__buffer = ""
  end
  def write(str)
    @__buffer << str.to_s
    str.to_s.bytesize
  end
  def puts(*args)
    if args.empty?
      @__buffer << "\\n"
    else
      args.each do |a|
        if a.nil?
          @__buffer << "\\n"
        elsif a.is_a?(Array)
          a.flatten.each { |x| @__buffer << x.to_s << "\\n" }
        else
          s = a.to_s
          @__buffer << s
          @__buffer << "\\n" unless s.end_with?("\\n")
        end
      end
    end
    nil
  end
  def print(*args)
    args.each { |a| @__buffer << a.to_s }
    nil
  end
  def flush; self; end
  def sync; true; end
  def sync=(v); v; end
  def fileno; 1; end
  def isatty; false; end
  def tty?; false; end
end

$__hypercode_stdout = HypercodeIO__.new
$__hypercode_stderr = HypercodeIO__.new
`),
        (e5 = d),
        (e9 = !0));
    } finally {
      e7 = !1;
    }
  }
}
async function tt(e) {
  if (!e5) return { stdout: "", stderr: "", error: "Ruby not initialized" };
  try {
    e5.eval(`
$__hypercode_stdout.reset
$__hypercode_stderr.reset
$stdout = $__hypercode_stdout
$stderr = $__hypercode_stderr
`);
    let t = "";
    try {
      e5.eval(e);
    } catch (e) {
      t = e instanceof Error ? e.message : String(e);
    }
    e5.eval(`
$stdout = STDOUT
$stderr = STDERR
`);
    let n = e5.eval("$__hypercode_stdout.__buffer").toString(),
      r = e5.eval("$__hypercode_stderr.__buffer").toString();
    return (t && !r && (r = t), { stdout: n, stderr: r, error: "" });
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function tn(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1;
        for (let e of t) {
          let t = e.trim();
          i
            ? (n.push(e),
              /^(def|class|module|begin|case)\b/.test(t) ||
              (/^(if|unless|while|until|for)\b/.test(t) && !t.includes(";"))
                ? r++
                : /\bdo\s*(\|[^|]*\|)?\s*$/.test(t) && r++,
              /^end\b/.test(t) && --r <= 0 && ((i = !1), (r = 0)))
            : /^def\s/.test(t) && ((i = !0), (r = 1), n.push(e));
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await tt(t),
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
// FIX(threejs): three.min.js is no longer published (removed in r160); 0.159.0 is the last UMD build.
let tr = "https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js";
let ti = null;
let ts = !1;
let ta = null;
async function to(e) {
  let t,
    n =
      ((t = e
        .split("\n")
        .map((e) => "    " + e)
        .join("\n")),
      `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0a0a0f; overflow: hidden; width: 100vw; height: 100vh; }
    canvas { display: block; }
    #error { color: #f87171; padding: 16px; font-family: monospace; font-size: 12px; white-space: pre-wrap; }
  </style>
</head>
<body>
  <script src="${tr}" crossorigin="anonymous"></script>
  <script>
    window.addEventListener('load', function () {
      try {
${t}
      } catch (e) {
        const div = document.createElement('div');
        div.id = 'error';
        div.textContent = e.message;
        document.body.appendChild(div);
      }
    });
  </script>
</body>
</html>`),
    r = "",
    i = "",
    s = console.log;
  console.log = (...e) => {
    r += e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
  };
  try {
    Function("THREE", e)(ti);
  } catch (t) {
    let e = t.message ?? String(t);
    /webgl|canvas|document|window|requestanimationframe|getcontext/i.test(e) || (i = e);
  } finally {
    console.log = s;
  }
  return { stdout: r, stderr: "", error: i, previewHtml: n };
}
async function tl(e, t) {
  let n = (function (e) {
    let t = e.split("\n"),
      n = [],
      r = 0,
      i = !1,
      s = [];
    for (let e of t) {
      let t = e.trim(),
        a = /^function\s+\w+/.test(t),
        o = /^(const|let|var)\s+\w+\s*=\s*(async\s+)?(function|\()/.test(t);
      if (!i && (a || o)) {
        for (let t of ((i = !0), (s = [e]), (r = 0), e)) "{" === t ? r++ : "}" === t && r--;
        0 !== r || t.endsWith("{") || (n.push(e), (s = []), (i = !1));
      } else if (i) {
        for (let t of (s.push(e), e)) "{" === t ? r++ : "}" === t && r--;
        r <= 0 && (n.push(s.join("\n")), (s = []), (i = !1), (r = 0));
      }
    }
    return n.join("\n\n");
  })(e);
  return t.map((t) => {
    let r = t.code ? t.code.replace("{{FUNC}}", n) : e,
      i = "",
      s = console.log;
    console.log = (...e) => {
      i +=
        e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
    };
    try {
      Function("THREE", r)(ti);
    } catch (e) {
    } finally {
      console.log = s;
    }
    return { name: t.name, passed: i === t.expected, actual: i, expected: t.expected };
  });
}
let tu = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/";
let tc = `${tu}pyodide.js`;
let tf = null;
let td = !1;
let th = null;
async function tp(e) {
  if (!tf) return { stdout: "", stderr: "", error: "Python runtime not initialized" };
  let t = "",
    n = "",
    r = "";
  try {
    tf.runPython(`import sys as _sys, io as _io
_hyp_out = _io.StringIO()
_hyp_err = _io.StringIO()
_hyp_orig_out = _sys.stdout
_hyp_orig_err = _sys.stderr
_sys.stdout = _hyp_out
_sys.stderr = _hyp_err`);
  } catch {
    return { stdout: "", stderr: "", error: "Failed to initialize output capture" };
  }
  try {
    await tf.loadPackagesFromImports(e);
  } catch {}
  try {
    tf.runPython(e);
  } catch (e) {
    r = (e.message || String(e)).replace(/^PythonError:\s*/, "").trim();
  }
  try {
    ((t = tf.runPython("_hyp_out.getvalue()")), (n = tf.runPython("_hyp_err.getvalue()")));
  } catch {}
  try {
    tf.runPython(`_sys.stdout = _hyp_orig_out
_sys.stderr = _hyp_orig_err`);
  } catch {}
  return { stdout: t, stderr: n, error: r };
}
async function tm(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = !1;
        for (let e of t) {
          let t = /^(import |from )/.test(e),
            i = /^(def |class |@)/.test(e),
            s = /^[A-Z_][A-Z_0-9]*\s*=(.*)/.exec(e),
            a = null !== s && !RegExp("(?<!\\w\\.)(?!math\\.)\\b[a-z_]\\w*\\s*\\(").test(s[1]),
            o = "" === e.trim(),
            l = e.startsWith(" ") || e.startsWith("	");
          t || a ? (n.push(e), (r = !1)) : i ? ((r = !0), n.push(e)) : r && (o || l) ? n.push(e) : (r = !1);
        }
        for (; n.length > 0 && "" === n[n.length - 1].trim();) n.pop();
        return n.join("\n");
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await tp(t),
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
let tg = !1;
async function tb() {
  tg = !0;
}
let ty = `
const __output = [];
function putStrLn(s) { __output.push(String(s === undefined ? "" : s) + "\\n"); }
function putStr(s) { __output.push(String(s === undefined ? "" : s)); }
function print(v) { __output.push(__show(v) + "\\n"); }
function __show(v) {
  if (v === null || v === undefined) return "Nothing";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "number") {
    if (Number.isInteger(v)) return String(v);
    // show floats with decimal point like Haskell
    let s = String(v);
    if (!s.includes(".") && !s.includes("e")) s += ".0";
    return s;
  }
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) {
    // check if it's a string (char array) - we represent strings as JS strings
    return "[" + v.map(__show).join(",") + "]";
  }
  if (v && v.__type === "Just") return "Just " + __show(v.value);
  if (v && v.__type === "Nothing") return "Nothing";
  if (v && v.__type === "Tuple") return "(" + v.values.map(__show).join(",") + ")";
  return String(v);
}
function show(v) { return __show(v); }
function __range(a, b, step) {
  step = step || 1;
  const arr = [];
  if (step > 0) { for (let i = a; i <= b; i += step) arr.push(i); }
  else { for (let i = a; i >= b; i += step) arr.push(i); }
  return arr;
}
function __rangeFrom(a) {
  // infinite list — we cap at 1000 for safety
  const arr = [];
  for (let i = a; i < a + 1000; i++) arr.push(i);
  return arr;
}
function head(xs) { if (!xs.length) throw new Error("Prelude.head: empty list"); return xs[0]; }
function tail(xs) { if (!xs.length) throw new Error("Prelude.tail: empty list"); return xs.slice(1); }
function last(xs) { return xs[xs.length - 1]; }
function init(xs) { return xs.slice(0, -1); }
function length(xs) { return xs.length; }
function null_(xs) { return xs.length === 0; }
function reverse(xs) { return xs.slice().reverse(); }
function map(f, xs) { return xs.map(f); }
function filter(f, xs) { return xs.filter(f); }
function foldl(f, z, xs) { return xs.reduce((acc, x) => f(acc, x), z); }
function foldl1(f, xs) { return xs.reduce((acc, x) => f(acc, x)); }
function foldr(f, z, xs) { return xs.reduceRight((acc, x) => f(x, acc), z); }
function foldr1(f, xs) { return xs.reduceRight((acc, x) => f(x, acc)); }
function sum(xs) { return xs.reduce((a, b) => a + b, 0); }
function product(xs) { return xs.reduce((a, b) => a * b, 1); }
function take(n, xs) { return xs.slice(0, n); }
function drop(n, xs) { return xs.slice(n); }
function takeWhile(f, xs) { const i = xs.findIndex(x => !f(x)); return i === -1 ? xs : xs.slice(0, i); }
function dropWhile(f, xs) { const i = xs.findIndex(x => !f(x)); return i === -1 ? [] : xs.slice(i); }
function zip(xs, ys) { const n = Math.min(xs.length, ys.length); return Array.from({length: n}, (_, i) => ({__type:"Tuple",values:[xs[i],ys[i]]})); }
function zipWith(f, xs, ys) { const n = Math.min(xs.length, ys.length); return Array.from({length: n}, (_, i) => f(xs[i], ys[i])); }
function concat(xss) { return xss.reduce((a, b) => a.concat(b), []); }
function concatMap(f, xs) { return concat(xs.map(f)); }
function elem(x, xs) { return xs.includes(x); }
function notElem(x, xs) { return !xs.includes(x); }
function maximum(xs) { return Math.max(...xs); }
function minimum(xs) { return Math.min(...xs); }
function replicate(n, x) { return Array.from({length: n}, () => x); }
function splitAt(n, xs) { return {__type:"Tuple",values:[xs.slice(0,n),xs.slice(n)]}; }
function span(f, xs) { const i = xs.findIndex(x => !f(x)); const p = i === -1 ? xs : xs.slice(0, i); const q = i === -1 ? [] : xs.slice(i); return {__type:"Tuple",values:[p,q]}; }
function words(s) { return s.trim().split(/\\s+/).filter(x => x.length > 0); }
function unwords(ws) { return ws.join(" "); }
function lines(s) { return s.split("\\n"); }
function unlines(ls) { return ls.map(l => l + "\\n").join(""); }
function div(a, b) { return Math.trunc(a / b); }
function mod(a, b) { return ((a % b) + b) % b; }
function quot(a, b) { return Math.trunc(a / b); }
function rem(a, b) { return a % b; }
function abs(x) { return Math.abs(x); }
function signum(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
function negate(x) { return -x; }
function even(x) { return x % 2 === 0; }
function odd(x) { return x % 2 !== 0; }
function fromIntegral(x) { return x; }
function toInteger(x) { return Math.trunc(x); }
function floor(x) { return Math.floor(x); }
function ceiling(x) { return Math.ceil(x); }
function round(x) { return Math.round(x); }
function truncate(x) { return Math.trunc(x); }
function sqrt(x) { return Math.sqrt(x); }
function not(b) { return !b; }
function __and(a, b) { return a && b; }
function __or(a, b) { return a || b; }
function all(f, xs) { return xs.every(f); }
function any(f, xs) { return xs.some(f); }
function flip(f) { return (a, b) => f(b, a); }
function const_(a) { return (_) => a; }
function id(x) { return x; }
function __compose(f, g) { return (x) => f(g(x)); }
function Just(x) { return {__type:"Just", value:x}; }
const Nothing = {__type:"Nothing"};
function fromMaybe(def, m) { return m && m.__type === "Just" ? m.value : def; }
function isJust(m) { return m && m.__type === "Just"; }
function isNothing(m) { return !m || m.__type === "Nothing"; }
function fromJust(m) { if (!m || m.__type !== "Just") throw new Error("fromJust: Nothing"); return m.value; }
function maybe(def, f, m) { return m && m.__type === "Just" ? f(m.value) : def; }
function mapMaybe(f, xs) { return xs.map(f).filter(m => m && m.__type === "Just").map(m => m.value); }
function error(msg) { throw new Error(msg); }
function undefined_() { throw new Error("Prelude.undefined"); }
function __fst(t) { return t.values[0]; }
function __snd(t) { return t.values[1]; }
function fst(t) { return t.values[0]; }
function snd(t) { return t.values[1]; }
function curry(f) { return (a) => (b) => f({__type:"Tuple",values:[a,b]}); }
function uncurry(f) { return (t) => f(t.values[0])(t.values[1]); }
function __numToStr(n) { return String(n); }
function __strToNum(s) { return Number(s); }
function __chr(n) { return String.fromCharCode(n); }
function __ord(c) { return c.charCodeAt(0); }
function intersperse(sep, xs) {
  if (xs.length === 0) return [];
  const res = [xs[0]];
  for (let i = 1; i < xs.length; i++) { res.push(sep); res.push(xs[i]); }
  return res;
}
function intercalate(sep, xss) { return concat(intersperse(sep, xss)); }
function nub(xs) { return [...new Set(xs)]; }
function sort(xs) { return xs.slice().sort((a,b) => a < b ? -1 : a > b ? 1 : 0); }
function sortBy(f, xs) { return xs.slice().sort(f); }
function groupBy(f, xs) {
  if (!xs.length) return [];
  const res = [[xs[0]]];
  for (let i = 1; i < xs.length; i++) {
    if (f(res[res.length-1][0], xs[i])) res[res.length-1].push(xs[i]);
    else res.push([xs[i]]);
  }
  return res;
}
function transpose(xss) {
  if (!xss.length) return [];
  const len = Math.max(...xss.map(xs => xs.length));
  return Array.from({length: len}, (_, i) => xss.map(xs => xs[i]).filter(x => x !== undefined));
}
function lookup(k, pairs) {
  for (const p of pairs) {
    if (p.values[0] === k) return {__type:"Just", value:p.values[1]};
  }
  return Nothing;
}
function iterate(f, x) { const arr = [x]; for(let i=0;i<999;i++) arr.push(f(arr[arr.length-1])); return arr; }
function cycle(xs) { const arr=[]; for(let i=0;i<1000;i++) arr.push(xs[i%xs.length]); return arr; }
function and(xs) { return xs.every(Boolean); }
function or(xs) { return xs.some(Boolean); }
function succ(x) { return x + 1; }
function pred(x) { return x - 1; }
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
    if (m === "%s") return String(v);
    if (m.includes("f")) {
      const places = parseInt((m.match(/\\.([0-9]+)f/) || [0,6])[1]);
      return v.toFixed(places);
    }
    return String(v);
  });
}
`;
function tw(e) {
  let t = e.split("\n"),
    n = [],
    r = "",
    i = t.find((e) => e.trim())?.match(/^(\s*)/)?.[1].length ?? 0;
  for (let e of t)
    e.trim() &&
      ((e.match(/^(\s*)/)?.[1].length ?? 0) <= i && r ? (n.push(r), (r = e)) : r ? (r += "\n" + e) : (r = e));
  return (
    r.trim() && n.push(r),
    n
      .map((e) =>
        (function (e) {
          if (/^let\s+/.test(e))
            return e
              .replace(/^let\s+/, "")
              .trim()
              .split("\n")
              .map((e) => {
                let t = e.trim().match(/^([a-zA-Z_][a-zA-Z0-9_']*)\s*=\s*(.+)$/);
                return t ? `  let ${t[1]} = ${t$(t[2])};` : `  // ${e}`;
              })
              .join("\n");
          if (/^[a-zA-Z_][a-zA-Z0-9_']*\s*<-/.test(e)) {
            let [t, ...n] = e.split("<-");
            return `  let ${t.trim()} = ${t$(n.join("<-").trim())};`;
          }
          if (/^return\s+/.test(e)) {
            let t = e.replace(/^return\s+/, "").trim();
            return `  ${t$(t)};`;
          }
          return `  ${t$(e)};`;
        })(e.trim()),
      )
      .join("\n")
  );
}
function tv(e) {
  if (!e.trim()) return [];
  let t = [],
    n = 0,
    r = "";
  for (let i of e)
    "(" === i || "[" === i
      ? (n++, (r += i))
      : ")" === i || "]" === i
        ? (n--, (r += i))
        : " " === i && 0 === n
          ? r && (t.push(r), (r = ""))
          : (r += i);
  return (r && t.push(r), t);
}
function tx(e, t, n) {
  let r = e.split("\n"),
    i = r.findIndex((e) => /^\s*where\b/.test(e)),
    s = e,
    a = "";
  -1 !== i &&
    ((s = r.slice(0, i).join("\n").trim()),
    (a = r
      .slice(i + 1)
      .join("\n")
      .split("\n")
      .map((e) => e.trim())
      .filter(Boolean)
      .map((e) => {
        let t = e.match(/^([a-zA-Z_][a-zA-Z0-9_']*)\s*=\s*(.+)$/);
        return t ? `  let ${t[1]} = ${t$(t[2])};` : `  // ${e}`;
      })
      .join("\n")));
  let o = [];
  if (n)
    for (let e = 0; e < t.length; e++) {
      let r = t[e];
      if ("_" !== r && "[]" !== r) {
        if (/^[a-z_][a-zA-Z0-9_']*$/.test(r)) o.push(`  let ${r} = ${n[e]};`);
        else if (r.includes(":")) {
          let t = r.split(":").map((e) => e.trim());
          (o.push(`  let ${t[0]} = ${n[e]}[0];`), o.push(`  let ${t[1]} = ${n[e]}.slice(1);`));
        }
      }
    }
  let l = t$(s.trim());
  return `${o.join("\n")}${a}
  return ${l};`;
}
function t$(e) {
  if (!(e = e.trim())) return "undefined";
  if (e.startsWith("do\n") || "do" === e) {
    let t = e.replace(/^do[ \t]*\n?/, "") /* FIX(haskell): keep the first statement's indentation */;
    return `(() => { ${tw(t)} })()`;
  }
  let t = e.match(/^let\s+([\s\S]+?)\s+in\s+([\s\S]+)$/);
  if (t) {
    let e = t[1],
      n = t[2],
      r = e
        .split(";")
        .map((e) => e.trim())
        .map((e) => {
          let t = e.match(/^([a-zA-Z_][a-zA-Z0-9_']*)\s*=\s*(.+)$/);
          return t ? `let ${t[1]} = ${t$(t[2])};` : `// ${e}`;
        })
        .join(" ");
    return `(() => { ${r} return ${t$(n)}; })()`;
  }
  let n = (function (e) {
    if (!/^if\s/.test(e)) return null;
    let t = 0,
      n = -1,
      r = e.match(/\S+/g) ?? [],
      i = 0;
    for (let e = 0; e < r.length; e++) {
      let s = r[e];
      if ("(" === s || "[" === s) t++;
      else if (")" === s || "]" === s) t--;
      else if ("then" === s && 0 === t && -1 === n) n = i;
      else if ("else" === s && 0 === t && -1 !== n) break;
      i += s.length + (r.length, 0);
    }
    let s = t_(e, "then"),
      a = t_(e, "else");
    if (-1 === s || -1 === a) return null;
    let o = e.slice(3, s).trim();
    return { cond: o, then_: e.slice(s + 4, a).trim(), else_: e.slice(a + 4).trim() };
  })(e);
  if (n) {
    let { cond: e, then_: t, else_: r } = n;
    return `(${t$(e)} ? ${t$(t)} : ${t$(r)})`;
  }
  if (/^case\s+/.test(e))
    return (function (e) {
      let t = e.match(/^case\s+([\s\S]+?)\s+of\s*([\s\S]*)$/);
      if (!t) return "undefined";
      let n = t$(t[1]),
        r = t[2]
          .split("\n")
          .map((e) => e.trim())
          .filter(Boolean),
        i = [];
      for (let e of r) {
        let t = e.indexOf("->");
        if (-1 === t) continue;
        let n = e.slice(0, t).trim(),
          r = e.slice(t + 2).trim();
        if ("_" === n) i.push(`else { return ${t$(r)}; }`);
        else if ("Nothing" === n) i.push(`if (__s.__type === "Nothing") { return ${t$(r)}; }`);
        else if (n.startsWith("Just ")) {
          let e = n.slice(5).trim();
          i.push(`if (__s.__type === "Just") { let ${e} = __s.value; return ${t$(r)}; }`);
        } else
          "True" === n
            ? i.push(`if (__s === true) { return ${t$(r)}; }`)
            : "False" === n
              ? i.push(`if (__s === false) { return ${t$(r)}; }`)
              : /^[a-z_]/.test(n)
                ? i.push(`else { let ${n} = __s; return ${t$(r)}; }`)
                : i.push(`if (__s === ${t$(n)}) { return ${t$(r)}; }`);
      }
      return `((__s) => { ${i.join(" ")} })(${n})`;
    })(e);
  let r = e.match(/^\\([\w\s']+)\s*->\s*([\s\S]+)$/);
  if (r) {
    let e = r[1].trim().split(/\s+/).join(", ");
    return `((${e}) => ${t$(r[2])})`;
  }
  let i = e.match(/^\[(-?[\w.]+)\s*,\s*(-?[\w.]+)\s*\.\.\s*(-?[\w.]+)?\]$/);
  if (i) {
    let e = t$(i[1]),
      t = t$(i[2]),
      n = `(${t}) - (${e})`;
    return i[3] ? `__range(${e}, ${t$(i[3])}, ${n})` : `__rangeFrom(${e})`;
  }
  let s = e.match(/^\[(-?[\w.]+)\s*\.\.\s*(-?[\w.]+)\]$/);
  if (s) return `__range(${t$(s[1])}, ${t$(s[2])})`;
  let a = e.match(/^\[(-?[\w.]+)\s*\.\.\]$/);
  if (a) return `__rangeFrom(${t$(a[1])})`;
  let o = (function (e) {
    if (!e.startsWith("[") || !e.endsWith("]")) return null;
    let t = e.slice(1, -1),
      n = (function (e) {
        let t = 0,
          n = !1;
        for (let r = 0; r < e.length; r++) {
          let i = e[r];
          if ('"' === i) {
            n = !n;
            continue;
          }
          if (!n) {
            if ("(" === i || "[" === i) t++;
            else if (")" === i || "]" === i) t--;
            else if ("|" === i && 0 === t) return r;
          }
        }
        return -1;
      })(t);
    if (-1 === n) return null;
    let r = t.slice(0, n).trim(),
      i = tS(t.slice(n + 1).trim()),
      s = [],
      a = [];
    for (let e of i) {
      let t = e.match(/^([a-zA-Z_][a-zA-Z0-9_']*)\s*<-\s*(.+)$/);
      t ? s.push({ var_: t[1], list: t[2].trim() }) : a.push(e.trim());
    }
    return { expr: r, generators: s, guards: a };
  })(e);
  if (o) {
    var l = o;
    let e = "((() => { const __result = []; ";
    for (let t of l.generators) e += `for (const ${t.var_} of ${t$(t.list)}) { `;
    for (let t of (l.guards.length > 0 && (e += `if (${l.guards.map(t$).join(" && ")}) { `),
    (e += `__result.push(${t$(l.expr)}); `),
    l.guards.length > 0 && (e += "} "),
    l.generators))
      e += "} ";
    return e + "return __result; })())";
  }
  if (e.startsWith("[") && e.endsWith("]")) {
    let t = e.slice(1, -1).trim();
    if (!t) return "[]";
    let n = tS(t);
    return `[${n.map(t$).join(", ")}]`;
  }
  if (e.startsWith("(") && e.endsWith(")")) {
    let t = e.slice(1, -1).trim(),
      n = tS(t);
    return n.length >= 2 ? `{__type:"Tuple",values:[${n.map(t$).join(", ")}]}` : `(${t$(t)})`;
  }
  if (e.startsWith('"') || e.startsWith("'") || /^-?\d+(\.\d+)?$/.test(e)) return e;
  if ("True" === e) return "true";
  if ("False" === e) return "false";
  if ("Nothing" === e) return "Nothing";
  if (/`[a-z][a-zA-Z0-9_']*`/.test(e))
    return e.replace(/(.+?)\s+`([a-z][a-zA-Z0-9_']*)`\s+(.+)/, (e, t, n, r) => `${n}(${t$(t)}, ${t$(r)})`);
  let u = (function (e) {
    for (let [t, n] of tE) {
      let r = (function (e, t) {
        let n = 0,
          r = !1;
        for (let i = e.length - t.length; i >= 0; i--) {
          let s = e[i];
          if ('"' === s && !r) {
            r = !0;
            continue;
          }
          if ('"' === s && r) {
            r = !1;
            continue;
          }
          if (!r) {
            if (")" === s || "]" === s) {
              n++;
              continue;
            }
            if ("(" === s || "[" === s) {
              n--;
              continue;
            }
            if (0 === n && e.slice(i, i + t.length) === t) {
              let n = i > 0 ? e[i - 1] : " ",
                r = i + t.length < e.length ? e[i + t.length] : " ";
              if (
                (">" === t && ("=" === n || "=" === r)) ||
                ("<" === t && ("=" === n || "=" === r)) ||
                ("+" === t && "+" === n) ||
                ("-" === t && "-" === n) ||
                ("/" === t && "=" === r) ||
                ("." === t && ("." === r || "." === n)) ||
                ("*" === t && "*" === n)
              )
                continue;
              return i;
            }
          }
        }
        return -1;
      })(e, t);
      if (-1 !== r) {
        let i = e.slice(0, r).trim(),
          s = e.slice(r + t.length).trim();
        if (!i || !s) continue;
        if ("__cons" === n) return `[${t$(i)}, ...${t$(s)}]`;
        if ("__apply" === n) return `${t$(i)}(${t$(s)})`;
        if ("__compose" === n) return `__compose(${t$(i)}, ${t$(s)})`;
        return `(${t$(i)} ${n} ${t$(s)})`;
      }
    }
    return null;
  })(e);
  if (u) return u;
  let c = (function (e) {
    let t = e.match(/^([a-zA-Z_][a-zA-Z0-9_']*)(\s+[\s\S]+)$/);
    if (!t) return null;
    let n = t[1],
      r = (function (e) {
        let t = [],
          n = 0,
          r = "",
          i = !1,
          s = 0;
        for (; s < e.length;) {
          let a = e[s];
          ('"' !== a || i
            ? '"' === a && i
              ? ((i = !1), (r += a))
              : i
                ? "\\" === a
                  ? (r += a + e[++s])
                  : (r += a)
                : "(" === a || "[" === a
                  ? (n++, (r += a))
                  : ")" === a || "]" === a
                    ? (n--, (r += a))
                    : " " === a && 0 === n
                      ? r.trim() && (t.push(r.trim()), (r = ""))
                      : (r += a)
            : ((i = !0), (r += a)),
            s++);
        }
        return (r.trim() && t.push(r.trim()), t);
      })(t[2].trim());
    return 0 === r.length ? n : `${n}(${r.map(t$).join(", ")})`;
  })(e);
  return c || e;
}
function t_(e, t) {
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
let tE = [
  ["++", "+"],
  ["&&", "&&"],
  ["||", "||"],
  ["==", "==="],
  ["/=", "!=="],
  [">=", ">="],
  ["<=", "<="],
  [">", ">"],
  ["<", "<"],
  ["^", "**"],
  ["+", "+"],
  ["-", "-"],
  ["*", "*"],
  ["/", "/"],
  [":", "__cons"],
  ["$", "__apply"],
  [".", "__compose"],
];
function tS(e) {
  let t = [],
    n = 0,
    r = "",
    i = !1;
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    '"' !== a || i
      ? '"' === a && i
        ? ((i = !1), (r += a))
        : i
          ? (r += a)
          : "(" === a || "[" === a
            ? (n++, (r += a))
            : ")" === a || "]" === a
              ? (n--, (r += a))
              : "," === a && 0 === n
                ? (t.push(r.trim()), (r = ""))
                : (r += a)
      : ((i = !0), (r += a));
  }
  return (r.trim() && t.push(r.trim()), t);
}
async function tk(e) {
  try {
    let t = (function (e) {
      let t = e.split("\n"),
        n = [ty],
        r = t.filter((e) => {
          let t = e.trim();
          return !(
            t.startsWith("{-#") ||
            t.startsWith("module ") ||
            t.startsWith("import ") ||
            /^\w[\w']*\s*::/.test(t)
          );
        }),
        i = [];
      for (let e of r)
        ("" === e || /^\s+/.test(e) || e.startsWith("  ") || e.startsWith("	")) && i.length > 0
          ? (i[i.length - 1] += "\n" + e)
          : i.push(e);
      let s = [];
      for (let e of i) {
        let t = e.trim();
        if (!t) continue;
        let n = t.match(/^([a-z_][a-zA-Z0-9_']*)\s*/);
        n && s.push({ name: n[1], raw: e });
      }
      let a = new Map(),
        o = [];
      for (let e of s) (a.has(e.name) || (a.set(e.name, []), o.push(e.name)), a.get(e.name).push(e.raw));
      for (let e of o) {
        let t = a.get(e);
        "main" === e
          ? n.push(
              (function (e) {
                let t = e.replace(/^main\s*=\s*/, "").trim();
                if (t.startsWith("do\n") || "do" === t || t.startsWith("do ")) {
                  let e = t.replace(/^do[ \t]*\n?/, "") /* FIX(haskell): keep the first statement's indentation */;
                  return `function main() {
${tw(e)}
}`;
                }
                return `function main() {
  ${t$(t)};
}`;
              })(t[0]),
            )
          : n.push(
              (function (e, t) {
                let n,
                  r = t.map((t) =>
                    (function (e, t) {
                      let n = t.split("\n"),
                        r = n[0]
                          .trim()
                          .replace(RegExp(`^${e}\\s*`), "")
                          .trim();
                      if (n.slice(1).some((e) => /^\s*\|/.test(e)) || /^\s*\|/.test(r))
                        return {
                          params: tv(r.split("|")[0].trim()),
                          guards: n
                            .filter((e) => /^\s*\|/.test(e))
                            .map((e) => {
                              let t = e.trim().match(/^\|\s*(.+?)\s*=\s*(.+)$/);
                              return t
                                ? { cond: t[1], expr: t[2] }
                                : { cond: "otherwise", expr: "undefined" };
                            }),
                        };
                      let i = r.indexOf("=");
                      if (-1 === i) return { params: [], body: "undefined" };
                      let s = r.slice(0, i).trim(),
                        a = r.slice(i + 1).trim(),
                        o = n.slice(1).filter((e) => !/^\s*where\s/.test(e));
                      n.slice(1).filter((e) => /^\s*where\b/.test(e) || !1);
                      let l = a;
                      return (o.length > 0 && (l += "\n" + o.join("\n")), { params: tv(s), body: l });
                    })(e, t),
                  );
                if (1 === r.length && !r[0].guards) {
                  let { params: t, body: n } = r[0],
                    i = t.join(", ");
                  return `function ${e}(${i}) {
${tx(n ?? "", t)}
}`;
                }
                let i = Array.from(
                    { length: Math.max(...r.map((e) => e.params.length)) },
                    (e, t) => `__p${t}`,
                  ),
                  s = i.join(", "),
                  a = [];
                for (let e of r) {
                  let { params: t, body: n, guards: r } = e,
                    s = [];
                  for (let e = 0; e < t.length; e++) {
                    let n = t[e];
                    "_" !== n &&
                      (/^[A-Z]/.test(n)
                        ? "True" === n
                          ? s.push(`${i[e]} === true`)
                          : "False" === n
                            ? s.push(`${i[e]} === false`)
                            : "Nothing" === n
                              ? s.push(`${i[e]}.__type === "Nothing"`)
                              : /^\d+/.test(n)
                                ? s.push(`${i[e]} === ${n}`)
                                : s.push(`${i[e]}.__type === "${n}"`)
                        : /^-?\d+$/.test(n) || n.startsWith('"') || n.startsWith("'")
                          ? s.push(`${i[e]} === ${n}`)
                          : "[]" === n
                            ? s.push(`${i[e]}.length === 0`)
                            : n.includes(":") && s.push(`${i[e]}.length > 0`));
                  }
                  let o = [];
                  for (let e = 0; e < t.length; e++) {
                    let n = t[e];
                    if ("_" !== n && "[]" !== n) {
                      if (/^[a-z_][a-zA-Z0-9_']*$/.test(n) && !/^(true|false)$/.test(n))
                        o.push(`  let ${n} = ${i[e]};`);
                      else if (n.includes(":")) {
                        let t = n.split(":").map((e) => e.trim());
                        2 === t.length &&
                          (o.push(`  let ${t[0]} = ${i[e]}[0];`),
                          o.push(`  let ${t[1]} = ${i[e]}.slice(1);`));
                      } else if (n.startsWith("(Just ")) {
                        let t = n
                          .replace(/^\(Just\s+/, "")
                          .replace(/\)$/, "")
                          .trim();
                        o.push(`  let ${t} = ${i[e]}.value;`);
                      }
                    }
                  }
                  let l = s.length > 0 ? s.join(" && ") : "";
                  if (r && r.length > 0) {
                    let e = r
                      .map(({ cond: e, expr: t }, n) => {
                        let r = "otherwise" === e.trim() ? "true" : t$(e),
                          i = 0 === n ? "if" : "else if";
                        return `  ${i} (${r}) { return ${t$(t)}; }`;
                      })
                      .join("\n");
                    l
                      ? a.push(`if (${l}) {
${o.join("\n")}
${e}
}`)
                      : a.push(`{
${o.join("\n")}
${e}
  return undefined;
}`);
                  } else {
                    let e = tx(n, t, i);
                    l
                      ? a.push(`if (${l}) {
${o.join("\n")}
${e}
}`)
                      : a.push(`{
${o.join("\n")}
${e}
}`);
                  }
                }
                return (
                  (n =
                    1 !== a.length || a[0].startsWith("if")
                      ? a.join(" else ")
                      : a[0].replace(/^\{|\}$/g, "").trim()),
                  `function ${e}(${s}) {
${n}
}`
                );
              })(e, t),
            );
      }
      return (n.push("main();"), n.join("\n"));
    })(e);
    return { stdout: Function(t + "\nreturn __output.join('');")(), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function tL(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = !1;
        for (let e of t) {
          let t = e.trim();
          if (/^main\s*=/.test(t) || /^main\s*$/.test(t)) {
            r = !0;
            continue;
          }
          (r && e.startsWith(" ")) || ((r = !1), t && !/^\w[\w']*\s*::/.test(t) && n.push(e));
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
let tC = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER REFERENCES customers(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total REAL NOT NULL
);
`;
let tN = `
INSERT INTO products (name, price, category) VALUES
  ('Laptop', 999.99, 'Electronics'),
  ('Headphones', 79.99, 'Electronics'),
  ('Coffee Maker', 49.99, 'Kitchen'),
  ('Notebook', 4.99, 'Office'),
  ('Pen Set', 12.99, 'Office'),
  ('Desk Lamp', 34.99, 'Office'),
  ('Water Bottle', 19.99, 'Kitchen'),
  ('Backpack', 59.99, 'Accessories');

INSERT INTO users (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO customers (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO orders (customer_id, product_id, quantity, total) VALUES
  (1, 1, 1, 999.99),
  (1, 2, 2, 159.98),
  (2, 3, 1, 49.99);
`;
function tR(e, t, n) {
  switch (e.type) {
    case "rowCount": {
      let t = Number(e.value);
      return { passed: n.length === t, actual: `${n.length} rows`, expected: `${t} rows` };
    }
    case "contains": {
      if (e.columns) {
        let n = t.map((e) => e.toLowerCase());
        return {
          passed: 0 === e.columns.filter((e) => !n.includes(e.toLowerCase())).length,
          actual: `columns: [${t.join(", ")}]`,
          expected: `columns include: [${e.columns.join(", ")}]`,
        };
      }
      let r = String(e.value ?? ""),
        i = n.some((e) => Object.values(e).some((e) => String(e).toLowerCase().includes(r.toLowerCase())));
      return { passed: i, actual: i ? `found "${r}"` : `"${r}" not found`, expected: `contains "${r}"` };
    }
    case "exact": {
      let t = String(e.value ?? ""),
        r = n.length > 0 ? String(Object.values(n[0])[0] ?? "") : "";
      return { passed: r === t, actual: r, expected: t };
    }
    default:
      return {
        passed: n.length > 0,
        actual: n.length > 0 ? `${n.length} rows returned` : "0 rows",
        expected: "at least 1 row",
      };
  }
}
let tI = !1;
let tM = null;
let tA = null;
function tT(e, t) {
  let n = e.exec(t);
  if (!n || 0 === n.length) return { columns: [], rows: [] };
  let { columns: r, values: i } = n[n.length - 1],
    s = i.map((e) => {
      let t = {};
      return (
        r.forEach((n, r) => {
          t[n] = e[r];
        }),
        t
      );
    });
  return { columns: r, rows: s };
}
async function tD(e) {
  if (!tI || !tA) return { stdout: "", stderr: "", error: "SQLite runtime is not loaded." };
  try {
    let t = new tA.Database();
    try {
      (t.run(tC), t.run(tN));
      let { columns: n, rows: r } = tT(t, e.trim());
      return {
        stdout: (function (e, t) {
          if (0 === e.length || 0 === t.length)
            return 0 === e.length
              ? "(0 rows)\n"
              : e.join(" | ") + "\n" + e.map(() => "---").join("-|-") + "\n(0 rows)\n";
          let n = e.map((e) => {
              let n = t.map((t) => String(t[e] ?? "NULL"));
              return Math.max(e.length, ...n.map((e) => e.length));
            }),
            r = e.map((e, t) => e.padEnd(n[t])).join(" | "),
            i = n.map((e) => "-".repeat(e)).join("-+-"),
            s = t.map((t) => e.map((e, r) => String(t[e] ?? "NULL").padEnd(n[r])).join(" | ")).join("\n");
          return `${r}
${i}
${s}
(${t.length} ${1 === t.length ? "row" : "rows"})
`;
        })(n, r),
        stderr: "",
        error: "",
      };
    } finally {
      t.close();
    }
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function tX(e, t) {
  let n = [];
  for (let r of t)
    try {
      let t = new tA.Database();
      try {
        (t.run(tC), t.run(tN));
        let i = (function (e) {
          try {
            return JSON.parse(e);
          } catch {
            return { type: "custom" };
          }
        })(r.expected);
        if (r.code) {
          let s = r.code.split("---VALIDATE---"),
            a = s[0].replace("{{USER_SQL}}", e.trim()),
            o = s[1]?.trim() ?? "";
          if ((t.run(a), o)) {
            let { columns: e, rows: s } = tT(t, o),
              a = tR(i, e, s);
            n.push({ name: r.name, ...a });
          } else
            n.push({
              name: r.name,
              passed: !0,
              actual: "executed successfully",
              expected: "executed successfully",
            });
        } else {
          let { columns: s, rows: a } = tT(t, e.trim()),
            o = tR(i, s, a);
          n.push({ name: r.name, ...o });
        }
      } finally {
        t.close();
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      n.push({ name: r.name, passed: !1, actual: e, expected: r.expected });
    }
  return n;
}
function tj(e) {
  return null === e ? "(nil)" : `"${e}"`;
}
function tO(e) {
  return `(integer) ${e}`;
}
function tB(e) {
  return 0 === e.length
    ? "(empty array)"
    : e.map((e, t) => `${t + 1}) ${null === e ? "(nil)" : `"${e}"`}`).join("\n");
}
function tP(e) {
  return `(error) ${e}`;
}
class tz {
  store = new Map();
  inMulti = !1;
  txQueue = [];
  reset() {
    (this.store.clear(), (this.inMulti = !1), (this.txQueue = []));
  }
  now() {
    return Date.now();
  }
  isExpired(e) {
    let t = this.store.get(e);
    return !!t && void 0 !== t.expireAt && this.now() > t.expireAt;
  }
  getEntry(e) {
    let t = this.store.get(e);
    if (t) return void 0 !== t.expireAt && this.now() > t.expireAt ? void this.store.delete(e) : t;
  }
  getString(e) {
    let t = this.getEntry(e);
    if (!t) return null;
    if ("string" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getList(e) {
    let t = this.getEntry(e);
    if (!t) return [];
    if ("list" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateList(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = [];
      return (this.store.set(e, { type: "list", value: t }), t);
    }
    if ("list" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getSet(e) {
    let t = this.getEntry(e);
    if (!t) return new Set();
    if ("set" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateSet(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Set();
      return (this.store.set(e, { type: "set", value: t }), t);
    }
    if ("set" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getHash(e) {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("hash" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateHash(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (this.store.set(e, { type: "hash", value: t }), t);
    }
    if ("hash" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getZSet(e) {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("zset" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateZSet(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (this.store.set(e, { type: "zset", value: t }), t);
    }
    if ("zset" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  zsetSorted(e) {
    return Array.from(this.getZSet(e).entries())
      .map(([e, t]) => ({ member: e, score: t }))
      .sort((e, t) => e.score - t.score || e.member.localeCompare(t.member));
  }
  executeCommand(e) {
    if (0 === e.length) return "";
    let t = e[0].toUpperCase(),
      n = e.slice(1);
    if ("MULTI" === t)
      return this.inMulti
        ? tP("ERR MULTI calls can not be nested")
        : ((this.inMulti = !0), (this.txQueue = []), "OK");
    if ("DISCARD" === t)
      return this.inMulti
        ? ((this.inMulti = !1), (this.txQueue = []), "OK")
        : tP("ERR DISCARD without MULTI");
    if ("EXEC" === t) {
      if (!this.inMulti) return tP("ERR EXEC without MULTI");
      this.inMulti = !1;
      let e = this.txQueue.map((e) => this.executeCommand(e));
      return ((this.txQueue = []), 0 === e.length)
        ? "(empty array)"
        : e.map((e, t) => `${t + 1}) ${e}`).join("\n");
    }
    if (this.inMulti) return (this.txQueue.push(e), "QUEUED");
    try {
      return this.dispatch(t, n);
    } catch (e) {
      return tP(e instanceof Error ? e.message : String(e));
    }
  }
  dispatch(e, t) {
    switch (e) {
      case "SET":
        return this.SET(t);
      case "GET":
        return this.GET(t);
      case "DEL":
        return this.DEL(t);
      case "EXISTS":
        return this.EXISTS(t);
      case "MSET":
        return this.MSET(t);
      case "MGET":
        return this.MGET(t);
      case "APPEND":
        return this.APPEND(t);
      case "STRLEN":
        return this.STRLEN(t);
      case "GETSET":
        return this.GETSET(t);
      case "SETNX":
        return this.SETNX(t);
      case "SETEX":
        return this.SETEX(t);
      case "GETDEL":
        return this.GETDEL(t);
      case "EXPIRE":
        return this.EXPIRE(t);
      case "EXPIREAT":
        return this.EXPIREAT(t);
      case "TTL":
        return this.TTL(t);
      case "PTTL":
        return this.PTTL(t);
      case "PERSIST":
        return this.PERSIST(t);
      case "PEXPIRE":
        return this.PEXPIRE(t);
      case "INCR":
        return this.INCR(t);
      case "INCRBY":
        return this.INCRBY(t);
      case "DECR":
        return this.DECR(t);
      case "DECRBY":
        return this.DECRBY(t);
      case "INCRBYFLOAT":
        return this.INCRBYFLOAT(t);
      case "LPUSH":
        return this.LPUSH(t);
      case "RPUSH":
        return this.RPUSH(t);
      case "LRANGE":
        return this.LRANGE(t);
      case "LPOP":
        return this.LPOP(t);
      case "RPOP":
        return this.RPOP(t);
      case "LLEN":
        return this.LLEN(t);
      case "LINDEX":
        return this.LINDEX(t);
      case "LSET":
        return this.LSET(t);
      case "SADD":
        return this.SADD(t);
      case "SMEMBERS":
        return this.SMEMBERS(t);
      case "SISMEMBER":
        return this.SISMEMBER(t);
      case "SCARD":
        return this.SCARD(t);
      case "SUNION":
        return this.SUNION(t);
      case "SINTER":
        return this.SINTER(t);
      case "SDIFF":
        return this.SDIFF(t);
      case "SREM":
        return this.SREM(t);
      case "HSET":
        return this.HSET(t);
      case "HGET":
        return this.HGET(t);
      case "HGETALL":
        return this.HGETALL(t);
      case "HDEL":
        return this.HDEL(t);
      case "HKEYS":
        return this.HKEYS(t);
      case "HVALS":
        return this.HVALS(t);
      case "HEXISTS":
        return this.HEXISTS(t);
      case "HLEN":
        return this.HLEN(t);
      case "HMGET":
        return this.HMGET(t);
      case "HINCRBY":
        return this.HINCRBY(t);
      case "ZADD":
        return this.ZADD(t);
      case "ZRANGE":
        return this.ZRANGE(t);
      case "ZRANK":
        return this.ZRANK(t);
      case "ZSCORE":
        return this.ZSCORE(t);
      case "ZCARD":
        return this.ZCARD(t);
      case "ZINCRBY":
        return this.ZINCRBY(t);
      case "ZREVRANK":
        return this.ZREVRANK(t);
      case "ZREVRANGE":
        return this.ZREVRANGE(t);
      case "ZRANGEBYSCORE":
        return this.ZRANGEBYSCORE(t);
      case "ZREM":
        return this.ZREM(t);
      case "XADD":
        return this.XADD(t);
      case "XLEN":
        return this.XLEN(t);
      case "XRANGE":
        return this.XRANGE(t);
      case "XREVRANGE":
        return this.XREVRANGE(t);
      case "XREAD":
        return this.XREAD(t);
      case "XTRIM":
        return this.XTRIM(t);
      case "GEOADD":
        return this.GEOADD(t);
      case "GEODIST":
        return this.GEODIST(t);
      case "GEOPOS":
        return this.GEOPOS(t);
      case "GEOMEMBERS":
        return this.GEOMEMBERS(t);
      case "GEOSEARCH":
        return this.GEOSEARCH(t);
      case "KEYS":
        return this.KEYS(t);
      case "TYPE":
        return this.TYPE(t);
      case "RENAME":
        return this.RENAME(t);
      case "COPY":
        return this.COPY(t);
      case "SCAN":
        return this.SCAN(t);
      case "PFADD":
        return this.PFADD(t);
      case "PFCOUNT":
        return this.PFCOUNT(t);
      case "PFMERGE":
        return this.PFMERGE(t);
      case "DBSIZE":
        return tO(this.store.size);
      case "FLUSHDB":
        return (this.store.clear(), "OK");
      case "PING":
        return t.length > 0 ? tj(t[0]) : "PONG";
      case "SELECT":
        return "OK";
      case "OBJECT":
        return this.OBJECT(t);
      default:
        return tP(`ERR unknown command \`${e}\``);
    }
  }
  SET(e) {
    let t, n, r;
    if (e.length < 2) return tP("ERR wrong number of arguments for 'set' command");
    let [i, s, ...a] = e,
      o = !1,
      l = !1;
    for (let e = 0; e < a.length; e++) {
      let r = a[e].toUpperCase();
      "EX" === r && a[e + 1]
        ? (t = parseInt(a[++e]))
        : "PX" === r && a[e + 1]
          ? (n = parseInt(a[++e]))
          : "NX" === r
            ? (o = !0)
            : "XX" === r && (l = !0);
    }
    let u = this.getEntry(i);
    return (o && u) || (l && !u)
      ? "(nil)"
      : (void 0 !== t ? (r = this.now() + 1e3 * t) : void 0 !== n && (r = this.now() + n),
        this.store.set(i, { type: "string", value: s, expireAt: r }),
        "OK");
  }
  GET(e) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'get' command") : tj(this.getString(e[0]));
  }
  DEL(e) {
    let t = 0;
    for (let n of e) this.getEntry(n) && (this.store.delete(n), t++);
    return tO(t);
  }
  EXISTS(e) {
    let t = 0;
    for (let n of e) this.getEntry(n) && t++;
    return tO(t);
  }
  MSET(e) {
    if (e.length < 2 || e.length % 2 != 0) return tP("ERR syntax error");
    for (let t = 0; t < e.length; t += 2) this.store.set(e[t], { type: "string", value: e[t + 1] });
    return "OK";
  }
  MGET(e) {
    return tB(e.map((e) => this.getString(e)));
  }
  APPEND(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'append' command");
    let [t, n] = e,
      r = (this.getString(t) ?? "") + n,
      i = this.store.get(t);
    return (this.store.set(t, { type: "string", value: r, expireAt: i?.expireAt }), tO(r.length));
  }
  STRLEN(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'strlen' command")
      : tO((this.getString(e[0]) ?? "").length);
  }
  GETSET(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'getset' command");
    let [t, n] = e,
      r = this.getString(t);
    return (this.store.set(t, { type: "string", value: n }), tj(r));
  }
  SETNX(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'setnx' command");
    let [t, n] = e;
    return this.getEntry(t) ? tO(0) : (this.store.set(t, { type: "string", value: n }), tO(1));
  }
  SETEX(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'setex' command");
    let [t, n, r] = e,
      i = parseInt(n);
    return isNaN(i) || i <= 0
      ? tP("ERR invalid expire time in 'setex' command")
      : (this.store.set(t, { type: "string", value: r, expireAt: this.now() + 1e3 * i }), "OK");
  }
  GETDEL(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'getdel' command");
    let t = this.getString(e[0]);
    return (null !== t && this.store.delete(e[0]), tj(t));
  }
  EXPIRE(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'expire' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = this.now() + 1e3 * parseInt(e[1])), tO(1)) : tO(0);
  }
  EXPIREAT(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'expireat' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = 1e3 * parseInt(e[1])), tO(1)) : tO(0);
  }
  TTL(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'ttl' command");
    let t = this.store.get(e[0]);
    return !t || this.isExpired(e[0])
      ? (this.store.delete(e[0]), tO(-2))
      : void 0 === t.expireAt
        ? tO(-1)
        : tO(Math.ceil((t.expireAt - this.now()) / 1e3));
  }
  PTTL(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pttl' command");
    let t = this.store.get(e[0]);
    return !t || this.isExpired(e[0])
      ? (this.store.delete(e[0]), tO(-2))
      : void 0 === t.expireAt
        ? tO(-1)
        : tO(t.expireAt - this.now());
  }
  PERSIST(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'persist' command");
    let t = this.getEntry(e[0]);
    return t && void 0 !== t.expireAt ? (delete t.expireAt, tO(1)) : tO(0);
  }
  PEXPIRE(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'pexpire' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = this.now() + parseInt(e[1])), tO(1)) : tO(0);
  }
  getInt(e) {
    let t = this.getString(e);
    if (null === t) return 0;
    let n = parseInt(t);
    if (isNaN(n)) throw Error("ERR value is not an integer or out of range");
    return n;
  }
  setInt(e, t) {
    let n = this.store.get(e);
    this.store.set(e, { type: "string", value: String(t), expireAt: n?.expireAt });
  }
  INCR(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'incr' command");
    let t = this.getInt(e[0]) + 1;
    return (this.setInt(e[0], t), tO(t));
  }
  INCRBY(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'incrby' command");
    let t = this.getInt(e[0]) + parseInt(e[1]);
    return (this.setInt(e[0], t), tO(t));
  }
  DECR(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'decr' command");
    let t = this.getInt(e[0]) - 1;
    return (this.setInt(e[0], t), tO(t));
  }
  DECRBY(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'decrby' command");
    let t = this.getInt(e[0]) - parseInt(e[1]);
    return (this.setInt(e[0], t), tO(t));
  }
  INCRBYFLOAT(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'incrbyfloat' command");
    let t = parseFloat(this.getString(e[0]) ?? "0");
    if (isNaN(t)) return tP("ERR value is not a valid float");
    let n = String(t + parseFloat(e[1])),
      r = this.store.get(e[0]);
    return (this.store.set(e[0], { type: "string", value: n, expireAt: r?.expireAt }), tj(n));
  }
  LPUSH(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'lpush' command");
    let [t, ...n] = e,
      r = this.getOrCreateList(t);
    for (let e of [...n].reverse()) r.unshift(e);
    return tO(r.length);
  }
  RPUSH(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'rpush' command");
    let [t, ...n] = e,
      r = this.getOrCreateList(t);
    return (r.push(...n), tO(r.length));
  }
  LRANGE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'lrange' command");
    let t = this.getList(e[0]),
      n = t.length,
      r = parseInt(e[1]),
      i = parseInt(e[2]);
    return (r < 0 && (r = Math.max(0, n + r)), i < 0 && (i = n + i), r > (i = Math.min(i, n - 1)))
      ? "(empty array)"
      : tB(t.slice(r, i + 1));
  }
  LPOP(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'lpop' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return "(nil)";
    if (void 0 !== e[1]) {
      let n = parseInt(e[1]),
        r = t.splice(0, n);
      return (0 === t.length && this.store.delete(e[0]), tB(r));
    }
    let n = t.shift();
    return (0 === t.length && this.store.delete(e[0]), tj(n));
  }
  RPOP(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'rpop' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return "(nil)";
    if (void 0 !== e[1]) {
      let n = parseInt(e[1]),
        r = t.splice(-n).reverse();
      return (0 === t.length && this.store.delete(e[0]), tB(r));
    }
    let n = t.pop();
    return (0 === t.length && this.store.delete(e[0]), tj(n));
  }
  LLEN(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'llen' command")
      : tO(this.getList(e[0]).length);
  }
  LINDEX(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'lindex' command");
    let t = this.getList(e[0]),
      n = parseInt(e[1]);
    return (n < 0 && (n = t.length + n), tj(n >= 0 && n < t.length ? t[n] : null));
  }
  LSET(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'lset' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return tP("ERR no such key");
    let n = parseInt(e[1]);
    return (n < 0 && (n = t.length + n), n < 0 || n >= t.length)
      ? tP("ERR index out of range")
      : ((t[n] = e[2]), "OK");
  }
  SADD(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'sadd' command");
    let [t, ...n] = e,
      r = this.getOrCreateSet(t),
      i = 0;
    for (let e of n) !r.has(e) && (r.add(e), i++);
    return tO(i);
  }
  SMEMBERS(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'smembers' command")
      : tB(Array.from(this.getSet(e[0])).sort());
  }
  SISMEMBER(e) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'sismember' command")
      : tO(+!!this.getSet(e[0]).has(e[1]));
  }
  SCARD(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'scard' command")
      : tO(this.getSet(e[0]).size);
  }
  SUNION(e) {
    let t = new Set();
    for (let n of e) for (let e of this.getSet(n)) t.add(e);
    return tB(Array.from(t).sort());
  }
  SINTER(e) {
    if (0 === e.length) return "(empty array)";
    let t = e.map((e) => this.getSet(e));
    return tB(
      Array.from(t[0])
        .filter((e) => t.slice(1).every((t) => t.has(e)))
        .sort(),
    );
  }
  SDIFF(e) {
    if (0 === e.length) return "(empty array)";
    let t = new Set(this.getSet(e[0]));
    for (let n of e.slice(1)) for (let e of this.getSet(n)) t.delete(e);
    return tB(Array.from(t).sort());
  }
  SREM(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'srem' command");
    let [t, ...n] = e,
      r = this.getSet(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return (0 === r.size && this.store.delete(t), tO(i));
  }
  HSET(e) {
    if (e.length < 3 || (e.length - 1) % 2 != 0)
      return tP("ERR wrong number of arguments for 'hset' command");
    let [t, ...n] = e,
      r = this.getOrCreateHash(t),
      i = 0;
    for (let e = 0; e < n.length; e += 2) (!r.has(n[e]) && i++, r.set(n[e], n[e + 1]));
    return tO(i);
  }
  HGET(e) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'hget' command")
      : tj(this.getHash(e[0]).get(e[1]) ?? null);
  }
  HGETALL(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'hgetall' command");
    let t = this.getHash(e[0]);
    if (0 === t.size) return "(empty array)";
    let n = [],
      r = 1;
    for (let [e, i] of t) (n.push(`${r++}) "${e}"`), n.push(`${r++}) "${i}"`));
    return n.join("\n");
  }
  HDEL(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'hdel' command");
    let [t, ...n] = e,
      r = this.getHash(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return tO(i);
  }
  HKEYS(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'hkeys' command")
      : tB(Array.from(this.getHash(e[0]).keys()));
  }
  HVALS(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'hvals' command")
      : tB(Array.from(this.getHash(e[0]).values()));
  }
  HEXISTS(e) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'hexists' command")
      : tO(+!!this.getHash(e[0]).has(e[1]));
  }
  HLEN(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'hlen' command")
      : tO(this.getHash(e[0]).size);
  }
  HMGET(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'hmget' command");
    let [t, ...n] = e,
      r = this.getHash(t);
    return tB(n.map((e) => r.get(e) ?? null));
  }
  HINCRBY(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'hincrby' command");
    let [t, n, r] = e,
      i = this.getOrCreateHash(t),
      s = parseInt(i.get(n) ?? "0");
    if (isNaN(s)) return tP("ERR hash value is not an integer");
    let a = s + parseInt(r);
    return (i.set(n, String(a)), tO(a));
  }
  ZADD(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zadd' command");
    let [t, ...n] = e,
      r = !1,
      i = !1,
      s = !1;
    for (; n.length > 0 && ["NX", "XX", "GT", "LT", "CH"].includes(n[0].toUpperCase());) {
      let e = n.shift().toUpperCase();
      ("NX" === e && (r = !0), "XX" === e && (i = !0), "CH" === e && (s = !0));
    }
    if (n.length < 2 || n.length % 2 != 0) return tP("ERR syntax error");
    let a = this.getOrCreateZSet(t),
      o = 0,
      l = 0;
    for (let e = 0; e < n.length; e += 2) {
      let t = parseFloat(n[e]),
        s = n[e + 1];
      if (isNaN(t)) return tP("ERR value is not a valid float");
      let u = a.has(s);
      (r && u) || ((!i || u) && (u ? a.get(s) !== t && l++ : o++, a.set(s, t)));
    }
    return tO(s ? o + l : o);
  }
  ZRANGE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrange' command");
    let [t, n, r, ...i] = e,
      s = i.some((e) => "WITHSCORES" === e.toUpperCase()),
      a = this.zsetSorted(t),
      o = a.length,
      l = parseInt(n),
      u = parseInt(r);
    if ((l < 0 && (l = Math.max(0, o + l)), u < 0 && (u = o + u), l > (u = Math.min(u, o - 1)) || 0 === o))
      return "(empty array)";
    let c = a.slice(l, u + 1);
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => e.member));
  }
  ZRANK(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrank' command");
    let t = this.zsetSorted(e[0]).findIndex((t) => t.member === e[1]);
    return -1 === t ? "(nil)" : tO(t);
  }
  ZSCORE(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zscore' command");
    let t = this.getZSet(e[0]).get(e[1]);
    return void 0 === t ? "(nil)" : tj(String(t));
  }
  ZCARD(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'zcard' command")
      : tO(this.getZSet(e[0]).size);
  }
  ZINCRBY(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zincrby' command");
    let [t, n, r] = e,
      i = this.getOrCreateZSet(t),
      s = (i.get(r) ?? 0) + parseFloat(n);
    return (i.set(r, s), tj(String(s)));
  }
  ZREVRANK(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrevrank' command");
    let t = this.zsetSorted(e[0]),
      n = t.findIndex((t) => t.member === e[1]);
    return -1 === n ? "(nil)" : tO(t.length - 1 - n);
  }
  ZREVRANGE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrevrange' command");
    let [t, n, r, ...i] = e,
      s = i.some((e) => "WITHSCORES" === e.toUpperCase()),
      a = [...this.zsetSorted(t)].reverse(),
      o = a.length,
      l = parseInt(n),
      u = parseInt(r);
    if ((l < 0 && (l = Math.max(0, o + l)), u < 0 && (u = o + u), l > (u = Math.min(u, o - 1)) || 0 === o))
      return "(empty array)";
    let c = a.slice(l, u + 1);
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => e.member));
  }
  ZRANGEBYSCORE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrangebyscore' command");
    let [t, n, r, ...i] = e,
      s = i.some((e) => "WITHSCORES" === e.toUpperCase()),
      a = n.startsWith("("),
      o = r.startsWith("("),
      l = "-inf" === n ? -1 / 0 : parseFloat(n.replace("(", "")),
      u = "+inf" === r ? 1 / 0 : parseFloat(r.replace("(", "")),
      c = this.zsetSorted(t).filter(({ score: e }) => (a ? e > l : e >= l) && (o ? e < u : e <= u));
    if (0 === c.length) return "(empty array)";
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => e.member));
  }
  ZREM(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrem' command");
    let [t, ...n] = e,
      r = this.getZSet(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return tO(i);
  }
  matchGlob(e, t) {
    let n = "^";
    for (let t = 0; t < e.length; t++) {
      let r = e[t];
      "*" === r ? (n += ".*") : "?" === r ? (n += ".") : (n += r.replace(/[.+^${}()|[\]\\]/g, "\\$&"));
    }
    return RegExp(n + "$").test(t);
  }
  KEYS(e) {
    let t = e[0] ?? "*",
      n = [];
    for (let [e] of this.store) !this.isExpired(e) && this.matchGlob(t, e) && n.push(e);
    return tB(n.sort());
  }
  TYPE(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'type' command");
    let t = this.getEntry(e[0]);
    return t ? ("hll" === t.type ? "string" : "geo" === t.type ? "zset" : t.type) : "none";
  }
  RENAME(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'rename' command");
    let t = this.getEntry(e[0]);
    return t ? (this.store.set(e[1], t), this.store.delete(e[0]), "OK") : tP("ERR no such key");
  }
  COPY(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'copy' command");
    let t = this.getEntry(e[0]);
    return !t || this.getEntry(e[1]) ? tO(0) : (this.store.set(e[1], { ...t }), tO(1));
  }
  SCAN(e) {
    let t = "*";
    for (let n = 1; n < e.length; n++)
      "MATCH" === e[n].toUpperCase() ? (t = e[++n]) : "COUNT" === e[n].toUpperCase() && n++;
    let n = [];
    for (let [e] of this.store) !this.isExpired(e) && this.matchGlob(t, e) && n.push(e);
    return `1) "0"
2) ${tB(n.sort())}`;
  }
  OBJECT(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'object' command");
    if ("ENCODING" === e[0].toUpperCase()) {
      let t = this.getEntry(e[1]);
      if (!t) return tP("ERR no such key");
      if ("string" === t.type) {
        let e = t.value;
        return isNaN(parseInt(e)) ? (e.length <= 44 ? tj("embstr") : tj("raw")) : tj("int");
      }
      return tj("listpack");
    }
    return tP(`ERR unknown subcommand '${e[0]}'`);
  }
  PFADD(e) {
    let t;
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pfadd' command");
    let [n, ...r] = e,
      i = this.store.get(n);
    i && "hll" === i.type ? (t = i.value) : ((t = new Set()), this.store.set(n, { type: "hll", value: t }));
    let s = t.size;
    for (let e of r) t.add(e);
    return tO(+(t.size !== s));
  }
  PFCOUNT(e) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pfcount' command");
    let t = new Set();
    for (let n of e) {
      let e = this.store.get(n);
      if (e && "hll" === e.type) for (let n of e.value) t.add(n);
    }
    return tO(t.size);
  }
  PFMERGE(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'pfmerge' command");
    let [t, ...n] = e,
      r = new Set();
    for (let e of n) {
      let t = this.store.get(e);
      if (t && "hll" === t.type) for (let e of t.value) r.add(e);
    }
    return (this.store.set(t, { type: "hll", value: r }), "OK");
  }
  getStream(e) {
    let t = this.getEntry(e);
    if (!t) return [];
    if ("stream" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateStream(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = [];
      return (this.store.set(e, { type: "stream", value: t }), t);
    }
    if ("stream" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  streamAutoId = 0;
  nextStreamId() {
    return (this.streamAutoId++, `${this.streamAutoId}-0`);
  }
  fmtStreamEntry(e) {
    let t = [],
      n = 1;
    for (let [r, i] of e.fields) (t.push(`${n++}) "${r}"`), t.push(`${n++}) "${i}"`));
    return t.join("\n");
  }
  XADD(e) {
    if (e.length < 4) return tP("ERR wrong number of arguments for 'xadd' command");
    let [t, n, ...r] = e;
    if (r.length % 2 != 0) return tP("ERR wrong number of arguments for 'xadd' command");
    let i = this.getOrCreateStream(t),
      s = "*" === n ? this.nextStreamId() : n,
      a = new Map();
    for (let e = 0; e < r.length; e += 2) a.set(r[e], r[e + 1]);
    return (i.push({ id: s, fields: a }), tj(s));
  }
  XLEN(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'xlen' command")
      : tO(this.getStream(e[0]).length);
  }
  XRANGE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xrange' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if (0 === i.length) return "(empty array)";
    let s = i.filter((e) => {
      let t = e.id;
      return ("-" === n || t >= n) && ("+" === r || t <= r);
    });
    if (0 === s.length) return "(empty array)";
    let a = [];
    return (
      s.forEach((e, t) => {
        (a.push(`${t + 1}) 1) "${e.id}"`), a.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
      a.join("\n")
    );
  }
  XREVRANGE(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xrevrange' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if (0 === i.length) return "(empty array)";
    let s = [...i].reverse().filter((e) => {
      let t = e.id;
      return ("-" === r || t >= r) && ("+" === n || t <= n);
    });
    if (0 === s.length) return "(empty array)";
    let a = [];
    return (
      s.forEach((e, t) => {
        (a.push(`${t + 1}) 1) "${e.id}"`), a.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
      a.join("\n")
    );
  }
  XREAD(e) {
    let t = 0,
      n = 1 / 0;
    for (; t < e.length && "STREAMS" !== e[t].toUpperCase();)
      "COUNT" === e[t].toUpperCase()
        ? ((n = parseInt(e[t + 1])), (t += 2))
        : "BLOCK" === e[t].toUpperCase()
          ? (t += 2)
          : t++;
    if (t >= e.length) return tP("ERR syntax error");
    t++;
    let r = e.slice(t),
      i = r.length / 2;
    if (i < 1 || r.length % 2 != 0) return tP("ERR syntax error");
    let s = r.slice(0, i),
      a = r.slice(i),
      o = [],
      l = 1;
    for (let e = 0; e < s.length; e++) {
      let t = this.getStream(s[e]),
        r = "0" === a[e] || "0-0" === a[e] ? "" : a[e],
        i = t.filter((e) => e.id > r).slice(0, n);
      if (0 === i.length) continue;
      o.push(`${l}) 1) "${s[e]}"`);
      let u = [];
      (i.forEach((e, t) => {
        (u.push(`${t + 1}) 1) "${e.id}"`), u.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
        o.push(`${l}) 2) ${u.join("\n")}`),
        l++);
    }
    return 0 === o.length ? "(nil)" : o.join("\n");
  }
  XTRIM(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xtrim' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if ("MAXLEN" === n.toUpperCase()) {
      let e = parseInt(r.replace("~", ""));
      if (i.length <= e) return tO(0);
      let t = i.length - e;
      return (i.splice(0, t), tO(t));
    }
    return tP("ERR unsupported XTRIM strategy");
  }
  getGeo(e) {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("geo" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateGeo(e) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (this.store.set(e, { type: "geo", value: t }), t);
    }
    if ("geo" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  haversineKm(e, t, n, r) {
    let i =
      Math.sin(((r - t) * Math.PI) / 180 / 2) ** 2 +
      Math.cos((t * Math.PI) / 180) *
        Math.cos((r * Math.PI) / 180) *
        Math.sin(((n - e) * Math.PI) / 180 / 2) ** 2;
    return 12742 * Math.atan2(Math.sqrt(i), Math.sqrt(1 - i));
  }
  convertDist(e, t) {
    switch (t.toLowerCase()) {
      case "m":
        return 1e3 * e;
      case "mi":
        return e / 1.609344;
      case "ft":
        return 3280.84 * e;
      default:
        return e;
    }
  }
  GEOADD(e) {
    if (e.length < 4) return tP("ERR wrong number of arguments for 'geoadd' command");
    let [t, ...n] = e;
    if (n.length % 3 != 0) return tP("ERR syntax error");
    let r = this.getOrCreateGeo(t),
      i = 0;
    for (let e = 0; e < n.length; e += 3) {
      let t = parseFloat(n[e]),
        s = parseFloat(n[e + 1]),
        a = n[e + 2];
      (!r.has(a) && i++, r.set(a, { longitude: t, latitude: s }));
    }
    return tO(i);
  }
  GEODIST(e) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'geodist' command");
    let [t, n, r, i] = e,
      s = this.getGeo(t),
      a = s.get(n),
      o = s.get(r);
    if (!a || !o) return "(nil)";
    let l = this.haversineKm(a.longitude, a.latitude, o.longitude, o.latitude);
    return tj(this.convertDist(l, i ?? "m").toFixed(4));
  }
  GEOPOS(e) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'geopos' command");
    let [t, ...n] = e,
      r = this.getGeo(t),
      i = [];
    return (
      n.forEach((e, t) => {
        let n = r.get(e);
        n
          ? (i.push(`${t + 1}) 1) "${n.longitude.toFixed(4)}"`),
            i.push(`${t + 1}) 2) "${n.latitude.toFixed(4)}"`))
          : i.push(`${t + 1}) (nil)`);
      }),
      i.join("\n")
    );
  }
  GEOMEMBERS(e) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'geomembers' command")
      : tB(Array.from(this.getGeo(e[0]).keys()).sort());
  }
  GEOSEARCH(e) {
    if (e.length < 6) return tP("ERR wrong number of arguments for 'geosearch' command");
    let t = e[0],
      n = this.getGeo(t);
    if (0 === n.size) return "(empty array)";
    let r = 0,
      i = 0,
      s = 0,
      a = "m",
      o = !0,
      l = 1 / 0,
      u = 1;
    for (; u < e.length;) {
      let t = e[u].toUpperCase();
      if ("FROMMEMBER" === t) {
        let t = n.get(e[u + 1]);
        if (!t) return "(empty array)";
        ((r = t.longitude), (i = t.latitude), (u += 2));
      } else
        "FROMLONLAT" === t
          ? ((r = parseFloat(e[u + 1])), (i = parseFloat(e[u + 2])), (u += 3))
          : "BYRADIUS" === t
            ? ((s = parseFloat(e[u + 1])), (a = e[u + 2] ?? "m"), (u += 3))
            : "ASC" === t
              ? ((o = !0), u++)
              : "DESC" === t
                ? ((o = !1), u++)
                : "COUNT" === t
                  ? ((l = parseInt(e[u + 1])), (u += 2))
                  : u++;
    }
    let c = [];
    for (let [e, t] of n) {
      let n = this.haversineKm(r, i, t.longitude, t.latitude),
        o = this.convertDist(n, a);
      o <= s && c.push({ member: e, dist: o });
    }
    c.sort((e, t) => (o ? e.dist - t.dist : t.dist - e.dist));
    let f = c.slice(0, l);
    return 0 === f.length ? "(empty array)" : tB(f.map((e) => e.member));
  }
  run(e) {
    let t = e
        .split("\n")
        .map((e) => e.trim())
        .filter((e) => e && !e.startsWith("#")),
      n = [];
    for (let e of t) {
      let t = (function (e) {
        let t = [],
          n = 0;
        for (; n < e.length;) {
          for (; n < e.length && /\s/.test(e[n]);) n++;
          if (n >= e.length) break;
          if ('"' === e[n]) {
            n++;
            let r = "";
            for (; n < e.length && '"' !== e[n];) {
              if ("\\" === e[n] && n + 1 < e.length) {
                let t = e[++n];
                "n" === t ? (r += "\n") : "t" === t ? (r += "	") : (r += t);
              } else r += e[n];
              n++;
            }
            (n < e.length && n++, t.push(r));
          } else if ("'" === e[n]) {
            n++;
            let r = "";
            for (; n < e.length && "'" !== e[n];) r += e[n++];
            (n < e.length && n++, t.push(r));
          } else {
            let r = "";
            for (; n < e.length && !/\s/.test(e[n]);) r += e[n++];
            t.push(r);
          }
        }
        return t;
      })(e);
      0 !== t.length && n.push(this.executeCommand(t));
    }
    return n.join("\n");
  }
}
function tU(e) {
  try {
    return JSON.parse(e);
  } catch {
    return { type: "exact", value: e };
  }
}
function tW(e, t) {
  let n = t.split("\n").filter((e) => "" !== e.trim());
  switch (e.type) {
    case "contains": {
      let n = String(e.value ?? ""),
        r = t.includes(n);
      return {
        passed: r,
        actual: r ? `contains "${n}"` : `"${n}" not found in output`,
        expected: `output contains "${n}"`,
      };
    }
    case "exact": {
      let n = String(e.value ?? "");
      return { passed: t.trim() === n.trim(), actual: t.trim(), expected: n.trim() };
    }
    case "lastLine": {
      let t = String(e.value ?? ""),
        r = n[n.length - 1] ?? "";
      return { passed: r === t, actual: r, expected: t };
    }
    case "lineCount": {
      let t = Number(e.value);
      return { passed: n.length === t, actual: `${n.length} lines`, expected: `${t} lines` };
    }
    default:
      return { passed: !0, actual: t, expected: "" };
  }
}
let tF = !1;
let tH = new tz();
async function tV(e) {
  try {
    return (tH.reset(), { stdout: tH.run(e), stderr: "", error: "" });
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function tG(e, t) {
  let n = [];
  for (let r of t)
    try {
      let t = new tz();
      if (r.code) {
        let i = r.code.split("---VALIDATE---"),
          s = i[0].replace("{{USER_CODE}}", e.trim());
        t.run(s);
        let a = i[1]?.trim() ?? "";
        if (a) {
          let e = t.run(a),
            i = tU(r.expected),
            s = tW(i, e);
          n.push({ name: r.name, ...s });
        } else {
          let i = t.run(e.trim()),
            s = tU(r.expected),
            a = tW(s, i);
          n.push({ name: r.name, ...a });
        }
      } else {
        let i = t.run(e.trim()),
          s = tU(r.expected),
          a = tW(s, i);
        n.push({ name: r.name, ...a });
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      n.push({ name: r.name, passed: !1, actual: e, expected: r.expected });
    }
  return n;
}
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
function tZ(e) {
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
function tY(e) {
  return e.trim() ? e.split(",").map(tZ).filter(Boolean).join(", ") : "";
}
function tK(e, t) {
  let n = 0,
    r = !1,
    i = "";
  for (let s = t; s < e.length; s++) {
    let t = e[s];
    if (r) {
      if ("\\" === t) {
        s++;
        continue;
      }
      t === i && (r = !1);
      continue;
    }
    if ('"' === t || "'" === t) {
      ((r = !0), (i = t));
      continue;
    }
    if ("{" === t) n++;
    else if ("}" === t && 0 == --n) return s;
  }
  return -1;
}
function tJ(e) {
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
function tQ(e, t) {
  var n, r;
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
            o = !1,
            l = "";
          for (; s < e.length;) {
            let t = e[s];
            if (o) {
              if ("\\" === t) {
                s += 2;
                continue;
              }
              (t === l && (o = !1), s++);
              continue;
            }
            if ('"' === t || "'" === t) {
              ((o = !0), (l = t), s++);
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
                s = !1,
                a = "";
              for (let e = 0; e < t.length; e++) {
                let o = t[e];
                if (s) {
                  if ("\\" === o) {
                    ((r += o + t[e + 1]), e++);
                    continue;
                  }
                  (o === a && (s = !1), (r += o));
                  continue;
                }
                if ('"' === o || "'" === o) {
                  ((s = !0), (a = o), (r += o));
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
        let c = t.match(
          /^(?:int|double|float|bool|char|string|auto|long|short)\s+((?:\w+\s*=\s*[^,;]+,?\s*)+);$/,
        );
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
function t1(e) {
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
                      return { superCall: a, memberInits: o.join("\n		") };
                    })(`:${t}`, r)
                  : { superCall: "", memberInits: "" },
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
        t =
          /(?:^|(?<=\n))(?:(?:int|double|float|bool|void|string|char|auto|[A-Z]\w*)\s+)(\w+)\s*\(([^)]*)\)\s*\{/gm,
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
        (a.has(t) || a.set(t, []), a.get(t).push(m), o.push({ startIdx: e.index, endIdx: s + 1, fname: t }));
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
                { length: Math.max(...t.map((e) => e.paramCount), 0) },
                (e, t) => `_a${t}`,
              ).join(", "),
              i = new Map();
            for (let e = 0; e < t.length; e++) {
              let n = t[e];
              (i.has(n.paramCount) || i.set(n.paramCount, []),
                i.get(n.paramCount).push({ idx: e, overload: n }));
            }
            let s = [...i.entries()].sort(([e], [t]) => e - t),
              a = s.length > 1,
              o = { int: 0, bool: 1, double: 2, float: 2, char: 3, string: 4, unknown: 5 },
              l = [];
            for (let [t, n] of s) {
              let r = Array.from({ length: t }, (e, t) => `_a${t}`).join(", ");
              if (1 === n.length) {
                let { idx: i } = n[0];
                a
                  ? l.push(`  if (arguments.length === ${t}) return _${e}_${i}(${r});`)
                  : l.push(`  return _${e}_${i}(${r});`);
              } else {
                let i = [...n].sort(
                  (e, t) =>
                    (o[e.overload.paramTypes[0] ?? "unknown"] ?? 5) -
                    (o[t.overload.paramTypes[0] ?? "unknown"] ?? 5),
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
    if (!o) return { js: "", error: "No main() function found" };
    let l = n.indexOf("{", o.index),
      u = tK(n, l);
    if (-1 === u) return { js: "", error: "Malformed main()" };
    let c = n.slice(l + 1, u),
      f = n.slice(0, o.index);
    return (
      (c = (c = tQ(c, r)).replace(/^\s*return\s+\d+\s*;\s*$/gm, "")),
      { js: t0 + f + "\n" + c, error: "" }
    );
  } catch (e) {
    return { js: "", error: e instanceof Error ? e.message : String(e) };
  }
}
function t2(e) {
  try {
    let t = Function(`${e}
return __out;`)();
    return { stdout: String(t ?? ""), error: "" };
  } catch (e) {
    return { stdout: "", error: e instanceof Error ? e.message : String(e) };
  }
}
let t6 = !1;
async function t8(e) {
  let { js: t, error: n } = t1(e);
  if (n) return { stdout: "", stderr: "", error: n };
  let { stdout: r, error: i } = t2(t);
  return { stdout: r, stderr: "", error: i };
}
async function t4(e, t) {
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
                    s = !1;
                  for (let n = e; n < t.length; n++)
                    if ("{" === t[n]) (r++, (s = !0));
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
        n.push({ name: r.name, passed: !1, actual: s, expected: r.expected });
        continue;
      }
      let { stdout: a, error: o } = t2(i),
        l = "" !== o,
        u = l ? o : a;
      n.push({ name: r.name, passed: !l && a === r.expected, actual: u, expected: r.expected });
    } catch (e) {
      n.push({
        name: r.name,
        passed: !1,
        actual: e instanceof Error ? e.message : String(e),
        expected: r.expected,
      });
    }
  return n;
}
let t3 = !1;
class t5 {
  value;
  constructor(e = 0) {
    this.value = e;
  }
  setValueAtTime() {
    return this;
  }
  linearRampToValueAtTime() {
    return this;
  }
  exponentialRampToValueAtTime() {
    return this;
  }
  setTargetAtTime() {
    return this;
  }
  cancelScheduledValues() {
    return this;
  }
}
class t9 {
  connect() {
    return this;
  }
  disconnect() {}
}
class t7 extends t9 {
  type = "sine";
  frequency = new t5(440);
  detune = new t5(0);
  onended = null;
  start() {}
  stop() {}
  addEventListener() {}
}
class ne extends t9 {
  gain = new t5(1);
}
class nt extends t9 {
  type = "lowpass";
  frequency = new t5(350);
  gain = new t5(0);
  Q = new t5(1);
  detune = new t5(0);
}
class nn extends t9 {
  delayTime = new t5(0);
}
class nr extends t9 {
  threshold = new t5(-24);
  knee = new t5(30);
  ratio = new t5(12);
  attack = new t5(0.003);
  release = new t5(0.25);
  reduction = 0;
}
class ni extends t9 {
  buffer = null;
  loop = !1;
  start() {}
  stop() {}
}
class ns {
  destination = new t9();
  currentTime = 0;
  sampleRate = 44100;
  state = "running";
  createOscillator() {
    return new t7();
  }
  createGain() {
    return new ne();
  }
  createBiquadFilter() {
    return new nt();
  }
  createDelay() {
    return new nn();
  }
  createDynamicsCompressor() {
    return new nr();
  }
  createBufferSource() {
    return new ni();
  }
  createBuffer() {
    return {};
  }
  createStereoPanner() {
    return new t9();
  }
  createAnalyser() {
    return new t9();
  }
  createChannelSplitter() {
    return new t9();
  }
  createChannelMerger() {
    return new t9();
  }
  resume() {
    return Promise.resolve();
  }
  suspend() {
    return Promise.resolve();
  }
  close() {
    return Promise.resolve();
  }
}
function na(e) {
  let t = "",
    n = "",
    r = window,
    i = r.AudioContext,
    s = r.webkitAudioContext;
  ((r.AudioContext = ns), (r.webkitAudioContext = ns));
  let a = console.log;
  console.log = (...e) => {
    t += e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
  };
  try {
    Function(e)();
  } catch (t) {
    let e = t.message ?? String(t);
    /audiocontext|audioparam|oscillator|gainnode|biquad|webaudio/i.test(e) || (n = e);
  } finally {
    ((console.log = a), (r.AudioContext = i), (r.webkitAudioContext = s));
  }
  return { stdout: t, errorMsg: n };
}
async function no(e) {
  let t,
    { stdout: n, errorMsg: r } = na(e);
  return {
    stdout: n,
    stderr: "",
    error: r,
    previewHtml:
      ((t = e.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$")),
      `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #0a0a0f;
    color: #e2e8f0;
    font-family: monospace;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    gap: 20px;
  }
  .title { color: #a78bfa; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; }
  .bars {
    display: flex;
    gap: 5px;
    align-items: flex-end;
    height: 60px;
  }
  .bar {
    width: 6px;
    background: linear-gradient(to top, #7c3aed, #a78bfa);
    border-radius: 3px 3px 0 0;
    animation: wave 0.8s ease-in-out infinite;
  }
  .bar:nth-child(1)  { animation-delay: 0.0s; }
  .bar:nth-child(2)  { animation-delay: 0.1s; }
  .bar:nth-child(3)  { animation-delay: 0.2s; }
  .bar:nth-child(4)  { animation-delay: 0.3s; }
  .bar:nth-child(5)  { animation-delay: 0.4s; }
  .bar:nth-child(6)  { animation-delay: 0.3s; }
  .bar:nth-child(7)  { animation-delay: 0.2s; }
  .bar:nth-child(8)  { animation-delay: 0.1s; }
  .bar:nth-child(9)  { animation-delay: 0.0s; }
  @keyframes wave {
    0%, 100% { height: 12px; opacity: 0.5; }
    50%       { height: 52px; opacity: 1.0; }
  }
  #log {
    color: #64748b;
    font-size: 11px;
    max-width: 340px;
    text-align: center;
    line-height: 1.6;
    white-space: pre-wrap;
  }
  #error { color: #f87171; font-size: 12px; max-width: 340px; text-align: left; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="title">♪ Web Audio</div>
<div class="bars">
  <div class="bar"></div><div class="bar"></div><div class="bar"></div>
  <div class="bar"></div><div class="bar"></div><div class="bar"></div>
  <div class="bar"></div><div class="bar"></div><div class="bar"></div>
</div>
<div id="log"></div>
<div id="error"></div>
<script>
  const _log = console.log.bind(console);
  const _logEl = document.getElementById('log');
  const _lines = [];
  console.log = (...args) => {
    _lines.push(args.map(String).join(' '));
    _logEl.textContent = _lines.join('\\n');
    _log(...args);
  };
  try {
    eval(\`${t}\`);
  } catch(e) {
    document.getElementById('error').textContent = e.message;
  }
</script>
</body>
</html>`),
  };
}
async function nl(e, t) {
  let n = (function (e) {
    let t = e.split("\n"),
      n = [],
      r = 0,
      i = !1,
      s = [];
    for (let e of t) {
      let t = e.trim(),
        a = /^function\s+\w+/.test(t),
        o = /^(const|let|var)\s+\w+\s*=\s*(async\s+)?(function|\()/.test(t);
      if (!i && (a || o)) {
        for (let t of ((i = !0), (s = [e]), (r = 0), e)) "{" === t ? r++ : "}" === t && r--;
        0 !== r || t.endsWith("{") || (n.push(e), (s = []), (i = !1));
      } else if (i) {
        for (let t of (s.push(e), e)) "{" === t ? r++ : "}" === t && r--;
        r <= 0 && (n.push(s.join("\n")), (s = []), (i = !1), (r = 0));
      }
    }
    return n.join("\n\n");
  })(e);
  return t.map((t) => {
    let { stdout: r, errorMsg: i } = na(t.code ? t.code.replace("{{FUNC}}", n) : e);
    return { name: t.name, passed: !i && r === t.expected, actual: i || r, expected: t.expected };
  });
}
let nu = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  city VARCHAR(100)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  order_date DATE DEFAULT (date('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;
let nc = `
INSERT INTO products VALUES
  (1, 'Laptop', 999.99, 'Electronics', 50),
  (2, 'Headphones', 79.99, 'Electronics', 200),
  (3, 'Smartphone', 699.99, 'Electronics', 100),
  (4, 'Coffee Maker', 49.99, 'Kitchen', 75),
  (5, 'Blender', 39.99, 'Kitchen', 60),
  (6, 'Notebook', 4.99, 'Office', 500),
  (7, 'Pen Set', 12.99, 'Office', 300),
  (8, 'Desk Lamp', 34.99, 'Office', 150),
  (9, 'Backpack', 59.99, 'Accessories', 80),
  (10, 'Water Bottle', 19.99, 'Accessories', 200);

INSERT INTO customers VALUES
  (1, 'Alice Johnson', 'alice@example.com', 'New York'),
  (2, 'Bob Smith', 'bob@example.com', 'Los Angeles'),
  (3, 'Carol Davis', 'carol@example.com', 'Chicago'),
  (4, 'Dave Wilson', 'dave@example.com', 'Houston'),
  (5, 'Eve Martinez', 'eve@example.com', NULL);

INSERT INTO orders VALUES
  (1, 1, 1079.98, 'completed', '2024-01-15'),
  (2, 2, 49.99, 'completed', '2024-02-20'),
  (3, 1, 34.99, 'shipped', '2024-03-10'),
  (4, 3, 779.98, 'pending', '2024-03-15'),
  (5, 4, 17.98, 'cancelled', '2024-04-01'),
  (6, 2, 699.99, 'pending', '2024-04-10');

INSERT INTO order_items VALUES
  (1, 1, 1, 1, 999.99),
  (2, 1, 2, 1, 79.99),
  (3, 2, 4, 1, 49.99),
  (4, 3, 8, 1, 34.99),
  (5, 4, 3, 1, 699.99),
  (6, 4, 2, 1, 79.99),
  (7, 5, 6, 1, 4.99),
  (8, 5, 7, 1, 12.99),
  (9, 6, 3, 1, 699.99);
`;
function nf(e, t, n) {
  switch (e.type) {
    case "rowCount": {
      let t = Number(e.value);
      return { passed: n.length === t, actual: `${n.length} rows`, expected: `${t} rows` };
    }
    case "contains": {
      if (e.columns) {
        let n = t.map((e) => e.toLowerCase());
        return {
          passed: 0 === e.columns.filter((e) => !n.includes(e.toLowerCase())).length,
          actual: `columns: [${t.join(", ")}]`,
          expected: `columns include: [${e.columns.join(", ")}]`,
        };
      }
      let r = String(e.value ?? ""),
        i = n.some((e) => Object.values(e).some((e) => String(e).toLowerCase().includes(r.toLowerCase())));
      return { passed: i, actual: i ? `found "${r}"` : `"${r}" not found`, expected: `contains "${r}"` };
    }
    case "exact": {
      let t = String(e.value ?? ""),
        r = n.length > 0 ? String(Object.values(n[0])[0] ?? "") : "";
      return { passed: r === t, actual: r, expected: t };
    }
    default:
      return {
        passed: n.length > 0,
        actual: n.length > 0 ? `${n.length} rows returned` : "0 rows",
        expected: "at least 1 row",
      };
  }
}
let nd = !1;
let nh = null;
let np = null;
function nm(e, t) {
  let n = e.exec(t);
  if (!n || 0 === n.length) return { columns: [], rows: [] };
  let { columns: r, values: i } = n[n.length - 1],
    s = i.map((e) => {
      let t = {};
      return (
        r.forEach((n, r) => {
          t[n] = e[r];
        }),
        t
      );
    });
  return { columns: r, rows: s };
}
async function ng(e) {
  if (!nd || !np) return { stdout: "", stderr: "", error: "MySQL runtime is not loaded." };
  try {
    let t = new np.Database();
    try {
      (t.run(nu), t.run(nc));
      let { columns: n, rows: r } = nm(t, e.trim());
      return {
        stdout: (function (e, t) {
          if (0 === e.length || 0 === t.length)
            return 0 === e.length
              ? "(0 rows)\n"
              : e.join(" | ") + "\n" + e.map(() => "---").join("-|-") + "\n(0 rows)\n";
          let n = e.map((e) => {
              let n = t.map((t) => String(t[e] ?? "NULL"));
              return Math.max(e.length, ...n.map((e) => e.length));
            }),
            r = e.map((e, t) => e.padEnd(n[t])).join(" | "),
            i = n.map((e) => "-".repeat(e)).join("-+-"),
            s = t.map((t) => e.map((e, r) => String(t[e] ?? "NULL").padEnd(n[r])).join(" | ")).join("\n");
          return `${r}
${i}
${s}
(${t.length} ${1 === t.length ? "row" : "rows"})
`;
        })(n, r),
        stderr: "",
        error: "",
      };
    } finally {
      t.close();
    }
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function nb(e, t) {
  let n = [];
  for (let r of t)
    try {
      let t = new np.Database();
      try {
        (t.run(nu), t.run(nc));
        let i = (function (e) {
          try {
            return JSON.parse(e);
          } catch {
            return { type: "custom" };
          }
        })(r.expected);
        if (r.code) {
          let s = r.code.split("---VALIDATE---"),
            a = s[0].replace("{{USER_SQL}}", e.trim()),
            o = s[1]?.trim() ?? "";
          if ((t.run(a), o)) {
            let { columns: e, rows: s } = nm(t, o),
              a = nf(i, e, s);
            n.push({ name: r.name, ...a });
          } else
            n.push({
              name: r.name,
              passed: !0,
              actual: "executed successfully",
              expected: "executed successfully",
            });
        } else {
          let { columns: s, rows: a } = nm(t, e.trim()),
            o = nf(i, s, a);
          n.push({ name: r.name, ...o });
        }
      } finally {
        t.close();
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      n.push({ name: r.name, passed: !1, actual: e, expected: r.expected });
    }
  return n;
}
let ny = !1;
let nw = null;
let nv = null;
async function nx(e) {
  return nw && ny
    ? new Promise((t) => {
        let n = (e) => {
          if (e.data?.result !== void 0) {
            nw.removeEventListener("message", n);
            let r = String(e.data.result).replace(/\x1B\[[0-9;]*[mGKHF]/g, ""),
              i = r.trimStart().startsWith("error") || r.includes("error[");
            t({ stdout: i ? "" : r, stderr: i ? r : "", error: i ? r : "" });
          }
        };
        // FIX(rust): silence compiler warnings (e.g. dead_code), which were mixed into
        // stdout and made correct solutions fail. Kept on line 1 so error line numbers don't shift.
        (nw.addEventListener("message", n), nw.postMessage({ code: "#![allow(warnings)] " + e, printLast: !1 }));
      })
    : { stdout: "", stderr: "", error: "Rust runner not initialized" };
}
async function n$(e, t) {
  let n = (function (e) {
      let t = /\bfn\s+main\s*\(\s*\)\s*\{/.exec(e);
      if (!t) return e.trim();
      let n = 0,
        r = t.index;
      for (; r < e.length;) {
        if ("{" === e[r]) n++;
        else if ("}" === e[r] && 0 == --n) return (e.slice(0, t.index) + e.slice(r + 1)).trim();
        r++;
      }
      return e.trim();
    })(e),
    r = [];
  for (let i of t) {
    let t = i.code ? i.code.replace("{{FUNC}}", n) : e,
      s = await nx(t);
    r.push({
      name: i.name,
      passed: !s.error && s.stdout === i.expected,
      actual: s.error || s.stdout,
      expected: i.expected,
    });
  }
  return r;
}
let n_ = !1;
async function nE() {
  n_ = !0;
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
function nk(e) {
  return (e = e.replace(/\/\-[\s\S]*?\-\//g, "")).replace(/--[^\n]*/g, "");
}
function nL(e) {
  return e.replace(/'/g, "_");
}
function nC(e) {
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
function nN(e) {
  if (!(e = e.trim())) return "undefined";
  if (e.startsWith("!") && !e.startsWith("!=")) return `!(${nN(e.slice(1).trim())})`;
  if (e.startsWith("not ")) return `!(${nN(e.slice(4).trim())})`;
  if (e.startsWith("-") && /^-\d/.test(e)) return e;
  if (/^if\s/.test(e))
    return (function (e) {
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
    let i = nN(n.slice(6, r).trim()),
      s = (function (e) {
        let t = [];
        for (let n of e.split(/\s*\|\s*/).filter(Boolean)) {
          let e = n.indexOf("=>");
          -1 !== e && t.push({ pat: n.slice(0, e).trim(), body: n.slice(e + 2).trim() });
        }
        return t;
      })(n.slice(r + 5).trim()).map(({ pat: e, body: t }) => nI(e, "__s", nN(t)));
    return `((__s) => { ${s.join(" ")} return undefined; })(${i})`;
  }
  if (/^fun\s/.test(e))
    return (function (e) {
      let t = e.slice(4).trim(),
        n = t.indexOf("=>");
      if (-1 === n) return "/* invalid lambda */ undefined";
      let r = t.slice(0, n).trim(),
        i = t.slice(n + 2).trim(),
        s = nC(r);
      return `((${s.join(", ")}) => ${nN(i)})`;
    })(e);
  if (/^let\s/.test(e))
    return (function (e) {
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
        .map((e) => e.trim())
        .filter(Boolean)
        .map((e) => {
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
      n = !1,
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
      n = !1,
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
  let r = (function (e) {
    for (let [t, n] of nM) {
      let r = (function (e, t) {
        let n = 0,
          r = !1,
          i = -1;
        for (let s = 0; s <= e.length - t.length; s++) {
          let a = e[s];
          if ("\\" === a && r) {
            s++;
            continue;
          }
          if ('"' === a && !r) {
            r = !0;
            continue;
          }
          if ('"' === a && r) {
            r = !1;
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
  let i = (function (e) {
    let t = 0,
      n = !1;
    for (let r = 0; r < e.length; r++) {
      let i = e[r];
      if ('"' === i && !n) {
        n = !0;
        continue;
      }
      if ('"' === i && n) {
        n = !1;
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
            a = nN(t);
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
  let s = (function (e) {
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
function nR(e, t, n = 0) {
  let r = 0,
    i = !1;
  for (let s = n; s <= e.length - t.length; s++) {
    let n = e[s];
    if ('"' === n && !i) {
      i = !0;
      continue;
    }
    if ('"' === n && i) {
      i = !1;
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
function nI(e, t, n) {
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
function nA(e) {
  let t = [],
    n = 0,
    r = "",
    i = !1,
    s = 0;
  for (; s < e.length;) {
    let a = e[s];
    ('"' !== a || i
      ? '"' === a && i
        ? ((i = !1), (r += a))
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
      : ((i = !0), (r += a)),
      s++);
  }
  return (r.trim() && t.push(r.trim()), t);
}
function nT(e) {
  let t = [],
    n = 0,
    r = "",
    i = !1;
  for (let s = 0; s < e.length; s++) {
    let a = e[s];
    '"' !== a || i
      ? '"' === a && i
        ? ((i = !1), (r += a))
        : i
          ? (r += a)
          : "(" === a || "[" === a
            ? (n++, (r += a))
            : ")" === a || "]" === a
              ? (n--, (r += a))
              : "," === a && 0 === n
                ? (t.push(r.trim()), (r = ""))
                : (r += a)
      : ((i = !0), (r += a));
  }
  return (r.trim() && t.push(r.trim()), t);
}
function nD(e) {
  let t = e.split("\n"),
    n = [],
    r = [];
  for (let e of t) {
    let t = e.trim();
    (/^(def |#eval |#check )/.test(t) && r.length > 0 && (n.push(r.join("\n")), (r = [])), r.push(e));
  }
  return (r.length > 0 && n.push(r.join("\n")), n);
}
async function nX(e) {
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
          } else if (t.startsWith("#check "));
          else if (t.startsWith("def ")) {
            let t = (function (e) {
              let t,
                n,
                r = e.split("\n").filter((e) => e.trim());
              if (!r.length || !r[0].trim().startsWith("def ")) return null;
              let i = r[0].trim().slice(4).trim(),
                s = i.indexOf(":="),
                a = r.slice(1).filter((e) => e.trim().startsWith("|"));
              r.slice(1).some((e) => e.trim().startsWith("match "));
              let o = -1 === s && a.length > 0;
              if (-1 !== s) {
                ((t = i.slice(0, s).trim()), (n = i.slice(s + 2).trim()));
                let e = r.slice(1);
                e.length > 0 && (n += " " + e.map((e) => e.trim()).join(" "));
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
                  -1 !== r && e.push({ pat: n.slice(0, r).trim(), body: n.slice(r + 2).trim() });
                }
                return { name: c, params: d, body: n, patterns: e };
              }
              return { name: c, params: d, body: n, patterns: null };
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
    return { stdout: Function(t + "\nreturn __output.join('');")(), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function nj(e, t) {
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
let nO = null;
let nB = !1;
let nP = null;
async function nz() {
  if (!nB)
    return (
      nP ||
      (nP = (async () => {
        try {
          let e = new URL("/wasmsharp/index.js", window.location.href).href,
            { WasmSharpModule: t } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ e);
          ((nO = await t.initializeAsync({ disableWebWorker: !0 })), (nB = !0));
        } catch (e) {
          throw ((nP = null), e);
        }
      })())
    );
}
async function nU(e) {
  if (!nO) return { stdout: "", stderr: "", error: "C# runtime not initialized" };
  try {
    // FIX(csharp): lessons rely on .NET implicit usings, which WasmSharp does not add.
    // Prepended on line 1 so compiler line numbers don't shift.
    let t = await nO.createCompilationAsync(
        "using System; using System.Collections.Generic; using System.Linq; using System.Text; " + e,
      ),
      n = await t.run();
    if (n.success) return { stdout: n.stdOut ?? "", stderr: n.stdErr ?? "", error: "" };
    {
      let e = n.diagnostics
        .filter((e) => "Error" === e.severity)
        .map((e) => e.message)
        .join("\n");
      return { stdout: "", stderr: e, error: e };
    }
  } catch (e) {
    return { stdout: "", stderr: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function nW(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1,
          s = !1;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), s && r <= 0 && ((i = !1), (r = 0)));
          } else if (
            /^(static|public|private|protected|internal|async|virtual|override|abstract|sealed|readonly)\b/.test(
              t,
            ) ||
            /^(class|interface|struct|record|enum)\b/.test(t)
          ) {
            ((i = !0), (s = !1), n.push(e));
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), s && r <= 0 && ((i = !1), (r = 0)));
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await nU(t),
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
let nF = !1;
function nH() {
  return ((nF = !0), Promise.resolve());
}
function nV() {
  return nF;
}
async function nG(e) {
  let t;
  return {
    stdout: "",
    stderr: "",
    error: "",
    previewHtml:
      (t = e.trim().toLowerCase()).startsWith("<!doctype") || t.startsWith("<html")
        ? e
        : `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body { font-family: sans-serif; padding: 16px; margin: 0; }</style></head><body>${e}</body></html>`,
  };
}
async function nq(e, t) {
  return t.map((t) => {
    let n = "";
    if (t.code) {
      let r = t.code.replace("{{HTML}}", JSON.stringify(e)),
        i = console.log;
      console.log = (...e) => {
        n +=
          e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
      };
      try {
        Function(r)();
      } catch (e) {
      } finally {
        console.log = i;
      }
    }
    return { name: t.name, passed: n === t.expected, actual: n, expected: t.expected };
  });
}
let nZ = !1;
async function nY(e) {
  return {
    stdout: "",
    stderr: "",
    error: "",
    previewHtml: `<!DOCTYPE html><html><head><meta charset="utf-8"><script src="https://cdn.tailwindcss.com" crossorigin="anonymous"></script></head><body class="p-4 bg-white">${e}</body></html>`,
  };
}
async function nK(e, t) {
  return t.map((t) => {
    let n = "";
    if (t.code) {
      let r = t.code.replace("{{HTML}}", JSON.stringify(e)),
        i = console.log;
      console.log = (...e) => {
        n +=
          e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
      };
      try {
        Function(r)();
      } catch (e) {
      } finally {
        console.log = i;
      }
    }
    return { name: t.name, passed: n === t.expected, actual: n, expected: t.expected };
  });
}
let nJ = !1;
let nQ = null;
let n0 = null;
async function n1(e) {
  return nQ && nJ
    ? new Promise((t) => {
        let n = (e) => {
          (e.data?.stdout !== void 0 || e.data?.error !== void 0) &&
            (nQ.removeEventListener("message", n),
            t({ stdout: e.data.stdout ?? "", stderr: e.data.stderr ?? "", error: e.data.error ?? "" }));
        };
        (nQ.addEventListener("message", n), nQ.postMessage({ code: e }));
      })
    : { stdout: "", stderr: "", error: "Java runner not initialized" };
}
async function n2(e, t) {
  let n = [];
  for (let r of t) {
    let t = r.code ? r.code.replace("{{FUNC}}", e) : e,
      i = await n1(t);
    n.push({
      name: r.name,
      passed: !i.error && i.stdout === r.expected,
      actual: i.error || i.stdout,
      expected: r.expected,
    });
  }
  return n;
}
let n6 = !1;
async function n8() {
  n6 = !0;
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
function n3(e) {
  return (e = e.replace(/\/\*[\s\S]*?\*\//g, ""))
    .split("\n")
    .map((e) => {
      let t = !1;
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
function n5(e) {
  let t = [],
    n = 0,
    r = !1,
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
function n9(e, t, n, r) {
  let i = 1,
    s = !1,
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
function n7(e) {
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
function re(e) {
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
function rt(e) {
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
          if ("$" === e)
            if ("{" === t[r + 1]) {
              let e = n9(t, r + 1, "{", "}");
              ((n += "${" + rt(t.slice(r + 2, e)) + "}"), (r = e + 1));
            } else if (r + 1 < t.length && /[a-zA-Z_]/.test(t[r + 1])) {
              let e = r + 1;
              for (; e < t.length && /[a-zA-Z0-9_]/.test(t[e]);) e++;
              ((n += "${" + t.slice(r + 1, e) + "}"), (r = e));
            } else ((n += e), r++);
          else ((n += e), r++);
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
        let u = l[i] ?? i;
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
function rn(e) {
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
  if (
    a &&
    !["if", "else", "for", "while", "when", "return", "fun", "val", "var", "class", "data"].includes(a[1])
  )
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
function rr(e, t) {
  let n = n9(e, t, "(", ")");
  return e.slice(t + 1, n);
}
function ri(e, t, n) {
  let r = ["(() => {", `  const __w = ${e};`];
  for (let e of t) {
    let t = e.indexOf(" -> "),
      n = e.slice(0, t).trim(),
      i = e.slice(t + 4).trim();
    "else" === n ? r.push(`  return ${rt(i)};`) : r.push(`  if (__w === ${rt(n)}) return ${rt(i)};`);
  }
  return (r.push("})()"), r.map((e) => n + e).join("\n"));
}
function rs(e, t) {
  let n = [],
    r = 0;
  for (let n of e[t]) "{" === n ? r++ : "}" === n && r--;
  let i = t + 1;
  for (; i < e.length;) {
    let t = !1;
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
  return { bodyLines: n, next: i };
}
function ra(e) {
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
        return { arms: n, next: i };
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
async function ro(e) {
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
            if (!n) return { code: "// unhandled data class", next: t + 1 };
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
                  {
                    String: "String",
                    Int: "Number",
                    Double: "Number",
                    Float: "Number",
                    Boolean: "Boolean",
                    List: "Array",
                    MutableList: "Array",
                  }[n] || n;
                if (l.startsWith("=")) {
                  let e = rt(l.slice(1).trim()),
                    n = o ? `${o}` : "";
                  return { code: `${u}.prototype.${r} = function(${n}) { return ${e}; };`, next: t + 1 };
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
            if (!i) return { code: rn(e[t]), next: t + 1 };
            let s = i[1],
              a = n.indexOf("("),
              o = n9(n, a, "(", ")");
            if (-1 === o) return { code: rn(e[t]), next: t + 1 };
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
              return { code: `function ${s}(${l}) { return ${rt(e)}; }`, next: t + 1 };
            }
            if (u.startsWith("{") && u.endsWith("}")) {
              let e = u
                .slice(1, -1)
                .trim()
                .split(";")
                .map((e) => rn(e.trim()))
                .filter(Boolean)
                .join(" ");
              return { code: `function ${s}(${l}) { ${e} }`, next: t + 1 };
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
    return { stdout: Function(t + "\nreturn __output.join('');")(), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function rl(e, t) {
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
                  s = !1;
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
let ru = !1;
async function rc() {
  ru = !0;
}
let rf = `
const __output = [];
function print(...args) {
  const s = args.map(v => {
    if (v === true) return 'true';
    if (v === false) return 'false';
    if (v === null || v === undefined) return 'nil';
    if (Array.isArray(v)) return '[' + v.join(', ') + ']';
    return String(v);
  }).join(' ');
  __output.push(s + '\\n');
}
`;
function rd(e) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ('"' === e[n]) {
      let r = "",
        i = !1;
      for (n++; n < e.length && '"' !== e[n];)
        if ("\\" === e[n] && "(" === e[n + 1]) {
          ((i = !0), (n += 2));
          let t = 1,
            s = "";
          for (; n < e.length && t > 0;) {
            if ("(" === e[n]) t++;
            else if (")" === e[n] && 0 == --t) {
              n++;
              break;
            }
            s += e[n++];
          }
          r += "${" + s + "}";
        } else "\\" === e[n] && n + 1 < e.length ? ((r += e[n] + e[n + 1]), (n += 2)) : (r += e[n++]);
      (n++, (t += i ? "`" + r + "`" : '"' + r + '"'));
    } else t += e[n++];
  return t;
}
function rh(e) {
  return e.trim()
    ? e
        .split(",")
        .map((e) => {
          let t = e.trim().split(/\s+/),
            n = [];
          for (let e of t) {
            if (e.includes(":")) {
              let t = e.replace(":", "");
              t && n.push(t);
              break;
            }
            n.push(e);
          }
          let r = n[n.length - 1] ?? t[0];
          return "_" === r ? (n[n.length - 2] ?? "_") : r;
        })
        .filter((e) => e && "_" !== e)
    : [];
}
function rp(e, t) {
  var n = (e = (e = (e = (e = (e = (e = (e = (e = (e = e
      .replace(/\b(let|var)\s+(\w+)\s*:\s*[^=\n]+=/, "$1 $2 =")
      .replace(/=\s*\[[\w\s:,]+\]\s*\(\)/, "= {}")
      .replace(/=\s*\[[\w<>?,\s]+\]\s*\(\)/, "= []")).replace(/\bnil\b/g, "null")).replace(
      /\bself\./g,
      "this.",
    )).replace(/\.count\b/g, ".length")).replace(/\.append\(/g, ".push(")).replace(
      /\.contains\(/g,
      ".includes(",
    )).replace(/\.isEmpty\b/g, ".length === 0")).replace(/\.rawValue\b/g, ""))
      .replace(/\.\s*(\w+)\s*\{\s*(\$\d+(?:,\s*\$\d+)*)\s+in\s+([^}]+)\}/g, (e, t, n, r) => {
        let i = n.split(",").map((e) => e.trim());
        return `.${t}((${i.join(", ")}) => ${r.trim()})`;
      })
      .replace(/\.\s*(\w+)\s*\{\s*(\w+(?:,\s*\w+)*)\s+in\s+([^}]+)\}/g, (e, t, n, r) => {
        let i = n.split(",").map((e) => e.trim());
        return `.${t}((${i.join(", ")}) => ${r.trim()})`;
      })
      .replace(/\.\s*(\w+)\s*\{\s*([^}]*\$\d+[^}]*)\}/g, (e, t, n) => {
        let r = new Set();
        n.replace(/\$(\d+)/g, (e, t) => (r.add(parseInt(t)), ""));
        let i = [...r].sort((e, t) => e - t).map((e) => `_$${e}`),
          s = n.replace(/\$(\d+)/g, (e, t) => `_$${t}`);
        return `.${t}((${i.join(", ")}) => ${s.trim()})`;
      })),
    r = t;
  for (let e of r) {
    let t = RegExp(`(?<![.w])\\b(${e})\\s*\\(([^)]*)\\)`, "g");
    n = n.replace(t, (e, t, n) => {
      let r = n
        .split(",")
        .map((e) => {
          let t = e.match(/^\s*\w+\s*:\s*(.+)$/);
          return t ? t[1] : e;
        })
        .join(",");
      return `new ${t}(${r})`;
    });
  }
  return n;
}
async function rm(e) {
  try {
    let t = (function (e) {
        let t = new Set();
        for (let n of e.split("\n")) {
          let e = n.trim().match(/^(?:class|struct)\s+(\w+)/);
          e && t.add(e[1]);
        }
        let n = (e = e.split("\n").map(rd).join("\n")).split("\n"),
          r = [rf],
          i = [],
          s = 0,
          a = () => (i.length ? i[i.length - 1].type : "top"),
          o = 0;
        for (; o < n.length;) {
          let e = n[o],
            l = e.trim();
          o++;
          let u = (e.match(/\{/g) ?? []).length,
            c = (e.match(/\}/g) ?? []).length,
            f = s + u - c;
          for (; i.length > 0 && i[i.length - 1].depth > f;) i.pop();
          if ("" === l) {
            (r.push(""), (s = f));
            continue;
          }
          if (l.startsWith("//")) {
            (r.push(e), (s = f));
            continue;
          }
          if (/^protocol\s+\w+/.test(l)) {
            let t = e.match(/^(\s*)/)?.[1] ?? "";
            if ((r.push(`${t}// protocol (skipped)`), u > 0)) {
              let e = u - c;
              for (; e > 0 && o < n.length;) {
                let t = n[o++],
                  r = (t.match(/\{/g) ?? []).length;
                e += r - (t.match(/\}/g) ?? []).length;
              }
            }
            s = f;
            continue;
          }
          if (/^enum\s+\w+/.test(l) && u > 0) {
            let t = e.match(/^(\s*)/)?.[1] ?? "",
              i = l.match(/^enum\s+(\w+)(?::\s*\w+)?\s*\{/),
              a = i?.[1] ?? "Unknown",
              d = [],
              h = u - c;
            for (; h > 0 && o < n.length;) {
              let e = n[o++].trim();
              if (
                ((h += (e.match(/\{/g) ?? []).length - (e.match(/\}/g) ?? []).length), e.startsWith("case "))
              )
                for (let t of e.slice(5).trim().split(",")) {
                  let e = t.trim(),
                    n = e.match(/^(\w+)\s*=\s*"([^"]+)"/);
                  n ? d.push([n[1], n[2]]) : /^\w+$/.test(e) && d.push([e, e]);
                }
            }
            let p = d.map(([e, t]) => `${e}: "${t}"`).join(", ");
            (r.push(`${t}const ${a} = Object.freeze({ ${p} });`), (s = f));
            continue;
          }
          let d = e;
          if (/^\s*struct\s+/.test(d)) {
            ((d = d.replace(/\bstruct\b/, "class")),
              u > 0 && i.push({ type: "class", depth: s + u }),
              (s = f),
              r.push(d));
            continue;
          }
          if (/^\s*class\s+\w+/.test(l)) {
            if (d.match(/^(\s*class\s+\w+)(?::\s*[\w,\s]+)?(\s*\{)/)) {
              let e = d.match(/class\s+\w+\s*:\s*([\w,\s]+)\s*\{/)?.[1];
              if (e) {
                let n = e
                  .split(",")
                  .map((e) => e.trim())
                  .find((e) => t.has(e));
                d = n
                  ? d.replace(/class\s+(\w+)\s*:[\w,\s]+\{/, `class $1 extends ${n} {`)
                  : d.replace(/class\s+(\w+)\s*:[\w,\s]+\{/, "class $1 {");
              }
            }
            (u > 0 && i.push({ type: "class", depth: s + u }), (s = f), r.push(d));
            continue;
          }
          let h = "class" === a();
          if (/^\s*init\s*\(/.test(d)) {
            ((d = (d = d.replace(/\binit\s*\(([^)]*)\)/, (e, t) => {
              let n = rh(t);
              return `constructor(${n.join(", ")})`;
            })).replace(/\bself\./g, "this.")),
              r.push(d),
              (s = f));
            continue;
          }
          if (/^\s*(?:(?:override|static|public|private|internal|mutating|class|final)\s+)*func\s+/.test(l)) {
            ((d = (function (e, t) {
              let n = e.match(
                /^(\s*)(?:(?:override|static|public|private|internal|mutating|class|final)\s+)*func\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*[^{]*)?\{/,
              );
              if (!n) return e;
              let [, r, i, s] = n,
                a = rh(s);
              return t ? `${r}${i}(${a.join(", ")}) {` : `${r}function ${i}(${a.join(", ")}) {`;
            })(d, h)),
              (s = f),
              r.push(d));
            continue;
          }
          if (h && /^\s*(var|let)\s+\w+\s*:\s*[\w<>\[\]?,\s]+\s*$/.test(d)) {
            s = f;
            continue;
          }
          let p = d.match(/^(\s*)for\s+(\w+)\s+in\s+(.+?)\.\.\.(.+?)\s*\{/);
          if (p) {
            let [, e, t, n, i] = p;
            ((d = `${e}for (let ${t} = ${n.trim()}; ${t} <= ${i.trim()}; ${t}++) {`), (s = f), r.push(d));
            continue;
          }
          let m = d.match(/^(\s*)for\s+(\w+)\s+in\s+(.+?)\.\.<(.+?)\s*\{/);
          if (m) {
            let [, e, t, n, i] = m;
            ((d = `${e}for (let ${t} = ${n.trim()}; ${t} < ${i.trim()}; ${t}++) {`), (s = f), r.push(d));
            continue;
          }
          if (/^\s*for\s+\w+\s+in\s+\w+/.test(d)) {
            ((d = d.replace(/\bfor\s+(\w+)\s+in\s+(\w+)/, "for (const $1 of $2)")),
              (s = f),
              r.push(rp(d, t)));
            continue;
          }
          if (/^\s*switch\s+/.test(d)) {
            ((d = d.replace(/\bswitch\s+(.+)\s*\{/, "switch ($1) {")), (s = f), r.push(d));
            continue;
          }
          if (/^\s*case\s+/.test(d) && !d.includes("let ") && !d.includes("where")) {
            let e = d.match(/^(\s*)case\s+(.+):\s*$/);
            if (e) {
              let [, t, n] = e,
                i = n.split(",").map((e) => e.trim());
              ((d = (d =
                i.length > 1
                  ? i.map((e, n) => (i.length, `${t}case ${e}:`)).join("\n")
                  : `${t}case ${n.trim()}:`).replace(/case\s+\.([\w]+)/g, 'case "$1"')),
                (s = f),
                r.push(d));
              continue;
            }
          }
          if (/^\s*if\s+let\s+/.test(d)) {
            let e = d.match(/^(\s*)if\s+let\s+(\w+)\s*=\s*(.+?)\s*\{/);
            if (e) {
              let [, t, n, i] = e;
              ((d = `${t}if (${i.trim()} != null) { const ${n} = ${i.trim()};`), (s = f), r.push(d));
              continue;
            }
          }
          if (/^\s*guard\s+let\s+/.test(d)) {
            let e = d.match(/^(\s*)guard\s+let\s+(\w+)\s*=\s*(.+?)\s+else\s*\{/);
            if (e) {
              let [, t, n, i] = e;
              ((d = `${t}if (${i.trim()} == null) {`), (s = f), r.push(d), r.push(`${t}  // guard failed`));
              continue;
            }
          }
          ((d = rp(d, t)), r.push(d), (s = f));
        }
        return (r.push('\nconsole.log(__output.join(""))'), r.join("\n"));
      })(e),
      n = console.log,
      r = [];
    console.log = (...e) => r.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = n;
    }
    return { stdout: r.join("\n"), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function rg(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1,
          s = !1;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), s && r <= 0 && ((i = !1), (r = 0)));
          } else if (
            /^(?:(?:override|static|public|private|internal|mutating|class|final)\s+)*func\s+/.test(t) ||
            /^(?:class|struct|enum|protocol)\s+/.test(t)
          ) {
            ((i = !0), (s = !1), n.push(e));
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), s && r <= 0 && ((i = !1), (r = 0)));
          }
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await rm(t),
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
let rb = !1;
async function ry() {
  rb = !0;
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
function rv(e) {
  return e
    .split("\n")
    .map((e) => {
      let t = !1;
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
function rx(e) {
  let t = [],
    n = 0,
    r = !1,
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
function r$(e, t, n, r) {
  let i = 1,
    s = !1,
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
function r_(e, t) {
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
function rE(e) {
  if (!e.startsWith('"')) return e;
  let t = e.slice(1, -1),
    n = "",
    r = 0,
    i = !1;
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
      i = !0;
      let e = r$(t, r + 1, "{", "}");
      ((n += "${" + rk(t.slice(r + 2, e)) + "}"), (r = e + 1));
    } else ((n += e), r++);
  }
  return i ? "`" + n + "`" : e;
}
function rS(e, t) {
  if ("_" === (e = e.trim())) return { test: "true", bindings: [] };
  if ("true" === e) return { test: `${t} === true`, bindings: [] };
  if ("false" === e) return { test: `${t} === false`, bindings: [] };
  if ("nil" === e) return { test: `${t} === null`, bindings: [] };
  if (/^:[a-zA-Z_][a-zA-Z0-9_?!]*$/.test(e)) {
    let n = e.slice(1);
    return { test: `${t} === ${JSON.stringify(n)}`, bindings: [] };
  }
  if (/^-?\d+$/.test(e) || /^-?\d+\.\d+$/.test(e) || (e.startsWith('"') && e.endsWith('"')))
    return { test: `${t} === ${e}`, bindings: [] };
  if ("[]" === e) return { test: `Array.isArray(${t}) && !${t}.__tuple && ${t}.length === 0`, bindings: [] };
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
      let s = rS(n[e].trim(), `${t}[${e}]`);
      ("true" !== s.test && r.push(s.test), i.push(...s.bindings));
    }
    return { test: r.join(" && "), bindings: i };
  }
  if (e.startsWith("{") && e.endsWith("}")) {
    let n = rx(e.slice(1, -1)),
      r = [`Array.isArray(${t}) && ${t}.__tuple && ${t}.length === ${n.length}`],
      i = [];
    for (let e = 0; e < n.length; e++) {
      let s = rS(n[e].trim(), `${t}[${e}]`);
      ("true" !== s.test && r.push(s.test), i.push(...s.bindings));
    }
    return { test: r.join(" && "), bindings: i };
  }
  return /^[a-z_][a-zA-Z0-9_]*$/.test(e)
    ? { test: "true", bindings: [`const ${e} = ${t};`] }
    : { test: `${t} === ${rk(e)}`, bindings: [] };
}
function rk(e) {
  if (!(e = e.trim())) return "";
  if (
    (function (e) {
      let t = 0,
        n = !1;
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
          else if ("|" === i && ">" === e[r + 1] && 0 === t) return !0;
        }
      }
      return !1;
    })(e)
  )
    return (function (e) {
      let t = [],
        n = 0,
        r = !1,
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
          s = i.replace(/&(\d+)/g, (e, t) => `__a${t}`),
          a = new Set();
        i.replace(/&(\d+)/g, (e, t) => (a.add(t), ""));
        let o = Array.from(
          { length: a.size > 0 ? Math.max(...[...a].map(Number)) : 1 },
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
          a = Array.from({ length: parseInt(i.slice(s + 1)) }, (e, t) => `__c${t}`).join(", "),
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
function rL(e) {
  let t = 0,
    n = !1;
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
function rC(e) {
  let t = 0,
    n = !1;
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
      else if ("+" === i && "+" === e[r + 1] && 0 === t) return !0;
    }
  }
  return !1;
}
function rN(e) {
  let t = [],
    n = 0,
    r = !1,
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
  return (i.trim() && t.push(i.trim()), t.map((e) => rk(e)).reduce((e, t) => `${e}.concat(${t})`));
}
function rR(e) {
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
        i.replace(/&(\d+)/g, (e, t) => (s.add(t), ""));
        let a = Array.from(
            { length: s.size > 0 ? Math.max(...[...s].map(Number)) : 1 },
            (e, t) => `__a${t + 1}`,
          ).join(", "),
          o = i.replace(/&(\d+)/g, (e, t) => `__a${t}`);
        ((t += `function(${a}) { return ${rk(o)}; }`), (n = r + 1));
        continue;
      }
      let r = n + 1;
      for (; r < e.length && /[a-zA-Z0-9_.?!\/]/.test(e[r]);) r++;
      let i = e.slice(n + 1, r),
        s = i.lastIndexOf("/");
      if (-1 !== s) {
        let e = i.slice(0, s),
          a = Array.from({ length: parseInt(i.slice(s + 1)) }, (e, t) => `__c${t}`).join(", "),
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
function rI(e, t) {
  let n = 0,
    r = !1,
    i = t + 3;
  for (; i < e.length - 2;) {
    let t = e[i];
    if ('"' === t && !r) {
      ((r = !0), i++);
      continue;
    }
    if ('"' === t && r) {
      ((r = !1), i++);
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
function rM(e, t) {
  let n = [];
  for (let r of (n.push(`(() => { const __s = ${rk(e)};`), t)) {
    let { test: e, bindings: t } = rS(r.pat, "__s"),
      i = t.join(" "),
      s = rk(r.body.trim());
    "true" === e ? n.push(`  { ${i} return ${s}; }`) : n.push(`  if (${e}) { ${i} return ${s}; }`);
  }
  return (n.push('  throw new Error("no case match"); })()'), n.join("\n"));
}
function rA(e) {
  let t = ["(() => {"];
  for (let n of e)
    "true" === n.cond
      ? t.push(`  return ${rk(n.body)};`)
      : t.push(`  if (${rk(n.cond)}) return ${rk(n.body)};`);
  return (t.push('  throw new Error("no cond match"); })()'), t.join("\n"));
}
function rT(e, t) {
  let n = rx(e),
    r = [],
    i = [];
  for (let e of n) {
    let t = e.trim(),
      n = t.match(/^(\w+)\s*<-\s*(.+)$/);
    n ? r.push({ variable: n[1], source: n[2] }) : i.push(t);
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
function rD(e, t) {
  let n = [],
    r = 0,
    i = e[t].trim();
  if (!(/ do$/.test(i) || i.endsWith(" do"))) return { bodyLines: [], next: t + 1 };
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
  return { bodyLines: n, next: s };
}
function rX(e) {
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
function rj(e) {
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
        l = rj(i),
        c = a.length > 0 ? rj(a) : "";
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
function rO(e, t) {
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
      n.push({ pat: e, body: r });
    }
    r++;
  }
  return n;
}
function rB(e, t) {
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
    (-1 !== i && n.push({ cond: t.slice(0, i).trim(), body: t.slice(i + 4).trim() }), r++);
  }
  return n;
}
function rP(e, t) {
  let n = [],
    r = [],
    i = 1,
    s = !1,
    a = t + 1;
  for (; a < e.length;) {
    let t = e[a].trim();
    if (((/ do$/.test(t) || "do" === t) && i++, ("end" === t || t.startsWith("end ")) && 0 == --i)) {
      a++;
      break;
    }
    if (1 === i && "else" === t) {
      ((s = !0), a++);
      continue;
    }
    (s ? r.push(e[a]) : n.push(e[a]), a++);
  }
  return { thenLines: n, elseLines: r, afterEnd: a };
}
function rz(e, t) {
  let n = 0;
  for (let r = t; r < e.length; r++) {
    let t = e[r].trim();
    if (((/ do$/.test(t) || "do" === t) && n++, ("end" === t || t.startsWith("end ")) && 0 == --n))
      return r + 1;
  }
  return e.length;
}
let rU = 0;
async function rW(e) {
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
            if (!n) return { code: "// unhandled defmodule", next: t + 1 };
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
              let e = a[u].trim(),
                t = e.match(/^def\s+(\w+)\s*\(([^)]*)\)\s+do$/);
              if (t) {
                let [, e, n] = t,
                  { bodyLines: r, next: i } = rD(a, u),
                  s = rj(r);
                (o.has(e) || (o.set(e, []), l.push(e)),
                  o.get(e).push({ params: n, body: s, isInline: !1 }),
                  (u = i));
                continue;
              }
              let n = e.match(/^def\s+(\w+)\s*\(([^)]*)\),\s*do:\s*(.+)$/);
              if (n) {
                let [, e, t, r] = n;
                (o.has(e) || (o.set(e, []), l.push(e)),
                  o.get(e).push({ params: t, body: `return ${rk(r)};`, isInline: !0 }),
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
                  { length: ((d = t), Math.max(...d.map((e) => rx(e.params).length))) },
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
    return { stdout: Function(t + "\nreturn __output.join('');")(), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function rF(e, t) {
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
              ((/ do$/.test(i) || "do" === i) && e++,
                ("end" === i || i.startsWith("end ")) && e--,
                n.push(t[r]),
                r++);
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
let rH = !1;
async function rV() {
  rH = !0;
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
function rq(e) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ("s" === e[n] && '"' === e[n + 1]) {
      n += 2;
      let r = "";
      for (; n < e.length && '"' !== e[n];)
        if ("\\" === e[n] && n + 1 < e.length) ((r += e[n] + e[n + 1]), (n += 2));
        else if ("$" === e[n])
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
        else r += e[n++];
      (n++, (t += "`" + r + "`"));
    } else if ('"' === e[n]) {
      for (t += e[n++]; n < e.length && '"' !== e[n];)
        "\\" === e[n] && n + 1 < e.length ? ((t += e[n] + e[n + 1]), (n += 2)) : (t += e[n++]);
      ((t += e[n] ?? ""), n < e.length && n++);
    } else t += e[n++];
  return t;
}
function rZ(e) {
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
function rY(e, t = [], n = new Set()) {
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
      )).replace(/\.tail\b/g, ".slice(1)")).replace(/\.toList\b/g, "")).replace(
        /\.mkString\(/g,
        ".join(",
      )).replace(/\bNone\b/g, "null")).replace(/\bNil\b/g, "[]")).replace(
        /\.getOrElse\(([^)]+)\)/g,
        " ?? $1",
      )).replace(/\.reverse(?!\s*\()/g, ".split('').reverse().join('')")).replace(/\._1\b/g, "[0]")).replace(
        /\._2\b/g,
        "[1]",
      )).replace(/\._3\b/g, "[2]")).replace(RegExp("(?<![=!<>])==(?!=)", "g"), "===")).replace(
        /!=(?!=)/g,
        "!==",
      )),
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
async function rK(e) {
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
          i = [],
          s = new Set(),
          a = 0,
          o = !1,
          l = "__m",
          u = () => (i.length ? i[i.length - 1].type : "top"),
          c = () => (i.length ? i[i.length - 1].fields : []),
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
                      .map((e) => e.trim())
                      .map((e) => `${t} === ${e}`)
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
              (r.push(`${t}}`), (o = !1), (a = m));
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
              h > 0 ? i.push({ type: "class", depth: a + h, fields: s, name: t }) : r.push(`${o}}`),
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
                .map((e) => e.trim())
                .filter((e) => !s.has(e));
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
            (i.push({ type: "class", depth: a + h, fields: l, name: t }), (a = m));
            continue;
          }
          let w = d.match(/^object\s+(\w+)\s*\{/);
          if (w) {
            let [, t] = w,
              n = e.match(/^(\s*)/)?.[1] ?? "";
            (r.push(`${n}const ${t} = {`),
              i.push({ type: "object", depth: a + h, fields: [], name: t }),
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
                (o = !0),
                (l = "__m"),
                (a = m));
              continue;
            }
            let f = rY(c, L, t);
            (/^if\s*\(/.test(f) &&
              (f = (function e(t) {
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
      n = [],
      r = console.log;
    console.log = (...e) => n.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return { stdout: n.join("\n"), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function rJ(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1,
          s = !1,
          a = !1;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), s && r <= 0 && ((i = !1), (r = 0)));
          } else {
            if (a) {
              if ("" === t) continue;
              (n.push(e), (a = !1), (i = !1));
              continue;
            }
            if (
              /^(?:(?:override|final|protected|private|abstract|sealed)\s+)*def\s+/.test(t) ||
              /^(?:case\s+class|class|object|trait)\s+/.test(t)
            ) {
              ((i = !0), (s = !1), n.push(e));
              let t = (e.match(/\{/g) ?? []).length;
              if (
                ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = !0), r <= 0 && !s && /=\s*$/.test(e))
              ) {
                ((i = !1), (r = 0), (a = !0));
                continue;
              }
              r <= 0 && (s || 0 === t) && ((i = !1), (r = 0));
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
let rQ = !1;
async function r0() {
  rQ = !0;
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
function r2(e) {
  return e.length - e.trimStart().length;
}
let r6 = { fst: 1, snd: 1 };
function r8(e) {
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
function r4(e, t) {
  let n = 0,
    r = !1;
  for (let i = 0; i <= e.length - t.length; i++) {
    if (!r && '"' === e[i]) {
      r = !0;
      continue;
    }
    if (r) {
      "\\" === e[i] ? i++ : '"' === e[i] && (r = !1);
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
function r3(e, t) {
  let n = RegExp(`\\b${t}\\b`),
    r = 0,
    i = !1;
  for (let s = 0; s <= e.length - t.length; s++) {
    if (!i && '"' === e[s]) {
      i = !0;
      continue;
    }
    if (i) {
      "\\" === e[s] ? s++ : '"' === e[s] && (i = !1);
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
function r9(e, t, n) {
  let r = e.match(/^(\w+)(?:\s+of\s+(.+))?$/);
  if (!r) return;
  let i = r[1];
  (r[2] ? (r[2].includes("*") ? t.set(i, 1) : t.set(i, 0)) : t.set(i, -1), n.add(i));
}
function r7(e) {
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
function ie(e, t, n) {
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
        .map((e) => e.trim())
        .join(", ") +
      "]"
    : s.split(/\s+/).join(", ");
  let l = ir(a, t, n);
  return `(${r}) => ${l}`;
}
function it(e, t, n) {
  if (!(e = e.trim())) return e;
  if (/^(?:\()?fun\s+/.test(e)) return ie(e, t, n);
  if (/^if\s+/.test(e))
    return (function e(t, n, r) {
      let i = t.trim();
      if (!i.startsWith("if ")) return t;
      let s = i.slice(3),
        a = r3(s, "then");
      if (-1 === a) return t;
      let o = ir(s.slice(0, a).trim(), n, r),
        l = r3((s = s.slice(a + 4).trim()), "elif"),
        u = r3(s, "else");
      if (-1 !== l && (-1 === u || l < u)) {
        let t = ir(s.slice(0, l).trim(), n, r),
          i = e("if " + s.slice(l + 4).trim(), n, r);
        return `(${o}) ? ${t} : ${i}`;
      }
      if (-1 !== u) {
        let e = ir(s.slice(0, u).trim(), n, r),
          t = ir(s.slice(u + 4).trim(), n, r);
        return `(${o}) ? ${e} : ${t}`;
      }
      return t;
    })(e, t, n);
  if (/^match\s+/.test(e)) {
    var r = e;
    let i = r.trim().match(/^match\s+(.+?)\s+with\s+(\|.*)$/s);
    if (!i) return r;
    let s = ir(i[1].trim(), t, n),
      a = (function (e) {
        let t = [],
          n = e.split(/\|(?=\s*[\w_(])/).filter((e) => e.trim()),
          r = [];
        for (let e of n) {
          let n = e.trim(),
            i = n.indexOf("->");
          if (-1 === i) r.push(n.trim());
          else {
            let e = n.slice(0, i).trim(),
              s = n.slice(i + 2).trim(),
              a = [...r, e].join(" | ");
            ((r = []), t.push({ pattern: a, body: s }));
          }
        }
        return t;
      })(i[2].trim());
    if (!a.length) return r;
    let o = a
      .map((e) =>
        (function (e, t, n, r, i) {
          let s = ir(t, r, i);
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
          .map((e) => it(e.trim(), t, n))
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
            .map((e) => {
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
            .map((e) => it(e.trim(), t, n))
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
    let e = it(s.slice(1).join(" "), t, n);
    return `{tag: "${a}", value: ${e}}`;
  }
  if (void 0 !== r5[a] && s.length > 1) {
    let e = a;
    for (let r = 1; r < s.length; r++) e += "(" + it(s[r], t, n) + ")";
    return e;
  }
  let o = r6[a];
  if (void 0 !== o && s.length > 1) {
    let e = a;
    for (let r = 1; r <= Math.min(o, s.length - 1); r++) e += "(" + it(s[r], t, n) + ")";
    return e;
  }
  let l = t.get(a);
  if (void 0 !== l && s.length > 1) {
    let e = a;
    for (let r of s.slice(1, 1 + l)) e += "(" + it(r, t, n) + ")";
    for (let r of s.slice(1 + l)) e += "(" + it(r, t, n) + ")";
    return e;
  }
  return s.length > 1
    ? s
        .map((e) =>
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
function ir(e, t, n) {
  return -1 !== r4((e = e.trim()), "|>")
    ? (function (e, t, n) {
        let r = [],
          i = "",
          s = 0,
          a = !1;
        for (let t = 0; t < e.length; t++) {
          if (!a && '"' === e[t]) {
            ((a = !0), (i += e[t]));
            continue;
          }
          if (a) {
            ("\\" === e[t] && (i += e[t++]), (i += e[t]), '"' === e[t] && (a = !1));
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
            if (void 0 !== r5[i] || (void 0 !== t.get(i) && r.length > 1)) {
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
async function ii(e) {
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
                (r && t.set(r, { cases: i }), (r = a[1]), (i = new Map()));
                let s = e.slice(a[0].length).trim();
                if (s.startsWith("|") || s.match(/^\w/)) {
                  if (s.includes("{")) {
                    ((r = null), (i = new Map()));
                    continue;
                  }
                  let e = s
                    .split("|")
                    .map((e) => e.trim())
                    .filter(Boolean);
                  for (let t of e) r9(t, i, n);
                  e.length > 0 && (t.set(r, { cases: i }), (r = null));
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
                (t.set(r, { cases: i }), (r = null), (i = new Map()));
            }
            return (r && t.set(r, { cases: i }), { duTypes: t, duConstructors: n });
          })(t),
          s = r7(
            t.map((e) =>
              (function (e, t, n) {
                let r = "",
                  i = 0;
                for (; i < e.length;)
                  if ("$" === e[i] && '"' === e[i + 1]) {
                    for (i += 2, r += "`"; i < e.length && '"' !== e[i];)
                      if ("\\" === e[i]) ((r += e[i] + (e[i + 1] ?? "")), (i += 2));
                      else if ("{" === e[i])
                        if ("{" === e[i + 1]) ((r += "{"), (i += 2));
                        else {
                          i++;
                          let s = 1,
                            a = "";
                          for (; i < e.length && s > 0;)
                            ("{" === e[i]
                              ? (s++, (a += e[i]))
                              : "}" === e[i]
                                ? --s > 0 && (a += e[i])
                                : (a += e[i]),
                              i++);
                          r += "${" + ir(a.trim(), t, n) + "}";
                        }
                      else r += e[i++];
                    (i++, (r += "`"));
                  } else if ('"' === e[i])
                    for (r += e[i++]; i < e.length;)
                      if ("\\" === e[i] && i + 1 < e.length) ((r += e[i] + e[i + 1]), (i += 2));
                      else if ('"' === e[i]) {
                        r += e[i++];
                        break;
                      } else r += e[i++];
                  else r += e[i++];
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
              (!(function (e, t, n) {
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
                  let e = a[1].split(",").map((e) => e.trim()),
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
                    let e = n[1].split(",").map((e) => e.trim());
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
      n = [],
      r = console.log;
    console.log = (...e) => n.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return { stdout: n.join("\n"), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function is(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = r7(e.split("\n")),
          n = [],
          r = !1;
        for (let e of t) {
          let t = e.trim();
          if (!t || t.startsWith("//")) {
            r = !1;
            continue;
          }
          if (/^type\s+\w+/.test(t)) {
            (n.push(e), (r = !0));
            continue;
          }
          if (r)
            if (t.startsWith("|")) {
              n.push(e);
              continue;
            } else r = !1;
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
    n.push({ name: r.name, passed: s === r.expected, actual: s, expected: r.expected });
  }
  return n;
}
let ia = !1;
async function io() {
  ia = !0;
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
function iu(e) {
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
  return (t = (t = (t = t.replace(/\bnot\s+/g, "!")).replace(/\band\b/g, "&&")).replace(
    /\bor\b/g,
    "||",
  )).replace(/\bnil\b/g, "null");
}
function ic(e) {
  return e.replace(/#(\w+)/g, "$1.length").replace(/#\(([^)]+)\)/g, "($1).length");
}
function id(e) {
  return e.replace(/\bprint\s*\(/g, "__luaPrint(");
}
function ih(e) {
  let t = e.trim();
  return "..." === t ? "...args" : t.endsWith(", ...") ? t.slice(0, -4) + "...args" : t;
}
function ip(e) {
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
      ((t += (function e(t) {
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
                .map((t) => {
                  let n = t.match(/^(\w+)\s*=\s*(.+)$/);
                  return n ? n[1] + ": " + e(n[2].trim()) : t;
                })
                .join(", ") +
              "}"
          : "[" + i.map((t) => e(t)).join(", ") + "]";
      })(e.slice(n, i))),
        (n = i));
      continue;
    }
    t += e[n++];
  }
  return t;
}
function im(e) {
  return e.replace(/\{\s*\.\.\.\s*\}/g, "[...args]");
}
async function ig(e) {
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
                let n = !1,
                  r = !1;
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
            ((t = id((t = ic((t = iu((t = ip((t = im(t)))))))))),
              n.push(a + "let " + e + " = " + t + ";" + l));
            continue;
          }
          let k = o.match(/^local\s+(\w+)\s*$/);
          if (k) {
            n.push(a + "let " + k[1] + " = null;" + l);
            continue;
          }
          let L = o.match(/^local\s+(\w+(?:\s*,\s*\w+)+)\s*=\s*(.+)$/);
          if (L) {
            let e = L[1].split(",").map((e) => e.trim()),
              t = iu(L[2]),
              r = (t = id((t = ic(t)))).split(",").map((e) => e.trim());
            for (let t = 0; t < e.length; t++) n.push(a + "let " + e[t] + " = " + (r[t] || "null") + ";");
            continue;
          }
          let C = o;
          if (
            ((C = id((C = ic((C = iu((C = ip((C = im(C)))))))))).match(
              /^(\w+(?:\.\w+)*(?:\[.+?\])?)\s*=\s*(.+)$/,
            ) &&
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
      n = [],
      r = console.log;
    console.log = (...e) => n.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return { stdout: n.join("\n"), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function ib(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = !1,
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
            ("do" === o ? r++ : (r += e), "end" === o && --r <= 0 && ((i = !1), (r = 0)));
          } else {
            if (/^(?:local\s+)?function\s+/.test(o) || /^function\s+\w+\.\w+/.test(o)) {
              ((i = !0), (r = 1), n.push(a));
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
let iy = !1;
async function iw() {
  iy = !0;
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
function ix(e) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ('"' === e[n]) {
      n++;
      let r = "",
        i = !1;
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
        } else if ("$" === e[n])
          if (((i = !0), ++n < e.length && "{" === e[n])) {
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
        else "`" === e[n] ? ((r += "\\`"), n++) : (r += e[n++]);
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
function i$(e) {
  return e.startsWith("$") || e.startsWith("@") || e.startsWith("%") ? e.slice(1) : e;
}
function i_(e) {
  return ((e = e.trim()), /^["']/.test(e) || /^\d+$/.test(e)) ? e : /^\$/.test(e) ? e.slice(1) : `"${e}"`;
}
function iE(e) {
  var t;
  return "" === (e = e.trim())
    ? e
    : ((e = iS(
        (e = (e = (e = e.replace(/chomp\s*\(\s*\$(\w+)\s*\)/g, "$1 = $1.replace(/\\n$/, '')")).replace(
          /\blength\s*\(\s*\$(\w+)\s*\)/g,
          "$1.length",
        )).replace(/\blength\s*\(\s*("[^"]*")\s*\)/g, "$1.length")),
        "substr",
        (e) => {
          let t = ik(e);
          return `__substr(${t.map((e) => iE(e)).join(", ")})`;
        },
      )),
      (e = iS(e, "uc", (e) => `__uc(${iE(e)})`)),
      (e = iS(e, "lc", (e) => `__lc(${iE(e)})`)),
      (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = (e = iS(e, "join", (e) => {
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
      )).replace(/\bscalar\s*\(\s*@(\w+)\s*\)/g, "$1.length")).replace(
        /\$#(\w+)\s*\+\s*1/g,
        "$1.length",
      )).replace(/\$#(\w+)/g, "($1.length - 1)")).replace(/\bkeys\s+%(\w+)/g, "__keys($1)")).replace(
        /\bvalues\s+%(\w+)/g,
        "__values($1)",
      )).replace(/\bexists\s+\$(\w+)\{([^}]+)\}/g, (e, t, n) => `__exists(${t}, ${i_(n)})`)).replace(
        /\bdefined\s*\(\s*\$(\w+)\s*\)/g,
        "($1 !== undefined && $1 !== null)",
      )),
      (e = (e = iS(e, "abs", (e) => `__abs(${iE(e)})`)).replace(
        /\bint\s*\(\s*([^)]+)\s*\)/g,
        (e, t) => `__int(${iE(t)})`,
      )),
      (e = iS(e, "sqrt", (e) => `__sqrt(${iE(e)})`)),
      (e = iS(e, "chr", (e) => `__chr(${iE(e)})`)),
      (e = (e = iS(e, "ord", (e) => `__ord(${iE(e)})`)).replace(/\bindex\s*\(([^)]+)\)/g, (e, t) => {
        let n = ik(t);
        return `__index(${n.map((e) => iE(e)).join(", ")})`;
      })),
      (e = (e = (e = (e = (e = (t = e =
        (e = (e = (e = (e = (e = (e = (e = iS(e, "sprintf", (e) => {
          let t = ik(e);
          return `__sprintf(${t.map((e) => iE(e)).join(", ")})`;
        })).replace(/\bgrep\s*\{\s*(.+?)\s*\}\s*@(\w+)/g, (e, t, n) => {
          let r = iE(t.replace(/\$_/g, "__item"));
          return `__grep((__item) => ${r}, ${n})`;
        })).replace(/\bmap\s*\{\s*(.+?)\s*\}\s*@(\w+)/g, (e, t, n) => {
          let r = iE(t.replace(/\$_/g, "__item"));
          return `__map((__item) => ${r}, ${n})`;
        })).replace(/\$(\w+)\{([^}]+)\}/g, (e, t, n) => `${t}[${i_(n)}]`)).replace(
          /\$(\w+)\[([^\]]+)\]/g,
          (e, t, n) => `${t}[${iE(n)}]`,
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
function iS(e, t, n) {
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
function ik(e) {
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
async function iL(e) {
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
            if (
              (t.trimEnd().replace(/;\s*$/, ""),
              (t.match(/\(/g) ?? []).length > (t.match(/\)/g) ?? []).length)
            )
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
      n = [],
      r = console.log;
    console.log = (...e) => n.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = r;
    }
    return { stdout: n.join("\n"), stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function iC(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = !1,
          i = 0;
        for (let e of t) {
          let t = e.trim();
          r
            ? (n.push(e),
              (i += (e.match(/\{/g) ?? []).length),
              (i -= (e.match(/\}/g) ?? []).length) <= 0 && ((r = !1), (i = 0)))
            : /^sub\s+\w+/.test(t) &&
              ((r = !0),
              (i = 0),
              n.push(e),
              (i += (e.match(/\{/g) ?? []).length),
              (i -= (e.match(/\}/g) ?? []).length) <= 0 &&
                e.includes("{") &&
                e.includes("}") &&
                ((r = !1), (i = 0)));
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
let iN = !1;
async function iR() {
  iN = !0;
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
function iM(e, t, n) {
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
  if (-1 === o) return { params: [], body: r.trim(), hasIn: !1 };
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
        } else if (":" === e || "->" === e)
          for (r++; r < n.length && "(" !== n[r] && !/^[a-z_]\w*$/i.test(n[r]);) r++;
        else (/^[a-z_]\w*$/.test(e) && t.push(e), r++);
      }
      return t;
    })(l),
    f = iD(u);
  return -1 !== f
    ? { params: c, body: u.slice(0, f).trim(), hasIn: !0, inExpr: u.slice(f + 2).trim() }
    : ((e.__lastParsedEnd = a), { params: c, body: u, hasIn: !1 });
}
function iA(e) {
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
      return !0;
  return !1;
}
function iT(e) {
  let t = 0,
    n = !1;
  for (let r = 0; r < e.length; r++) {
    if (n) {
      if ("\\" === e[r]) {
        r++;
        continue;
      }
      '"' === e[r] && (n = !1);
      continue;
    }
    if ('"' === e[r]) {
      n = !0;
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
function iD(e) {
  let t = 0,
    n = !1;
  for (let r = 0; r < e.length; r++) {
    if (n) {
      if ("\\" === e[r]) {
        r++;
        continue;
      }
      '"' === e[r] && (n = !1);
      continue;
    }
    if ('"' === e[r]) {
      n = !0;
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
function iX(e, t, n) {
  let r = e.__lastParsedEnd;
  if (void 0 !== r) return (delete e.__lastParsedEnd, r);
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
function ij(e) {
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
    return -1 === i ? null : { cond: n, then_: r.slice(0, i).trim(), else_: r.slice(i + 4).trim() };
  })(e);
  if (t) {
    let e = ij(t.cond),
      n = ij(t.then_),
      r = ij(t.else_);
    return `(${e} ? ${n} : ${r})`;
  }
  let n = (function (e) {
    if (!/^if\s/.test(e)) return null;
    let t = iO(e, "then");
    return -1 === t ? null : { cond: e.slice(3, t).trim(), then_: e.slice(t + 4).trim() };
  })(e);
  if (n) {
    let e = ij(n.cond),
      t = ij(n.then_);
    return `(${e} ? ${t} : undefined)`;
  }
  let r = (function (e) {
    var t, n;
    if (
      0 !=
      ((n = "match"), (t = e).startsWith(n) && (t.length === n.length || /\s/.test(t[n.length])) ? 0 : -1)
    )
      return null;
    let r = iO(e, "with");
    if (-1 === r) return null;
    let i = e.slice(5, r).trim(),
      s = iB(e.slice(r + 4).trim());
    return 0 === s.length ? null : { scrutinee: i, cases: s };
  })(e);
  if (r) {
    let e;
    return ((e = ij((a = r).scrutinee)), `((__m) => { ${iP("__m", a.cases)} })(${e})`);
  }
  let i = e.match(/^fun\s+([\w\s]+)\s*->\s*([\s\S]+)$/);
  if (i) {
    let e = i[1].trim().split(/\s+/),
      t = ij(i[2]);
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
      params: u.slice(1).filter((e) => ":" !== e && !/^[A-Z]/.test(e)),
      value: o,
      inExpr: l,
    };
  })(e);
  if (s) {
    var a,
      o,
      l = s;
    if (0 === l.params.length)
      return `(function() { let ${l.name} = ${ij(l.value)}; return ${ij(l.inExpr)}; })()`;
    let e = (l.isRec, "function");
    return `(function() { ${e} ${l.name}(${l.params.join(", ")}) { return ${ij(l.value)}; } return ${ij(l.inExpr)}; })()`;
  }
  if (
    (function (e) {
      let t = 0,
        n = !1;
      for (let r = 0; r < e.length; r++) {
        if (n) {
          if ("\\" === e[r]) {
            r++;
            continue;
          }
          '"' === e[r] && (n = !1);
          continue;
        }
        if ('"' === e[r]) {
          n = !0;
          continue;
        }
        if (
          ("(" === e[r] || "[" === e[r] ? t++ : (")" === e[r] || "]" === e[r]) && t--,
          0 === t && ";" === e[r])
        )
          return !0;
      }
      return !1;
    })(e)
  ) {
    let t = iU(e, ";")
      .map((e) => e.trim())
      .filter(Boolean);
    if (t.length > 1) {
      let e = t.slice(0, -1).map((e) => ij(e) + ";"),
        n = ij(t[t.length - 1]);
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
    let t = (function (e) {
      let t = 0,
        n = !1,
        r = -1,
        i = -1,
        s = "";
      for (let a = e.length - 1; a >= 0; a--) {
        let o = e[a];
        if ('"' === o && !n) {
          n = !0;
          continue;
        }
        if ('"' === o && n) {
          n = !1;
          continue;
        }
        if (
          !n &&
          (")" === o || "]" === o ? t++ : ("(" === o || "[" === o) && t--,
          0 === t && ("+" === o || "-" === o) && a > 0)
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
      let e = ij(t[0]);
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
      .map((e) => e.trim())
      .filter(Boolean);
    return `[${n.map(ij).join(", ")}]`;
  }
  if (e.startsWith("(") && e.endsWith(")")) {
    let t = e.slice(1, -1).trim(),
      n = (function (e) {
        let t = [],
          n = 0,
          r = "",
          i = !1;
        for (let s = 0; s < e.length; s++) {
          if (i) {
            if ("\\" === e[s]) {
              ((r += e[s] + e[s + 1]), s++);
              continue;
            }
            ('"' === e[s] && (i = !1), (r += e[s]));
            continue;
          }
          if ('"' === e[s]) {
            ((i = !0), (r += e[s]));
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
  let c = (function (e) {
    let t = iW(e);
    if (t.length < 2) return null;
    let n = t[0],
      r = t.slice(1);
    if (/^[a-z_]\w*$/.test(n) || "Some" === n) {
      if ("Some" === n) return ij(r[0]);
      let e = r.map(ij);
      return `${n}(${e.join(", ")})`;
    }
    return null;
  })(e);
  return c || e;
}
function iO(e, t) {
  let n = 0,
    r = !1;
  for (let i = 0; i <= e.length - t.length; i++) {
    if (r) {
      if ("\\" === e[i]) {
        i++;
        continue;
      }
      '"' === e[i] && (r = !1);
      continue;
    }
    if ('"' === e[i]) {
      r = !0;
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
function iB(e) {
  let t = [];
  for (let n of (function (e) {
    let t = [],
      n = 0,
      r = "",
      i = !1;
    for (let s = 0; s < e.length; s++) {
      if (i) {
        if ("\\" === e[s]) {
          ((r += e[s] + e[s + 1]), s++);
          continue;
        }
        ('"' === e[s] && (i = !1), (r += e[s]));
        continue;
      }
      if ('"' === e[s]) {
        ((i = !0), (r += e[s]));
        continue;
      }
      if (
        ("(" === e[s] ? n++ : ")" === e[s] ? n-- : "[" === e[s] ? n++ : "]" === e[s] && n--,
        0 === n && "|" === e[s])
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
        n = !1;
      for (let r = 0; r < e.length - 1; r++) {
        if (n) {
          if ("\\" === e[r]) {
            r++;
            continue;
          }
          '"' === e[r] && (n = !1);
          continue;
        }
        if ('"' === e[r]) {
          n = !0;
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
      t.push({ pattern: s, guard: e, body: a }));
  }
  return t;
}
function iP(e, t) {
  let n = [];
  for (let r of t) {
    let t = r.pattern.trim(),
      i = ij(r.body);
    if ("_" === t) {
      n.push(`return ${i};`);
      continue;
    }
    if (/^[a-z_]\w*$/.test(t) && !["true", "false"].includes(t)) {
      r.guard
        ? n.push(
            `{ let ${t} = ${e}; if (${ij(r.guard.replace(RegExp(`\\b${t}\\b`, "g"), e))}) return ${i}; }`,
          )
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
        o = r.guard ? ` && (${ij(r.guard)})` : "";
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
          .map((e) => e.trim())
          .map((t, n) => `let ${t} = ${e}[${n}];`)
          .join(" "),
        s = r.guard ? `if (${ij(r.guard)})` : "";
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
      let s = r.guard ? ` && (${ij(r.guard)})` : "";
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
    let u = r.guard ? ` && (${ij(r.guard)})` : "";
    n.push(`if (${e} === ${ij(t)}${u}) return ${i};`);
  }
  return n.join(" ");
}
function iz(e, t) {
  let n = 0,
    r = !1;
  for (let i = 0; i < e.length; i++) {
    if (r) {
      if ("\\" === e[i]) {
        i++;
        continue;
      }
      '"' === e[i] && (r = !1);
      continue;
    }
    if ('"' === e[i]) {
      r = !0;
      continue;
    }
    if (
      ("(" === e[i] || "[" === e[i] ? n++ : (")" === e[i] || "]" === e[i]) && n--,
      0 === n && e.slice(i, i + t.length) === t)
    )
      if (/\w/.test(t[0])) {
        let n = i > 0 ? e[i - 1] : " ",
          r = i + t.length < e.length ? e[i + t.length] : " ";
        if (!/\w/.test(n) && !/\w/.test(r)) return !0;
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
        return !0;
      }
  }
  return !1;
}
function iU(e, t) {
  let n = [],
    r = 0,
    i = !1,
    s = "";
  for (let a = 0; a < e.length; a++) {
    if (i) {
      if ("\\" === e[a]) {
        ((s += e[a] + e[a + 1]), a++);
        continue;
      }
      ('"' === e[a] && (i = !1), (s += e[a]));
      continue;
    }
    if ('"' === e[a]) {
      ((i = !0), (s += e[a]));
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
function iW(e) {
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
function iF(e) {
  return /^(print_|Printf\.)/.test(e) || /^let\s+\(\)\s*=/.test(e) || /^ignore\s/.test(e);
}
async function iH(e) {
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
              for (t += e[n++]; n < e.length && '"' !== e[n];)
                ("\\" === e[n] && (t += e[n++]), (t += e[n++]));
              n < e.length && (t += e[n++]);
            } else t += e[n++];
          return t;
        })(e)).replace(/;;\s*/g, "\n")).split("\n"),
        n = [iI],
        r = 0;
      for (; r < t.length;) {
        let e = (function (e, t) {
          let n = e[t].trim();
          if ("" === n) return { output: "", nextIndex: t + 1 };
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
            return { output: null, nextIndex: n };
          }
          if (/^open\s+/.test(n) || /^module\s+/.test(n)) return { output: null, nextIndex: t + 1 };
          let r = n.match(/^let\s+rec\s+(\w+)\s*(.*)/);
          if (r)
            return (function (e, t, n, r) {
              var i;
              let { params: s, body: a } = iM(e, t, r);
              if (0 === s.length) {
                let r = ij(a);
                return { output: `let ${n} = ${r};`, nextIndex: iX(e, t, a) };
              }
              let o = ((i = a), ij(i)),
                l = iX(e, t, a);
              return { output: `function ${n}(${s.join(", ")}) { return ${o}; }`, nextIndex: l };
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
                    return { output: `(function() { let ${n} = ${e}; return ${t}; })()`, nextIndex: c };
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
                  return { output: `var ${n} = ${e};`, nextIndex: c };
                }
                let f = ((s = o), ij(s));
                return { output: `function ${n}(${a.join(", ")}) { return ${f}; }`, nextIndex: c };
              })(e, t, i[1], i[2])
            : { output: ij(n) + ";", nextIndex: t + 1 };
        })(t, r);
        (null !== e.output && n.push(e.output), (r = e.nextIndex));
      }
      // FIX(ocaml): the original never returned the collected output, so every program printed nothing.
      return (n.push('\nreturn __output.join("")'), n.join("\n"));
    })(e);
    return { stdout: Function(t)() ?? "", stderr: "", error: "" };
  } catch (t) {
    let e = t instanceof Error ? t.message : String(t);
    return { stdout: "", stderr: e, error: e };
  }
}
async function iV(e, t) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = !1,
          i = 0;
        for (let e = 0; e < t.length; e++) {
          let s = t[e],
            a = s.trim();
          if (r) {
            let e = s.length - s.trimStart().length;
            "" === a || e > i
              ? n.push(s)
              : ((r = !1),
                /^let\s+(rec\s+)?\w+/.test(a) &&
                  !iF(a) &&
                  ((r = !0), (i = s.length - s.trimStart().length), n.push(s)));
          } else
            /^let\s+(rec\s+)?\w+/.test(a) &&
              !iF(a) &&
              ((r = !0), (i = s.length - s.trimStart().length), n.push(s));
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
let iG = {
  rax: 0,
  rcx: 1,
  rdx: 2,
  rbx: 3,
  rsp: 4,
  rbp: 5,
  rsi: 6,
  rdi: 7,
  r8: 8,
  r9: 9,
  r10: 10,
  r11: 11,
  r12: 12,
  r13: 13,
  r14: 14,
  r15: 15,
};
let iq = {
  eax: 0,
  ecx: 1,
  edx: 2,
  ebx: 3,
  esp: 4,
  ebp: 5,
  esi: 6,
  edi: 7,
  r8d: 8,
  r9d: 9,
  r10d: 10,
  r11d: 11,
  r12d: 12,
  r13d: 13,
  r14d: 14,
  r15d: 15,
};
let iZ = {
  ax: 0,
  cx: 1,
  dx: 2,
  bx: 3,
  sp: 4,
  bp: 5,
  si: 6,
  di: 7,
  r8w: 8,
  r9w: 9,
  r10w: 10,
  r11w: 11,
  r12w: 12,
  r13w: 13,
  r14w: 14,
  r15w: 15,
};
let iY = {
  al: 0,
  cl: 1,
  dl: 2,
  bl: 3,
  spl: 4,
  bpl: 5,
  sil: 6,
  dil: 7,
  r8b: 8,
  r9b: 9,
  r10b: 10,
  r11b: 11,
  r12b: 12,
  r13b: 13,
  r14b: 14,
  r15b: 15,
  ah: 16,
  ch: 17,
  dh: 18,
  bh: 19,
};
function iK(e) {
  let t = !1;
  for (let n = 0; n < e.length; n++) {
    let r = e[n];
    if ((('"' === r || "'" === r) && (t = !t), !t && ";" === r)) return e.slice(0, n);
  }
  return e;
}
function iJ(e) {
  let t = e.toLowerCase();
  return t in iG
    ? { kind: "reg", reg: iG[t], size: "r64" }
    : t in iq
      ? { kind: "reg", reg: iq[t], size: "r32" }
      : t in iZ
        ? { kind: "reg", reg: iZ[t], size: "r16" }
        : t in iY
          ? { kind: "reg", reg: iY[t], size: "r8" }
          : null;
}
function iQ(e) {
  let t,
    n = e.trim();
  if (!n) return null;
  let r = n.startsWith("-");
  if ((r && (n = n.slice(1).trim()), n.startsWith("0x") || n.startsWith("0X"))) t = BigInt(n);
  else if (n.startsWith("0b") || n.startsWith("0B")) t = BigInt(n);
  else {
    if (!/^\d+$/.test(n)) return null;
    t = BigInt(n);
  }
  return r ? -t : t;
}
function i0(e) {
  let t = [],
    n = e.trim();
  for (; n.length > 0;)
    if ((n = n.trim()).startsWith('"') || n.startsWith("'")) {
      let e = n[0],
        r = 1;
      for (; r < n.length && n[r] !== e;) {
        if ("\\" === n[r] && r + 1 < n.length)
          switch (n[++r]) {
            case "n":
              t.push(10);
              break;
            case "t":
              t.push(9);
              break;
            case "r":
              t.push(13);
              break;
            case "0":
              t.push(0);
              break;
            case "\\":
              t.push(92);
              break;
            case '"':
              t.push(34);
              break;
            case "'":
              t.push(39);
              break;
            default:
              t.push(n.charCodeAt(r));
          }
        else t.push(n.charCodeAt(r));
        r++;
      }
      (n = n.slice(r + 1).trim()).startsWith(",") && (n = n.slice(1));
    } else {
      let e = n.indexOf(","),
        r = parseInt((e >= 0 ? n.slice(0, e) : n).trim());
      (isNaN(r) || t.push(255 & r), (n = e >= 0 ? n.slice(e + 1) : ""));
    }
  return new Uint8Array(t);
}
function i1(e, t, n, r) {
  let i,
    { size: s, rest: a } = (i = e.toLowerCase().trim()).startsWith("qword ")
      ? { size: "r64", rest: e.slice(6).trim() }
      : i.startsWith("dword ")
        ? { size: "r32", rest: e.slice(6).trim() }
        : i.startsWith("word ")
          ? { size: "r16", rest: e.slice(5).trim() }
          : i.startsWith("byte ")
            ? { size: "r8", rest: e.slice(5).trim() }
            : i.startsWith("qword ptr ")
              ? { size: "r64", rest: e.slice(10).trim() }
              : i.startsWith("dword ptr ")
                ? { size: "r32", rest: e.slice(10).trim() }
                : i.startsWith("word ptr ")
                  ? { size: "r16", rest: e.slice(9).trim() }
                  : i.startsWith("byte ptr ")
                    ? { size: "r8", rest: e.slice(9).trim() }
                    : { size: null, rest: e };
  if (a.includes("[")) {
    let e = (function (e, t, n) {
      let r,
        i = /^\[(.+)\]$/.exec(e.trim());
      if (!i) return null;
      let s = i[1].trim(),
        a = -1,
        o = -1,
        l = 1,
        u = 0;
      s.toLowerCase().startsWith("rel ") && (s = s.slice(4).trim());
      let c = [],
        f = "";
      for (let e = 0; e < s.length; e++) {
        let t = s[e];
        ("+" === t || "-" === t) && e > 0
          ? (f.trim() && c.push(f.trim()), (f = "-" === t ? "-" : ""))
          : (f += t);
      }
      for (let e of (f.trim() && c.push(f.trim()), c)) {
        let i = /^(-?)(\w+)\s*\*\s*(\d+)$/.exec(e);
        if (i) {
          let e = i[2].toLowerCase(),
            t = iG[e] ?? iq[e];
          if (void 0 !== t) {
            ((o = t), (l = parseInt(i[3])), "-" === i[1] && (u -= 0));
            continue;
          }
        }
        let s = iJ(e.replace(/^-/, ""));
        if (s && "reg" === s.kind) {
          e.startsWith("-") || (-1 === a ? (a = s.reg) : -1 === o && (o = s.reg));
          continue;
        }
        let c = e.replace(/^[+-]/, "").trim();
        if (t.has(c) || n.has(c)) {
          r = c;
          continue;
        }
        let f = iQ(e);
        if (null !== f) {
          u += Number(f);
          continue;
        }
        if (/^[a-zA-Z_]\w*$/.test(c)) {
          r = c;
          continue;
        }
        return null;
      }
      return { kind: "mem", base: a, index: o, scale: l, disp: u, size: "r64", baseLabel: r };
    })(a, n, r);
    if (e && "mem" === e.kind) return (s && (e.size = s), e);
  }
  let o = iJ(a);
  if (o) return o;
  if (r.has(a)) return { kind: "imm", value: r.get(a) };
  let l = iQ(a);
  if (null !== l) return { kind: "imm", value: l };
  if (/^[a-zA-Z_]\w*$/.test(a)) return { kind: "label", name: a };
  throw Error(`Line ${t}: Invalid operand: ${e}`);
}
class i2 {
  regs = new BigInt64Array(16);
  rip = 0;
  cf = !1;
  zf = !1;
  sf = !1;
  of = !1;
  constructor() {
    this.regs[4] = BigInt(6291200);
  }
  reset() {
    (this.regs.fill(0n),
      (this.regs[4] = BigInt(6291200)),
      (this.rip = 0),
      (this.cf = !1),
      (this.zf = !1),
      (this.sf = !1),
      (this.of = !1));
  }
  get64(e) {
    return BigInt.asUintN(64, this.regs[e]);
  }
  set64(e, t) {
    this.regs[e] = BigInt.asIntN(64, t);
  }
  get32(e) {
    return Number(BigInt.asUintN(32, this.regs[e]));
  }
  set32(e, t) {
    this.regs[e] = BigInt(t >>> 0);
  }
  get16(e) {
    return Number(BigInt.asUintN(16, this.regs[e]));
  }
  set16(e, t) {
    let n = BigInt.asUintN(64, this.regs[e]);
    this.regs[e] = BigInt.asIntN(64, (n & ~65535n) | BigInt(65535 & t));
  }
  get8(e) {
    return e >= 16
      ? Number((BigInt.asUintN(64, this.regs[e - 16]) >> 8n) & 255n)
      : Number(BigInt.asUintN(8, this.regs[e]));
  }
  set8(e, t) {
    if (e >= 16) {
      let n = e - 16,
        r = BigInt.asUintN(64, this.regs[n]);
      this.regs[n] = BigInt.asIntN(64, (r & ~65280n) | (BigInt(255 & t) << 8n));
      return;
    }
    let n = BigInt.asUintN(64, this.regs[e]);
    this.regs[e] = BigInt.asIntN(64, (n & ~255n) | BigInt(255 & t));
  }
  setFlagsArith64(e, t, n, r) {
    let i = BigInt.asUintN(64, e);
    if (((this.sf = i >> 63n === 1n), (this.zf = 0n === i), r)) {
      this.cf = BigInt.asUintN(64, t) < BigInt.asUintN(64, n);
      let e = BigInt.asIntN(64, t),
        r = BigInt.asIntN(64, n),
        s = BigInt.asIntN(64, i);
      this.of = (e >= 0n && r < 0n && s < 0n) || (e < 0n && r >= 0n && s >= 0n);
    } else {
      this.cf = BigInt.asUintN(65, BigInt.asUintN(64, t) + BigInt.asUintN(64, n)) > 0xffffffffffffffffn;
      let e = BigInt.asIntN(64, t),
        r = BigInt.asIntN(64, n),
        s = BigInt.asIntN(64, i);
      this.of = (e >= 0n && r >= 0n && s < 0n) || (e < 0n && r < 0n && s >= 0n);
    }
  }
  setFlagsLogic64(e) {
    let t = BigInt.asUintN(64, e);
    ((this.sf = t >> 63n === 1n), (this.zf = 0n === t), (this.cf = !1), (this.of = !1));
  }
}
class i6 {
  buf;
  view;
  constructor() {
    ((this.buf = new ArrayBuffer(2097152)), (this.view = new DataView(this.buf)));
  }
  reset() {
    new Uint8Array(this.buf).fill(0);
  }
  offset(e) {
    let t = e - 4194304;
    if (t < 0 || t >= 2097152) throw Error(`Memory access out of bounds: 0x${e.toString(16)}`);
    return t;
  }
  readByte(e) {
    return this.view.getUint8(this.offset(e));
  }
  writeByte(e, t) {
    this.view.setUint8(this.offset(e), 255 & t);
  }
  readU16(e) {
    return this.view.getUint16(this.offset(e), !0);
  }
  writeU16(e, t) {
    this.view.setUint16(this.offset(e), 65535 & t, !0);
  }
  readU32(e) {
    return this.view.getUint32(this.offset(e), !0);
  }
  writeU32(e, t) {
    this.view.setUint32(this.offset(e), t >>> 0, !0);
  }
  read32(e) {
    return this.view.getInt32(this.offset(e), !0);
  }
  write32(e, t) {
    this.view.setInt32(this.offset(e), t, !0);
  }
  read64(e) {
    return this.view.getBigInt64(this.offset(e), !0);
  }
  write64(e, t) {
    this.view.setBigInt64(this.offset(e), t, !0);
  }
  readU64(e) {
    return this.view.getBigUint64(this.offset(e), !0);
  }
  writeU64(e, t) {
    this.view.setBigUint64(this.offset(e), BigInt.asUintN(64, t), !0);
  }
  writeBytes(e, t) {
    let n = this.offset(e);
    new Uint8Array(this.buf, n, t.length).set(t);
  }
  readBytes(e, t) {
    let n = this.offset(e);
    return new Uint8Array(this.buf.slice(n, n + t));
  }
}
let i8 = new TextDecoder();
function i4(e, t, n, r, i) {
  switch (e.kind) {
    case "reg":
      switch (e.size) {
        case "r64":
          return t.get64(e.reg);
        case "r32":
          return BigInt(t.get32(e.reg));
        case "r16":
          return BigInt(t.get16(e.reg));
        case "r8":
          return BigInt(t.get8(e.reg));
      }
      break;
    case "imm":
      return e.value;
    case "mem": {
      let s = i5(e, t, r, i);
      switch (e.size) {
        case "r8":
          return BigInt(n.readByte(s));
        case "r16":
          return BigInt(n.readU16(s));
        case "r32":
          return BigInt(n.readU32(s));
        case "r64":
          return n.readU64(s);
      }
      break;
    }
    case "label": {
      if (i.has(e.name)) return i.get(e.name);
      let t = r.get(e.name);
      if (void 0 === t) throw Error(`Undefined label: ${e.name}`);
      return BigInt(t);
    }
  }
  throw Error(`Cannot read operand: ${e.kind}`);
}
function i3(e, t, n, r, i, s) {
  switch (e.kind) {
    case "reg":
      switch (e.size) {
        case "r64":
          t.set64(e.reg, s);
          return;
        case "r32":
          t.set32(e.reg, Number(BigInt.asUintN(32, s)));
          return;
        case "r16":
          t.set16(e.reg, Number(BigInt.asUintN(16, s)));
          return;
        case "r8":
          t.set8(e.reg, Number(BigInt.asUintN(8, s)));
          return;
      }
      break;
    case "mem": {
      let a = i5(e, t, r, i);
      switch (e.size) {
        case "r8":
          n.writeByte(a, Number(BigInt.asUintN(8, s)));
          return;
        case "r16":
          n.writeU16(a, Number(BigInt.asUintN(16, s)));
          return;
        case "r32":
          n.writeU32(a, Number(BigInt.asUintN(32, s)));
          return;
        case "r64":
          n.writeU64(a, s);
          return;
      }
      break;
    }
    default:
      throw Error(`Cannot write to operand: ${e.kind}`);
  }
}
function i5(e, t, n, r) {
  let i = e.disp;
  if (e.baseLabel)
    if (r.has(e.baseLabel)) i += Number(r.get(e.baseLabel));
    else {
      let t = n.get(e.baseLabel);
      if (void 0 === t) throw Error(`Undefined label: ${e.baseLabel}`);
      i += t;
    }
  return (
    e.base >= 0 && (i += Number(BigInt.asUintN(64, t.get64(e.base)))),
    e.index >= 0 && (i += Number(BigInt.asUintN(64, t.get64(e.index))) * e.scale),
    i
  );
}
function i9(e, t) {
  "mem" === e.kind && "reg" === t.kind
    ? (e.size = t.size)
    : "mem" === t.kind && "reg" === e.kind && (t.size = e.size);
}
function i7(e, t, n) {
  if ("label" === e.kind) {
    let n = t.get(e.name);
    if (void 0 === n) throw Error(`Undefined label: ${e.name}`);
    return n;
  }
  if ("imm" === e.kind) return Number(e.value);
  if ("reg" === e.kind) throw Error("Indirect jumps via register not yet supported");
  throw Error(`Invalid jump target: ${e.kind}`);
}
let se = !1;
function st(e) {
  try {
    let t = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = new Map(),
          i = new Map(),
          s = new Map(),
          a = [],
          o = "text",
          l = [],
          u = new Set();
        for (let e = 0; e < t.length; e++) {
          let n = iK(t[e]).trim();
          if (!n) continue;
          let r = /^(\w+):(.*)$/.exec(n);
          r && u.add(r[1]);
          let i = /^(\w+)\s+equ\s+(.+)$/i.exec(n);
          i && u.add(i[1]);
          let s = /^(\w+)\s+(db|dw|dd|dq)\s+/i.exec(n);
          s && u.add(s[1]);
        }
        for (let e = 0; e < t.length; e++) {
          let n = iK(t[e]).trim();
          if (!n) continue;
          let r = { lineNum: e + 1 },
            s = /^(\w+)\s+equ\s+(.+)$/i.exec(n);
          if (s) {
            let e = iQ(s[2].trim());
            if (null !== e) {
              ((r.equ = { name: s[1], value: e }), i.set(s[1], e), u.add(s[1]), l.push(r));
              continue;
            }
          }
          let a = /^(\w+):(.*)$/.exec(n);
          if (a && ((r.label = a[1]), !(n = a[2].trim()))) {
            l.push(r);
            continue;
          }
          let o = /^section\s+\.(\w+)/i.exec(n);
          if (o) {
            let e = o[1].toLowerCase();
            ("text" === e
              ? (r.section = "text")
              : "data" === e
                ? (r.section = "data")
                : "bss" === e && (r.section = "bss"),
              l.push(r));
            continue;
          }
          if (/^global\s+/i.test(n)) {
            l.push(r);
            continue;
          }
          if (!r.label) {
            let e = /^(\w+)\s+(db|dw|dd|dq)\s+(.+)$/i.exec(n);
            if (e) {
              ((r.label = e[1]), (r.directive = { name: e[2].toLowerCase(), args: e[3] }), l.push(r));
              continue;
            }
          }
          let c = /^(db|dw|dd|dq)\s+(.+)$/i.exec(n);
          if (c) {
            ((r.directive = { name: c[1].toLowerCase(), args: c[2] }), l.push(r));
            continue;
          }
          let f = n.indexOf(" ");
          (-1 === f
            ? (r.instruction = { mnemonic: n, operandsRaw: "" })
            : (r.instruction = { mnemonic: n.slice(0, f), operandsRaw: n.slice(f + 1).trim() }),
            l.push(r));
        }
        o = "text";
        let c = 0,
          f = 0;
        for (let e of l)
          if ((e.section && (o = e.section), !e.equ)) {
            if (
              (e.label &&
                ("text" === o
                  ? r.set(e.label, c)
                  : (s.set(e.label, 5242880 + f), r.set(e.label, 5242880 + f))),
              ("data" === o || "bss" === o) && e.directive)
            )
              switch (e.directive.name) {
                case "db":
                  f += i0(e.directive.args).length;
                  break;
                case "dw":
                  f += 2 * e.directive.args.split(",").map((e) => e.trim()).length;
                  break;
                case "dd":
                  f += 4 * e.directive.args.split(",").map((e) => e.trim()).length;
                  break;
                case "dq":
                  f += 8 * e.directive.args.split(",").map((e) => e.trim()).length;
              }
            "text" === o && e.instruction && c++;
          }
        for (let e of ((o = "text"), l)) {
          if ((e.section && (o = e.section), ("data" === o || "bss" === o) && e.directive))
            switch (e.directive.name) {
              case "db":
                for (let t of i0(e.directive.args)) a.push(t);
                break;
              case "dw":
                for (let t of e.directive.args.split(",").map((e) => e.trim())) {
                  let e = parseInt(t);
                  a.push(255 & e, (e >> 8) & 255);
                }
                break;
              case "dd":
                for (let t of e.directive.args.split(",").map((e) => e.trim())) {
                  let e = parseInt(t);
                  a.push(255 & e, (e >> 8) & 255, (e >> 16) & 255, (e >> 24) & 255);
                }
                break;
              case "dq":
                for (let t of e.directive.args.split(",").map((e) => e.trim())) {
                  let e = BigInt(t.startsWith("0x") ? t : parseInt(t));
                  for (let t = 0; t < 8; t++) a.push(Number((e >> BigInt(8 * t)) & 255n));
                }
            }
          if ("text" === o && e.instruction) {
            let t = (function (e, t, n, r, i) {
              let s = e.toLowerCase(),
                a = t
                  ? (function (e) {
                      let t = [],
                        n = "",
                        r = 0;
                      for (let i of e)
                        "[" === i
                          ? (r++, (n += i))
                          : "]" === i
                            ? (r--, (n += i))
                            : "," === i && 0 === r
                              ? (t.push(n.trim()), (n = ""))
                              : (n += i);
                      return (n.trim() && t.push(n.trim()), t);
                    })(t)
                  : [],
                o = [];
              if (["syscall", "ret", "nop", "cqo", "cdq"].includes(s))
                return { op: s, operands: [], line: n };
              if (
                [
                  "push",
                  "pop",
                  "inc",
                  "dec",
                  "neg",
                  "not",
                  "mul",
                  "imul",
                  "div",
                  "idiv",
                  "jmp",
                  "je",
                  "jz",
                  "jne",
                  "jnz",
                  "jg",
                  "jge",
                  "jl",
                  "jle",
                  "ja",
                  "jae",
                  "jb",
                  "jbe",
                  "call",
                  "sete",
                  "setne",
                  "setg",
                  "setge",
                  "setl",
                  "setle",
                  "seta",
                  "setb",
                ].includes(s) &&
                1 === a.length
              )
                return (o.push(i1(a[0], n, r, i)), { op: s, operands: o, line: n });
              if ("imul" === s && a.length >= 2) {
                for (let e of a) o.push(i1(e, n, r, i));
                return { op: s, operands: o, line: n };
              }
              if (2 === a.length)
                return (
                  o.push(i1(a[0], n, r, i)),
                  o.push(i1(a[1], n, r, i)),
                  { op: s, operands: o, line: n }
                );
              if (3 === a.length) {
                for (let e of a) o.push(i1(e, n, r, i));
                return { op: s, operands: o, line: n };
              }
              if (0 === a.length) return { op: s, operands: [], line: n };
              if (1 === a.length) return (o.push(i1(a[0], n, r, i)), { op: s, operands: o, line: n });
              throw Error(`Line ${n}: Cannot parse instruction: ${e} ${t}`);
            })(e.instruction.mnemonic, e.instruction.operandsRaw, e.lineNum, u, i);
            n.push(t);
          }
        }
        return {
          instructions: n,
          dataSegment: new Uint8Array(a),
          dataBase: 5242880,
          labels: r,
          equLabels: i,
          codeBase: 4194304,
        };
      })(e),
      n = (function (e) {
        let t = new i2(),
          n = new i6(),
          r = "";
        (e.dataSegment.length > 0 && n.writeBytes(e.dataBase, e.dataSegment),
          (t.rip = e.labels.get("_start") ?? 0));
        let i = 0;
        for (; t.rip >= 0 && t.rip < e.instructions.length;) {
          if (i++ > 5e6)
            return { stdout: r, error: "Execution limit exceeded (infinite loop?)", exitCode: 1 };
          let s = e.instructions[t.rip],
            a = s.operands,
            o = t.rip + 1;
          try {
            switch (s.op) {
              case "mov":
                if (2 === a.length) {
                  i9(a[0], a[1]);
                  let r = i4(a[1], t, n, e.labels, e.equLabels);
                  i3(a[0], t, n, e.labels, e.equLabels, r);
                }
                break;
              case "movzx": {
                let r = i4(a[1], t, n, e.labels, e.equLabels);
                i3(a[0], t, n, e.labels, e.equLabels, BigInt.asUintN(64, r));
                break;
              }
              case "lea":
                if ("mem" === a[1].kind) {
                  let r = i5(a[1], t, e.labels, e.equLabels);
                  i3(a[0], t, n, e.labels, e.equLabels, BigInt(r));
                } else if ("label" === a[1].kind) {
                  let r = e.labels.get(a[1].name);
                  if (void 0 === r) throw Error(`Line ${s.line}: Undefined label: ${a[1].name}`);
                  i3(a[0], t, n, e.labels, e.equLabels, BigInt(r));
                }
                break;
              case "push": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = t.get64(4) - 8n;
                (t.set64(4, i), n.writeU64(Number(BigInt.asUintN(64, i)), r));
                break;
              }
              case "pop": {
                let r = t.get64(4),
                  i = n.readU64(Number(BigInt.asUintN(64, r)));
                (i3(a[0], t, n, e.labels, e.equLabels, i), t.set64(4, r + 8n));
                break;
              }
              case "add": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r + i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsArith64(s, r, i, !1));
                break;
              }
              case "sub": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r - i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsArith64(s, r, i, !0));
                break;
              }
              case "inc": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, r + 1n);
                i3(a[0], t, n, e.labels, e.equLabels, i);
                let s = t.cf;
                (t.setFlagsArith64(i, r, 1n, !1), (t.cf = s));
                break;
              }
              case "dec": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, r - 1n);
                i3(a[0], t, n, e.labels, e.equLabels, i);
                let s = t.cf;
                (t.setFlagsArith64(i, r, 1n, !0), (t.cf = s));
                break;
              }
              case "neg": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, -r);
                (i3(a[0], t, n, e.labels, e.equLabels, i), t.setFlagsArith64(i, 0n, r, !0));
                break;
              }
              case "mul": {
                let r = t.get64(0),
                  i = i4(a[0], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(128, r * i);
                (t.set64(0, BigInt.asUintN(64, s)), t.set64(2, BigInt.asUintN(64, s >> 64n)));
                break;
              }
              case "imul":
                if (1 === a.length) {
                  let r = BigInt.asIntN(64, t.get64(0)),
                    i = BigInt.asIntN(64, i4(a[0], t, n, e.labels, e.equLabels)),
                    s = r * i;
                  (t.set64(0, BigInt.asUintN(64, s)), t.set64(2, BigInt.asUintN(64, s >> 64n)));
                } else if (2 === a.length) {
                  let r = BigInt.asIntN(64, i4(a[0], t, n, e.labels, e.equLabels)),
                    i = BigInt.asIntN(64, i4(a[1], t, n, e.labels, e.equLabels)),
                    s = BigInt.asUintN(64, r * i);
                  i3(a[0], t, n, e.labels, e.equLabels, s);
                } else if (3 === a.length) {
                  let r = BigInt.asIntN(64, i4(a[1], t, n, e.labels, e.equLabels)),
                    i = BigInt.asIntN(64, i4(a[2], t, n, e.labels, e.equLabels)),
                    s = BigInt.asUintN(64, r * i);
                  i3(a[0], t, n, e.labels, e.equLabels, s);
                }
                break;
              case "div": {
                let r = i4(a[0], t, n, e.labels, e.equLabels);
                if (0n === r) throw Error(`Line ${s.line}: Division by zero`);
                let i = (BigInt.asUintN(64, t.get64(2)) << 64n) | BigInt.asUintN(64, t.get64(0)),
                  o = i / r,
                  l = i % r;
                (t.set64(0, BigInt.asUintN(64, o)), t.set64(2, BigInt.asUintN(64, l)));
                break;
              }
              case "idiv": {
                let r = BigInt.asIntN(64, i4(a[0], t, n, e.labels, e.equLabels));
                if (0n === r) throw Error(`Line ${s.line}: Division by zero`);
                let i = BigInt.asIntN(
                    128,
                    (BigInt.asIntN(64, t.get64(2)) << 64n) | BigInt.asUintN(64, t.get64(0)),
                  ),
                  o = i / r,
                  l = i % r;
                (t.set64(0, BigInt.asUintN(64, o)), t.set64(2, BigInt.asUintN(64, l)));
                break;
              }
              case "cqo": {
                let e = BigInt.asIntN(64, t.get64(0));
                t.set64(2, e < 0n ? BigInt.asUintN(64, -1n) : 0n);
                break;
              }
              case "cdq": {
                let e = t.get32(0);
                t.set32(2, 0x80000000 & e ? 0xffffffff : 0);
                break;
              }
              case "and": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r & i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "or": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r | i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "xor": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r ^ i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "not": {
                let r = i4(a[0], t, n, e.labels, e.equLabels);
                i3(a[0], t, n, e.labels, e.equLabels, BigInt.asUintN(64, ~r));
                break;
              }
              case "shl":
              case "sal": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = 63n & i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r << i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "shr": {
                i9(a[0], a[1]);
                let r = BigInt.asUintN(64, i4(a[0], t, n, e.labels, e.equLabels)),
                  i = 63n & i4(a[1], t, n, e.labels, e.equLabels),
                  s = r >> i;
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "sar": {
                i9(a[0], a[1]);
                let r = BigInt.asIntN(64, i4(a[0], t, n, e.labels, e.equLabels)),
                  i = 63n & i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r >> i);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "cmp": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r - i);
                t.setFlagsArith64(s, r, i, !0);
                break;
              }
              case "test": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, r & i);
                t.setFlagsLogic64(s);
                break;
              }
              case "jmp":
                o = i7(a[0], e.labels, e.equLabels);
                break;
              case "je":
              case "jz":
                t.zf && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jne":
              case "jnz":
                t.zf || (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jg":
              case "jnle":
                t.zf || t.sf !== t.of || (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jge":
              case "jnl":
                t.sf === t.of && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jl":
              case "jnge":
                t.sf !== t.of && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jle":
              case "jng":
                (t.zf || t.sf !== t.of) && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "ja":
              case "jnbe":
                t.cf || t.zf || (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jae":
              case "jnb":
                t.cf || (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jb":
              case "jnae":
                t.cf && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "jbe":
              case "jna":
                (t.cf || t.zf) && (o = i7(a[0], e.labels, e.equLabels));
                break;
              case "sete":
              case "setz":
                i3(a[0], t, n, e.labels, e.equLabels, t.zf ? 1n : 0n);
                break;
              case "setne":
              case "setnz":
                i3(a[0], t, n, e.labels, e.equLabels, t.zf ? 0n : 1n);
                break;
              case "setg":
                i3(a[0], t, n, e.labels, e.equLabels, t.zf || t.sf !== t.of ? 0n : 1n);
                break;
              case "setge":
                i3(a[0], t, n, e.labels, e.equLabels, t.sf === t.of ? 1n : 0n);
                break;
              case "setl":
                i3(a[0], t, n, e.labels, e.equLabels, t.sf !== t.of ? 1n : 0n);
                break;
              case "setle":
                i3(a[0], t, n, e.labels, e.equLabels, t.zf || t.sf !== t.of ? 1n : 0n);
                break;
              case "seta":
                i3(a[0], t, n, e.labels, e.equLabels, t.cf || t.zf ? 0n : 1n);
                break;
              case "setb":
                i3(a[0], t, n, e.labels, e.equLabels, t.cf ? 1n : 0n);
                break;
              case "call": {
                let r = t.get64(4) - 8n;
                (t.set64(4, r),
                  n.writeU64(Number(BigInt.asUintN(64, r)), BigInt(t.rip + 1)),
                  (o = i7(a[0], e.labels, e.equLabels)));
                break;
              }
              case "ret": {
                let e = t.get64(4),
                  r = n.readU64(Number(BigInt.asUintN(64, e)));
                (t.set64(4, e + 8n), (o = Number(r)));
                break;
              }
              case "syscall": {
                let e = (function (e, t) {
                  let n = Number(BigInt.asUintN(64, e.get64(0))),
                    r = { exit: !1, exitCode: 0, stdout: "" };
                  switch (n) {
                    case 1: {
                      let n = Number(e.get64(7)),
                        i = Number(BigInt.asUintN(64, e.get64(6))),
                        s = Number(BigInt.asUintN(64, e.get64(2)));
                      if (1 === n || 2 === n) {
                        let e = t.readBytes(i, s);
                        r.stdout = i8.decode(e);
                      }
                      e.set64(0, BigInt(s));
                      break;
                    }
                    case 60:
                      ((r.exit = !0), (r.exitCode = Number(BigInt.asIntN(64, e.get64(7)))));
                      break;
                    default:
                      throw Error(`Unsupported syscall: ${n}`);
                  }
                  return r;
                })(t, n);
                if ((e.stdout && (r += e.stdout), e.exit))
                  return { stdout: r, error: "", exitCode: e.exitCode };
                break;
              }
              case "nop":
                break;
              default:
                throw Error(`Line ${s.line}: Unimplemented instruction: ${s.op}`);
            }
          } catch (e) {
            return { stdout: r, error: e instanceof Error ? e.message : String(e), exitCode: 1 };
          }
          t.rip = o;
        }
        return { stdout: r, error: "", exitCode: 0 };
      })(t);
    return { stdout: n.stdout, error: n.error };
  } catch (e) {
    return { stdout: "", error: e instanceof Error ? e.message : String(e) };
  }
}
async function sn(e) {
  let t = st(e);
  return { stdout: t.stdout, stderr: "", error: t.error };
}
async function sr(e, t) {
  let n = [];
  for (let r of t) {
    let t = st(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({ name: r.name, passed: !i && t.stdout === r.expected, actual: s, expected: r.expected });
  }
  return n;
}
let cO = {
  init: function () {
    return ep
      ? Promise.resolve()
      : em ||
          (em = (async () => {
            let e = document.createElement("script");
            ((e.src = "/tcc/tcc.js"),
              await new Promise((t, n) => {
                ((e.onload = () => t()),
                  (e.onerror = () => n(Error("Failed to load TCC WASM"))),
                  document.head.appendChild(e));
              }));
            let t = window.createTCC;
            eh = await t({ locateFile: (e) => `/tcc/${e}`, print: () => {}, printErr: () => {} });
            try {
              eh.FS.mkdir("/usr");
            } catch {}
            try {
              eh.FS.mkdir("/usr/include");
            } catch {}
            for (let [e, t] of Object.entries(ed)) eh.FS.writeFile(`/usr/include/${e}`, t);
            ep = !0;
          })());
  },
  isReady: function () {
    return ep;
  },
  run: ew,
  runTests: ev,
};
let cB = {
  init: function () {
    return ((eQ = !0), Promise.resolve());
  },
  isReady: function () {
    return eQ;
  },
  run: e0,
  runTests: e1,
};
let cP = {
  init: function () {
    return td
      ? Promise.resolve()
      : th ||
          (th = new Promise((e, t) => {
            if (window.loadPyodide && tf) {
              ((td = !0), e());
              return;
            }
            let n = document.createElement("script");
            ((n.src = tc),
              (n.onload = async () => {
                try {
                  ((tf = await window.loadPyodide({ indexURL: tu })), (td = !0), e());
                } catch (e) {
                  ((th = null), t(e));
                }
              }),
              (n.onerror = () => {
                ((th = null), t(Error("Failed to load Pyodide from CDN")));
              }),
              document.head.appendChild(n));
          }));
  },
  isReady: function () {
    return td;
  },
  run: tp,
  runTests: tm,
};
let cz = {
  init: function () {
    return ((t3 = !0), Promise.resolve());
  },
  isReady: function () {
    return t3;
  },
  run: no,
  runTests: nl,
};
let cU = {
  init: function () {
    return ((t6 = !0), Promise.resolve());
  },
  isReady: function () {
    return t6;
  },
  run: t8,
  runTests: t4,
};
let cW = {
  postgresql: {
    init: function () {
      return _
        ? Promise.resolve()
        : E ||
            (E = (async () => {
              try {
                let { PGlite: t } = await import(
                    /* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"
                  ),
                  n = new t();
                (await n.waitReady, await n.close(), (_ = !0));
              } catch {
                _ = !1;
              }
            })());
    },
    isReady: function () {
      return _;
    },
    run: S,
    runTests: k,
  },
  zig: {
    init: function () {
      return d
        ? Promise.resolve()
        : h ||
            (h = (async () => {
              try {
                let { Directory: t, File: n } = await import(
                    /* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"
                  ),
                  { untar: r } = await import(/* webpackChunkName: "rt-untarjs" */ "untar.js"),
                  [i, s] = await Promise.all([fetch("/zig/zig.wasm"), fetch("/zig/zig-stdlib.tar.gz")]);
                if (!i.ok) throw Error(`Failed to load zig.wasm: ${i.status}`);
                if (!s.ok) throw Error(`Failed to load zig-stdlib.tar.gz: ${s.status}`);
                p = await WebAssembly.compileStreaming(i);
                let a = await s.arrayBuffer(),
                  o = new Uint8Array(a).slice(0, 2);
                if (31 === o[0] && 139 === o[1]) {
                  let e = new DecompressionStream("gzip"),
                    t = new Response(new Response(a).body.pipeThrough(e));
                  a = await t.arrayBuffer();
                }
                let l = r(a),
                  u = new Map();
                for (let e of l) {
                  if (!e.filename.startsWith("lib/")) continue;
                  let t = e.filename.slice(4).split("/"),
                    n = u;
                  for (let e of t.slice(0, -1)) (n.has(e) || n.set(e, new Map()), (n = n.get(e)));
                  n.set(t[t.length - 1], e.fileData);
                }
                ((m = (function e(r) {
                  return new t(
                    [...r.entries()].map(([t, r]) => (r instanceof Uint8Array ? [t, new n(r)] : [t, e(r)])),
                  );
                })(u).contents),
                  (d = !0));
              } catch (e) {
                throw ((d = !1), (h = null), e);
              } finally {
              }
            })());
    },
    isReady: function () {
      return d;
    },
    run: y,
    runTests: w,
  },
  arm64: {
    init: function () {
      return ((q = !0), Promise.resolve());
    },
    isReady: function () {
      return q;
    },
    run: Y,
    runTests: K,
  },
  c: cO,
  gleam: {
    init: function () {
      return ex
        ? Promise.resolve()
        : e$ ||
            (e$ = (async () => {
              try {
                let e = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "/gleam/gleam_wasm.js");
                (await e.default(), e.initialise_panic_hook(!1), (e_ = e));
                let t = await fetch("/gleam/stdlib-sources.json");
                if (!t.ok) throw Error(`Failed to load stdlib sources: ${t.status}`);
                let n = await t.json();
                for (let [e, t] of Object.entries(n)) e_.write_module(eE, e, t);
                ((eS = !0), (ex = !0));
              } catch (e) {
                throw ((ex = !1), (e$ = null), e);
              } finally {
              }
            })());
    },
    isReady: function () {
      return ex;
    },
    run: ek,
    runTests: eN,
  },
  r: {
    init: function () {
      return eR
        ? Promise.resolve()
        : eI ||
            (eI = (async () => {
              try {
                let { WebR: t } = await import(/* webpackChunkName: "rt-webr" */ "webr"),
                  n = new t();
                (await n.init(), (eM = n), (eR = !0));
              } catch (e) {
                throw ((eR = !1), (eI = null), e);
              } finally {
              }
            })());
    },
    isReady: function () {
      return eR;
    },
    run: eA,
    runTests: eT,
  },
  holyc: {
    init: function () {
      return eO().then(() => {});
    },
    isReady: function () {
      return null !== eD;
    },
    run: eB,
    runTests: eP,
  },
  coreutils: cO,
  trees: cO,
  kernel: cO,
  "linked-lists": cO,
  calculus: cO,
  calculus2: cO,
  calculus3: cO,
  circuits: cO,
  "classical-mechanics": cO,
  linux: {
    init: function () {
      return Promise.resolve();
    },
    isReady: function () {
      return !0;
    },
    run: eK,
    runTests: eJ,
  },
  javascript: cB,
  typescript: {
    init: function () {
      return e2
        ? Promise.resolve()
        : e6 ||
            (e6 = (async () => {
              try {
                ((e8 = await import(/* webpackChunkName: "rt-typescript" */ "typescript")), (e2 = !0));
              } catch (e) {
                throw ((e2 = !1), (e6 = null), e);
              }
            })());
    },
    isReady: function () {
      return e2;
    },
    run: e4,
    runTests: e3,
  },
  ruby: {
    init: te,
    isReady: function () {
      return e9;
    },
    run: tt,
    runTests: tn,
  },
  algorithms: cB,
  "distributed-systems": cB,
  "digital-logic": cB,
  "pcb-design": cB,
  threejs: {
    init: function () {
      return (
        ta ||
        (ta = new Promise((e, t) => {
          if (window.THREE) {
            ((ti = window.THREE), (ts = !0), e());
            return;
          }
          let n = document.createElement("script");
          ((n.src = tr),
            (n.crossOrigin = "anonymous"),
            (n.onload = () => {
              ((ti = window.THREE), (ts = !0), e());
            }),
            (n.onerror = () => t(Error("Failed to load Three.js from CDN"))),
            document.head.appendChild(n));
        }))
      );
    },
    isReady: function () {
      return ts;
    },
    run: to,
    runTests: tl,
  },
  python: cP,
  graphs: cP,
  "linear-algebra": cP,
  statistics: cP,
  probability: cP,
  "discrete-math": cP,
  diffeq: cP,
  quantum: cP,
  genomics: cP,
  microgpt: cP,
  electromagnetism: cP,
  "advanced-linear-algebra": cP,
  "advanced-quantum": cP,
  thermodynamics: cP,
  "special-relativity": cP,
  "fluid-mechanics": cP,
  "general-relativity": cP,
  "nuclear-physics": cP,
  "particle-physics": cP,
  "number-theory": cP,
  optics: cP,
  cryptography: cP,
  cosmology: cP,
  astrophysics: cP,
  "plasma-physics": cP,
  "condensed-matter": cP,
  biophysics: cP,
  "mathematical-physics": cP,
  "complex-systems": cP,
  "chaos-theory": cP,
  "signal-processing": cP,
  "machine-learning": cP,
  "neural-networks": cP,
  "information-theory": cP,
  "abstract-algebra": cP,
  "real-analysis": cP,
  networking: cB,
  compiler: cB,
  haskell: {
    init: tb,
    isReady: function () {
      return tg;
    },
    run: tk,
    runTests: tL,
  },
  sqlite: {
    init: function () {
      return tI
        ? Promise.resolve()
        : tM ||
            (tM = (async () => {
              try {
                let t = (await import(/* webpackChunkName: "rt-sqljs" */ "sql.js")).default;
                ((tA = await t({ locateFile: () => "/sql-wasm.wasm" })), (tI = !0));
              } catch {
                tI = !1;
              }
            })());
    },
    isReady: function () {
      return tI;
    },
    run: tD,
    runTests: tX,
  },
  redis: {
    init: function () {
      return ((tF = !0), Promise.resolve());
    },
    isReady: function () {
      return tF;
    },
    run: tV,
    runTests: tG,
  },
  cpp: cU,
  raytracer: cU,
  music: cz,
  waves: cz,
  mysql: {
    init: function () {
      return nd
        ? Promise.resolve()
        : nh ||
            (nh = (async () => {
              try {
                let t = (await import(/* webpackChunkName: "rt-sqljs" */ "sql.js")).default;
                ((np = await t({ locateFile: () => "/sql-wasm.wasm" })), (nd = !0));
              } catch {
                nd = !1;
              }
            })());
    },
    isReady: function () {
      return nd;
    },
    run: ng,
    runTests: nb,
  },
  rust: {
    init: function () {
      return ny
        ? Promise.resolve()
        : nv ||
            (nv = new Promise((t, n) => {
              try {
                (((nw = new Worker("/workers/rust-worker.js", { type: "module" })).onmessage = (e) => {
                  e.data?.loaded && ((ny = !0), t());
                }),
                  (nw.onerror = (e) => {
                    ((nv = null), n(Error(String(e.message || e))));
                  }));
              } catch (e) {
                ((nv = null), n(e));
              }
            }));
    },
    isReady: function () {
      return ny;
    },
    run: nx,
    runTests: n$,
  },
  lean: {
    init: nE,
    isReady: function () {
      return n_;
    },
    run: nX,
    runTests: nj,
  },
  html: { init: nH, isReady: nV, run: nG, runTests: nq },
  css: { init: nH, isReady: nV, run: nG, runTests: nq },
  tailwind: {
    init: function () {
      return ((nZ = !0), Promise.resolve());
    },
    isReady: function () {
      return nZ;
    },
    run: nY,
    runTests: nK,
  },
  csharp: {
    init: nz,
    isReady: function () {
      return nB;
    },
    run: nU,
    runTests: nW,
  },
  java: {
    init: function () {
      return nJ
        ? Promise.resolve()
        : n0 ||
            (n0 = new Promise((t, n) => {
              try {
                (((nQ = new Worker("/workers/java-worker.js", { type: "module" })).onmessage = (e) => {
                  e.data?.loaded
                    ? ((nJ = !0), t())
                    : e.data?.error && !nJ && ((n0 = null), n(Error(e.data.error)));
                }),
                  (nQ.onerror = (e) => {
                    ((n0 = null), n(Error(String(e.message || e))));
                  }));
              } catch (e) {
                ((n0 = null), n(e));
              }
            }));
    },
    isReady: function () {
      return nJ;
    },
    run: n1,
    runTests: n2,
  },
  kotlin: {
    init: n8,
    isReady: function () {
      return n6;
    },
    run: ro,
    runTests: rl,
  },
  swift: {
    init: rc,
    isReady: function () {
      return ru;
    },
    run: rm,
    runTests: rg,
  },
  elixir: {
    init: ry,
    isReady: function () {
      return rb;
    },
    run: rW,
    runTests: rF,
  },
  scala: {
    init: rV,
    isReady: function () {
      return rH;
    },
    run: rK,
    runTests: rJ,
  },
  fsharp: {
    init: r0,
    isReady: function () {
      return rQ;
    },
    run: ii,
    runTests: is,
  },
  lua: {
    init: io,
    isReady: function () {
      return ia;
    },
    run: ig,
    runTests: ib,
  },
  perl: {
    init: iw,
    isReady: function () {
      return iy;
    },
    run: iL,
    runTests: iC,
  },
  ocaml: {
    init: iR,
    isReady: function () {
      return iN;
    },
    run: iH,
    runTests: iV,
  },
  x86: {
    init: function () {
      return ((se = !0), Promise.resolve());
    },
    isReady: function () {
      return se;
    },
    run: sn,
    runTests: sr,
  },
};
let cF = {
  init: function () {
    return l
      ? Promise.resolve()
      : u ||
          (u = (async () => {
            try {
              if (
                (await new Promise((e, t) => {
                  let n = document.createElement("script");
                  ((n.src = "/wasm_exec.js"),
                    (n.onload = () => e()),
                    (n.onerror = () => t(Error("Failed to load wasm_exec.js"))),
                    document.head.appendChild(n));
                }),
                !window.Go)
              )
                throw Error("Go WASM support not found");
              let e = new window.Go(),
                t = await WebAssembly.instantiateStreaming(fetch("/yaegi.wasm"), e.importObject);
              (e.run(t.instance), (l = !0));
            } catch {
              l = !1;
            }
          })());
  },
  isReady: function () {
    return l;
  },
  run: c,
  runTests: f,
};
export { cW as runners, cF as defaultRunner, v as postgresSchema };
