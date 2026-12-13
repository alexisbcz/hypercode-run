/**
 * arm64-emulator runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */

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

function R(e: any) {
  let t = e.toLowerCase();
  if (t in L) {
    let e = (L as any)[t];
    return "sp" === t
      ? {
          kind: "reg64",
          reg: e,
          sp: true,
        }
      : {
          kind: "reg64",
          reg: e,
        };
  }
  return t in C
    ? {
        kind: "reg32",
        reg: (C as any)[t],
      }
    : null;
}

function I(e: any) {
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

function M(e: any, t: any) {
  let n = e[t];
  if (!n) return null;
  let r = /^\[(\w+)\]$/.exec(n);
  if (r) {
    let n = r[1].toLowerCase(),
      i = (L as any)[n];
    if (undefined === i) return null;
    let s = "sp" === n,
      a = e[t + 1];
    if (a) {
      let e = I(a);
      if (null !== e)
        return {
          mem: {
            kind: "mem",
            base: i,
            offset: Number(e),
            preIndex: false,
            postIndex: true,
            useSP: s,
          },
          consumed: 2,
        };
    }
    return {
      mem: {
        kind: "mem",
        base: i,
        offset: 0,
        preIndex: false,
        postIndex: false,
        useSP: s,
      },
      consumed: 1,
    };
  }
  let i = /^\[(\w+),\s*#?(-?\d+|0x[0-9a-fA-F]+)\]!$/.exec(n);
  if (i) {
    let e = i[1].toLowerCase(),
      t = (L as any)[e];
    return undefined === t
      ? null
      : {
          mem: {
            kind: "mem",
            base: t,
            offset: parseInt(i[2]),
            preIndex: true,
            postIndex: false,
            useSP: "sp" === e,
          },
          consumed: 1,
        };
  }
  let s = /^\[(\w+)(?:,\s*#?(-?\d+|0x[0-9a-fA-F]+))?\]$/.exec(n);
  if (s) {
    let e = s[1].toLowerCase(),
      t = (L as any)[e];
    return undefined === t
      ? null
      : {
          mem: {
            kind: "mem",
            base: t,
            offset: s[2] ? parseInt(s[2]) : 0,
            preIndex: false,
            postIndex: false,
            useSP: "sp" === e,
          },
          consumed: 1,
        };
  }
  let a = /^\[(\w+),\s*(\w+)\]$/.exec(n);
  if (a) {
    let e = a[1].toLowerCase(),
      t = a[2].toLowerCase(),
      n = (L as any)[e],
      r = (L as any)[t] ?? (C as any)[t];
    return undefined === n || undefined === r
      ? null
      : {
          mem: {
            kind: "mem_reg",
            base: n,
            offsetReg: r,
            useSP: "sp" === e,
          },
          consumed: 1,
        };
  }
  return null;
}

function A(e: any) {
  let t = e.split("\n"),
    n = [],
    r = new Map(),
    i = new Map(),
    s = [],
    a = "text",
    o = [];
  for (let e = 0; e < t.length; e++) {
    let n = (function (e) {
      let t = false;
      for (let n = 0; n < e.length; n++) {
        let r = e[n];
        if (('"' === r && (t = !t), !t && (("/" === r && "/" === e[n + 1]) || ";" === r))) return e.slice(0, n);
      }
      return e;
    })(t[e]).trim();
    if (!n) continue;
    let r = {
        lineNum: e + 1,
      },
      i = /^(\w+):(.*)$/.exec(n);
    if (i && (((r as any).label = i[1]), !(n = i[2].trim()))) {
      o.push(r);
      continue;
    }
    if (n.startsWith(".")) {
      let e = /^\.(\w+)\s*(.*)$/.exec(n);
      if (e) {
        let t = e[1].toLowerCase(),
          n = e[2].trim();
        ("text" === t
          ? ((r as any).section = "text")
          : "data" === t
            ? ((r as any).section = "data")
            : "global" === t ||
              "globl" === t ||
              ((r as any).directive = {
                name: t,
                args: n,
              }),
          o.push(r));
        continue;
      }
    }
    let s = n.indexOf(" ");
    (-1 === s
      ? ((r as any).instruction = {
          mnemonic: n,
          operandsRaw: "",
        })
      : ((r as any).instruction = {
          mnemonic: n.slice(0, s),
          operandsRaw: n.slice(s + 1).trim(),
        }),
      o.push(r));
  }
  a = "text";
  let l = 0,
    u = 0;
  for (let e of o) {
    if (
      ((e as any).section && (a = (e as any).section),
      (e as any).label &&
        ("text" === a
          ? r.set((e as any).label, l)
          : (i.set((e as any).label, 5242880 + u), r.set((e as any).label, 5242880 + u))),
      "data" === a && (e as any).directive)
    )
      switch ((e as any).directive.name) {
        case "ascii":
          u += T((e as any).directive.args).length;
          break;
        case "asciz":
        case "string":
          u += T((e as any).directive.args).length + 1;
          break;
        case "byte":
          u += (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
          break;
        case "hword":
        case "short":
        case "2byte":
          u += 2 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
          break;
        case "word":
        case "4byte":
          u += 4 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
          break;
        case "quad":
        case "8byte":
          u += 8 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
          break;
        case "align":
        case "balign": {
          let t = parseInt((e as any).directive.args) || 4,
            n = u % t;
          0 !== n && (u += t - n);
          break;
        }
        case "skip":
        case "space":
          u += parseInt((e as any).directive.args) || 1;
      }
    ("text" === a && (e as any).instruction && l++,
      "text" === a &&
        (e as any).directive &&
        ("word" === (e as any).directive.name || "4byte" === (e as any).directive.name) &&
        l++);
  }
  for (let e of ((a = "text"), (u = 0), o)) {
    if (((e as any).section && (a = (e as any).section), "data" === a && (e as any).directive))
      switch ((e as any).directive.name) {
        case "ascii":
          for (let t of T((e as any).directive.args)) s.push(t);
          break;
        case "asciz":
        case "string":
          for (let t of T((e as any).directive.args)) s.push(t);
          s.push(0);
          break;
        case "byte":
          for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) s.push(255 & parseInt(t));
          break;
        case "hword":
        case "short":
        case "2byte":
          for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
            let e = parseInt(t);
            s.push(255 & e, (e >> 8) & 255);
          }
          break;
        case "word":
        case "4byte":
          for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
            let e = parseInt(t);
            s.push(255 & e, (e >> 8) & 255, (e >> 16) & 255, (e >> 24) & 255);
          }
          break;
        case "quad":
        case "8byte":
          for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
            let e = BigInt(t.startsWith("0x") ? t : parseInt(t));
            for (let t = 0; t < 8; t++) s.push(Number((e >> BigInt(8 * t)) & 255n));
          }
          break;
        case "align":
        case "balign": {
          let t = parseInt((e as any).directive.args) || 4;
          for (; s.length % t != 0;) s.push(0);
          break;
        }
        case "skip":
        case "space": {
          let t = (e as any).directive.args.split(",").map((e: any) => e.trim()),
            n = parseInt(t[0]) || 1,
            r = t[1] ? 255 & parseInt(t[1]) : 0;
          for (let e = 0; e < n; e++) s.push(r);
        }
      }
    if ("text" === a && (e as any).instruction) {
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
            t = (N as any)[e];
          if (undefined === t) throw Error(`Line ${n}: Unknown condition: ${e}`);
          return (
            s.push({
              kind: "cond",
              code: t,
            }),
            i[0] &&
              s.push({
                kind: "label",
                name: i[0],
              }),
            {
              op: "b.cond",
              operands: s,
              line: n,
            }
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
              s.push({
                kind: "imm",
                value: e,
              });
            }
            if (i[2]) {
              let e,
                t,
                n =
                  ((e = i[2].toLowerCase().trim()),
                  (t = /^(lsl|lsr|asr)\s+#?(\d+)$/.exec(e))
                    ? {
                        type: t[1],
                        amount: parseInt(t[2]),
                      }
                    : null);
              n &&
                s.push({
                  kind: "shift",
                  ...n,
                });
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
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
                if (null !== t)
                  s.push({
                    kind: "imm",
                    value: t,
                  });
                else throw Error(`Line ${n}: Invalid operand: ${i[e]}`);
              }
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          case "mul":
          case "sdiv":
          case "udiv":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          case "neg":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          case "mvn":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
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
              s.push({
                kind: "imm",
                value: e,
              });
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          }
          case "sxtw": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Invalid register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (!t) throw Error(`Line ${n}: Invalid register: ${i[1]}`);
            return (
              s.push(t),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "uxtb":
          case "uxth": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Invalid register: ${i[0]}`);
            s.push(e);
            let t = R(i[1]);
            if (!t) throw Error(`Line ${n}: Invalid register: ${i[1]}`);
            return (
              s.push(t),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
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
              s.push({
                kind: "imm",
                value: e,
              });
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          }
          case "madd":
          case "msub":
            for (let e of i) {
              let t = R(e);
              if (!t) throw Error(`Line ${n}: Expected register: ${e}`);
              s.push(t);
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          case "cset": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            s.push(e);
            let t = (N as any)[i[1].toLowerCase()];
            if (undefined === t) throw Error(`Line ${n}: Unknown condition: ${i[1]}`);
            return (
              s.push({
                kind: "cond",
                code: t,
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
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
            let e = (N as any)[i[3].toLowerCase()];
            if (undefined === e) throw Error(`Line ${n}: Unknown condition: ${i[3]}`);
            return (
              s.push({
                kind: "cond",
                code: e,
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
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
              return (
                s.push({
                  kind: "label",
                  name: e,
                }),
                {
                  op: r + "_label",
                  operands: s,
                  line: n,
                }
              );
            }
            let t = M(i, 1);
            if (!t) throw Error(`Line ${n}: Invalid memory operand: ${i.slice(1).join(", ")}`);
            return (
              s.push(t.mem),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "ldp":
          case "stp": {
            let e = R(i[0]),
              t = R(i[1]);
            if (!e || !t) throw Error(`Line ${n}: Expected two registers`);
            (s.push(e), s.push(t));
            let a = M(i, 2);
            if (!a) throw Error(`Line ${n}: Invalid memory operand: ${i.slice(2).join(", ")}`);
            return (
              s.push(a.mem),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "b":
          case "bl":
            return (
              s.push({
                kind: "label",
                name: i[0],
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          case "br":
          case "blr": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (
              s.push(e),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "ret":
            if (i[0]) {
              let e = R(i[0]);
              e && s.push(e);
            }
            return {
              op: r,
              operands: s,
              line: n,
            };
          case "cbz":
          case "cbnz": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (
              s.push(e),
              s.push({
                kind: "label",
                name: i[1],
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "svc": {
            let e = I(i[0]);
            if (null === e) throw Error(`Line ${n}: Expected immediate: ${i[0]}`);
            return (
              s.push({
                kind: "imm",
                value: e,
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          case "nop":
            return {
              op: r,
              operands: [],
              line: n,
            };
          case "adr":
          case "adrp": {
            let e = R(i[0]);
            if (!e) throw Error(`Line ${n}: Expected register: ${i[0]}`);
            return (
              s.push(e),
              s.push({
                kind: "label",
                name: i[1],
              }),
              {
                op: r,
                operands: s,
                line: n,
              }
            );
          }
          default:
            throw Error(`Line ${n}: Unknown instruction: ${e}`);
        }
      })((e as any).instruction.mnemonic, (e as any).instruction.operandsRaw, e.lineNum);
      n.push(t);
    }
    if (
      "text" === a &&
      (e as any).directive &&
      ("word" === (e as any).directive.name || "4byte" === (e as any).directive.name)
    ) {
      let t = (e as any).directive.args.trim(),
        r = t.startsWith("0x") || t.startsWith("0X") ? parseInt(t, 16) : parseInt(t, 10);
      n.push({
        op: "rawword",
        operands: [
          {
            kind: "imm",
            value: BigInt(r >>> 0),
          },
        ],
        line: e.lineNum,
      });
    }
  }
  return {
    instructions: n,
    dataSegment: new Uint8Array(s),
    dataBase: 5242880,
    labels: r,
    codeBase: 4194304,
  };
}

function T(e: any) {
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
  n = false;
  z = false;
  c = false;
  v = false;
  _sp = BigInt(6291200);
  reset() {
    (this.regs.fill(0n),
      (this.pc = 0),
      (this.n = false),
      (this.z = false),
      (this.c = false),
      (this.v = false),
      (this._sp = BigInt(6291200)));
  }
  getX(e: any) {
    return 31 === e ? 0n : this.regs[e];
  }
  setX(e: any, t: any) {
    31 !== e && (this.regs[e] = t);
  }
  getW(e: any) {
    return 31 === e ? 0 : Number(BigInt.asUintN(32, this.regs[e]));
  }
  setW(e: any, t: any) {
    31 !== e && (this.regs[e] = BigInt(t >>> 0));
  }
  getSP() {
    return this._sp;
  }
  setSP(e: any) {
    this._sp = e;
  }
  getXOrSP(e: any) {
    return 31 === e ? this._sp : this.regs[e];
  }
  setXOrSP(e: any, t: any) {
    if (31 === e) {
      this._sp = t;
      return;
    }
    this.regs[e] = t;
  }
  setFlags64(e: any) {
    let t = BigInt.asUintN(64, e);
    ((this.n = t >> 63n === 1n), (this.z = 0n === t));
  }
  setFlagsAddition(e: any, t: any) {
    let n = BigInt.asUintN(64, e + t);
    ((this.n = n >> 63n === 1n),
      (this.z = 0n === n),
      (this.c = BigInt.asUintN(65, BigInt.asUintN(64, e) + BigInt.asUintN(64, t)) > 0xffffffffffffffffn));
    let r = BigInt.asIntN(64, e),
      i = BigInt.asIntN(64, t),
      s = BigInt.asIntN(64, n);
    this.v = (r >= 0n && i >= 0n && s < 0n) || (r < 0n && i < 0n && s >= 0n);
  }
  setFlagsSubtraction(e: any, t: any) {
    let n = BigInt.asUintN(64, (e - t) as any);
    ((this.n = n >> 63n === 1n), (this.z = 0n === n), (this.c = BigInt.asUintN(64, e) >= BigInt.asUintN(64, t)));
    let r = BigInt.asIntN(64, e),
      i = BigInt.asIntN(64, t),
      s = BigInt.asIntN(64, n);
    this.v = (r >= 0n && i < 0n && s < 0n) || (r < 0n && i >= 0n && s >= 0n);
  }
  setFlagsAddition32(e: any, t: any) {
    let n = BigInt.asUintN(32, e) + BigInt.asUintN(32, t),
      r = BigInt.asUintN(32, n);
    ((this.n = r >> 31n === 1n), (this.z = 0n === r), (this.c = n > 4294967295n));
    let i = BigInt.asIntN(32, e),
      s = BigInt.asIntN(32, t),
      a = BigInt.asIntN(32, r);
    this.v = (i >= 0n && s >= 0n && a < 0n) || (i < 0n && s < 0n && a >= 0n);
  }
  setFlagsSubtraction32(e: any, t: any) {
    let n = BigInt.asUintN(32, BigInt.asUintN(32, e) - BigInt.asUintN(32, t));
    ((this.n = n >> 31n === 1n), (this.z = 0n === n), (this.c = BigInt.asUintN(32, e) >= BigInt.asUintN(32, t)));
    let r = BigInt.asIntN(32, e),
      i = BigInt.asIntN(32, t),
      s = BigInt.asIntN(32, n);
    this.v = (r >= 0n && i < 0n && s < 0n) || (r < 0n && i >= 0n && s >= 0n);
  }
  checkCondition(e: any) {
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
        return true;
      default:
        return false;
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
  offset(e: any) {
    let t = e - 4194304;
    if (t < 0 || t >= 2097152) throw Error(`Memory access out of bounds: 0x${e.toString(16)}`);
    return t;
  }
  readByte(e: any) {
    return this.view.getUint8(this.offset(e));
  }
  writeByte(e: any, t: any) {
    this.view.setUint8(this.offset(e), 255 & t);
  }
  read32(e: any) {
    return this.view.getInt32(this.offset(e), true);
  }
  write32(e: any, t: any) {
    this.view.setInt32(this.offset(e), t, true);
  }
  read64(e: any) {
    return this.view.getBigInt64(this.offset(e), true);
  }
  write64(e: any, t: any) {
    this.view.setBigInt64(this.offset(e), t, true);
  }
  readU16(e: any) {
    return this.view.getUint16(this.offset(e), true);
  }
  writeU16(e: any, t: any) {
    this.view.setUint16(this.offset(e), 65535 & t, true);
  }
  readU32(e: any) {
    return this.view.getUint32(this.offset(e), true);
  }
  writeU32(e: any, t: any) {
    this.view.setUint32(this.offset(e), t >>> 0, true);
  }
  writeBytes(e: any, t: any) {
    let n = this.offset(e);
    new Uint8Array(this.buf, n, t.length).set(t);
  }
  readBytes(e: any, t: any) {
    let n = this.offset(e);
    return new Uint8Array(this.buf.slice(n, n + t));
  }
}

let j = new TextDecoder();

let O = new TextEncoder();

function B(e: any) {
  let t = new ArrayBuffer(8);
  return (new DataView(t).setBigUint64(0, BigInt.asUintN(64, e), true), new DataView(t).getFloat64(0, true));
}

function P(e: any) {
  let t = new ArrayBuffer(8);
  return (new DataView(t).setFloat64(0, e, true), new DataView(t).getBigUint64(0, true));
}

function z(e: any) {
  if ("reg64" === e.kind || "reg32" === e.kind) return e.reg;
  throw Error(`Expected register operand, got ${e.kind}`);
}

function U(e: any) {
  return "reg64" === e.kind && true === e.sp;
}

function W(e: any, t: any) {
  let n = z(e);
  return U(e) ? t.getSP() : "reg32" === e.kind ? BigInt(t.getW(n)) : t.getX(n);
}

function F(e: any, t: any, n: any) {
  let r = z(e);
  U(e) ? t.setSP(n) : "reg32" === e.kind ? t.setW(r, Number(BigInt.asUintN(32, n))) : t.setX(r, n);
}

function H(e: any) {
  if ("imm" === e.kind) return e.value;
  throw Error(`Expected immediate operand, got ${e.kind}`);
}

function V(e: any, t: any) {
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
  return {
    addr: i,
    preWrite: null,
    postWrite: null,
  };
}

function G(e: any) {
  let t = new D(),
    n = new X(),
    r = new Float64Array(32),
    i = "";
  (e.dataSegment.length > 0 && n.writeBytes(e.dataBase, e.dataSegment), (t.pc = e.labels.get("_start") ?? 0));
  let s = 0;
  for (; t.pc >= 0 && t.pc < e.instructions.length;) {
    if (s++ > 5e6)
      return {
        stdout: i,
        error: "Execution limit exceeded (infinite loop?)",
        exitCode: 1,
      };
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
            "reg32" === o[0].kind ? t.setW(e, Number(BigInt.asUintN(32, n))) : t.setX(e, BigInt.asUintN(64, n)));
          break;
        }
        case "movn": {
          let e = z(o[0]),
            n = H(o[1]);
          o[2]?.kind === "shift" && "lsl" === o[2].type && (n <<= BigInt(o[2].amount));
          let r = BigInt.asUintN(64, ~n as any);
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
          ((e = "imm" === o[2].kind ? o[2].value : W(o[2], t)), F(o[0], t, BigInt.asUintN(64, (n - e) as any)));
          break;
        }
        case "subs": {
          let e,
            n = z(o[0]),
            r = z(o[1]),
            i = t.getX(r);
          e = "imm" === o[2].kind ? o[2].value : t.getX(z(o[2]));
          let s = BigInt.asUintN(64, (i - e) as any);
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
          t.setX(e, BigInt.asUintN(64, -n as any));
          break;
        }
        case "and": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, (r & e) as any)));
          break;
        }
        case "ands": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]));
          let i = BigInt.asUintN(64, (r & e) as any);
          (t.setX(n, i), t.setFlags64(i));
          break;
        }
        case "orr": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, (r | e) as any)));
          break;
        }
        case "eor": {
          let e,
            n = z(o[0]),
            r = t.getX(z(o[1]));
          ((e = "imm" === o[2].kind ? BigInt.asUintN(64, o[2].value) : t.getX(z(o[2]))),
            t.setX(n, BigInt.asUintN(64, (r ^ e) as any)));
          break;
        }
        case "mvn": {
          let e = z(o[0]),
            n = t.getX(z(o[1]));
          t.setX(e, BigInt.asUintN(64, ~n as any));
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
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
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
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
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
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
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
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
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
          let r = BigInt.asUintN(64, (n & e) as any);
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
            n = t.checkCondition(e) ? W(o[1], t) : BigInt.asUintN(64, ~W(o[2], t) as any);
          F(o[0], t, n);
          break;
        }
        case "csneg": {
          let e = o[3].code,
            n = t.checkCondition(e) ? W(o[1], t) : BigInt.asUintN(64, -W(o[2], t) as any);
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
          if (undefined === n) throw Error(`Line ${a.line}: Undefined label: ${t}`);
          l = n;
          break;
        }
        case "bl": {
          let n = o[0].name,
            r = e.labels.get(n);
          if (undefined === r) throw Error(`Line ${a.line}: Undefined label: ${n}`);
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
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.checkCondition(n) && (l = i);
          break;
        }
        case "cbz": {
          let n = t.getX(z(o[0])),
            r = o[1].name,
            i = e.labels.get(r);
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          0n === n && (l = i);
          break;
        }
        case "cbnz": {
          let n = t.getX(z(o[0])),
            r = o[1].name,
            i = e.labels.get(r);
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          0n !== n && (l = i);
          break;
        }
        case "svc": {
          let e = (function (e, t) {
            let n = Number(BigInt.asUintN(64, e.getX(8))),
              r = {
                exit: false,
                exitCode: 0,
                stdout: "",
              };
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
                ((r.exit = true), (r.exitCode = Number(BigInt.asIntN(64, e.getX(0)))));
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
          if ((e.stdout && (i += e.stdout), e.exit))
            return {
              stdout: i,
              error: "",
              exitCode: e.exitCode,
            };
          break;
        }
        case "adr":
        case "adrp": {
          let n = z(o[0]),
            r = o[1].name,
            i = e.labels.get(r);
          if (undefined === i) throw Error(`Line ${a.line}: Undefined label: ${r}`);
          t.setX(n, BigInt(i));
          break;
        }
        case "nop":
          break;
        case "rawword": {
          let e = Number(H(o[0]));
          void (function (e, t, n, r) {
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
              (new DataView(r).setFloat64(0, t[(e >> 5) & 31], true),
                n.setX(31 & e, new DataView(r).getBigUint64(0, true)));
              return;
            }
            if ((0xfffffc00 & e) >>> 0 == 0x9e670000) {
              let r = new ArrayBuffer(8);
              (new DataView(r).setBigUint64(0, BigInt.asUintN(64, n.getX((e >> 5) & 31)), true),
                (t[31 & e] = new DataView(r).getFloat64(0, true)));
              return;
            }
            if ((0xffe0fc00 & e) == 0x1e201000) {
              let n = (e >> 13) & 255,
                r =
                  (BigInt((n >> 7) & 1) << 63n) |
                  (BigInt(((n >> 6) & 1 ? 1020 : 1024) | ((n >> 4) & 3)) << 52n) |
                  BigInt((15 & n) << 48),
                i = new ArrayBuffer(8);
              (new DataView(i).setBigUint64(0, r, true), (t[31 & e] = new DataView(i).getFloat64(0, true)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xfd400000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = r.readBytes(s + 8 * ((e >> 10) & 4095), 8);
              t[31 & e] = new DataView(a.buffer, a.byteOffset, 8).getFloat64(0, true);
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xfd000000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = new ArrayBuffer(8);
              (new DataView(a).setFloat64(0, t[31 & e], true),
                r.writeBytes(s + 8 * ((e >> 10) & 4095), new Uint8Array(a)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xbd000000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = new ArrayBuffer(4);
              (new DataView(a).setFloat32(0, t[31 & e], true),
                r.writeBytes(s + 4 * ((e >> 10) & 4095), new Uint8Array(a)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xbd400000) {
              let i = (e >> 5) & 31,
                s = 31 === i ? Number(n.getSP()) : Number(n.getX(i)),
                a = r.readBytes(s + 4 * ((e >> 10) & 4095), 4);
              t[31 & e] = new DataView(a.buffer, a.byteOffset, 4).getFloat32(0, true);
              return;
            }
            if ((0xffe00c00 & e) >>> 0 == 0xfc000000) {
              let i = (e >> 5) & 31,
                s = (e >> 12) & 511;
              256 & s && (s |= -512);
              let a = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + s,
                o = new ArrayBuffer(8);
              (new DataView(o).setFloat64(0, t[31 & e], true), r.writeBytes(a, new Uint8Array(o)));
              return;
            }
            if ((0xffe00c00 & e) >>> 0 == 0xfc400000) {
              let i = (e >> 5) & 31,
                s = (e >> 12) & 511;
              256 & s && (s |= -512);
              let a = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + s,
                o = r.readBytes(a, 8);
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, true);
              return;
            }
            if ((0xffc00000 & e) == 0x6d000000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(8);
              (new DataView(l).setFloat64(0, t[31 & e], true), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(8);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], true), r.writeBytes(o + 8, new Uint8Array(u)));
              return;
            }
            if ((0xffc00000 & e) == 0x6d400000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true);
              let u = r.readBytes(o + 8, 8);
              t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, true);
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xad000000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(16);
              (new DataView(l).setFloat64(0, t[31 & e], true), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(16);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], true), r.writeBytes(o + 16, new Uint8Array(u)));
              return;
            }
            if ((0xffc00000 & e) >>> 0 == 0xad400000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 16 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = r.readBytes(o, 8);
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true);
              let u = r.readBytes(o + 16, 8);
              t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, true);
              return;
            }
            if ((0xffc00000 & e) == 0x6d800000) {
              let i = (e >> 5) & 31,
                s = (e >> 15) & 127;
              64 & s && (s |= -128);
              let a = 8 * s,
                o = (31 === i ? Number(n.getSP()) : Number(n.getX(i))) + a,
                l = new ArrayBuffer(8);
              (new DataView(l).setFloat64(0, t[31 & e], true), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(8);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], true),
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
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, true);
              let l = r.readBytes(a + 8, 8);
              ((t[(e >> 10) & 31] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true)),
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
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true);
              let u = r.readBytes(o + 8, 8);
              ((t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, true)),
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
              (new DataView(l).setFloat64(0, t[31 & e], true), r.writeBytes(o, new Uint8Array(l)));
              let u = new ArrayBuffer(16);
              (new DataView(u).setFloat64(0, t[(e >> 10) & 31], true),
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
              t[31 & e] = new DataView(o.buffer, o.byteOffset, 8).getFloat64(0, true);
              let l = r.readBytes(a + 16, 8);
              ((t[(e >> 10) & 31] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true)),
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
              t[31 & e] = new DataView(l.buffer, l.byteOffset, 8).getFloat64(0, true);
              let u = r.readBytes(o + 16, 8);
              ((t[(e >> 10) & 31] = new DataView(u.buffer, u.byteOffset, 8).getFloat64(0, true)),
                31 === i ? n.setSP(BigInt(o)) : n.setX(i, BigInt(o)));
              return;
            }
            if ((0xff200c00 & e) == 0x1e200c00) {
              let r = (e >> 12) & 15,
                i = false;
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
                  i = true;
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
            (0xfffffc00 & e) >>> 0 == 0x9e790000 && n.setX(31 & e, BigInt(Math.trunc(Math.max(0, t[(e >> 5) & 31]))));
          })(e, r, t, n);
          break;
        }
        default:
          throw Error(`Line ${a.line}: Unimplemented instruction: ${a.op}`);
      }
    } catch (e) {
      return {
        stdout: i,
        error: e instanceof Error ? e.message : String(e),
        exitCode: 1,
      };
    }
    t.pc = l;
  }
  return {
    stdout: i,
    error: "",
    exitCode: 0,
  };
}

export { A, G };
