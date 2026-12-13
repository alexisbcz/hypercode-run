/**
 * x86 runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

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

function iK(e: any) {
  let t = false;
  for (let n = 0; n < e.length; n++) {
    let r = e[n];
    if ((('"' === r || "'" === r) && (t = !t), !t && ";" === r)) return e.slice(0, n);
  }
  return e;
}

function iJ(e: any) {
  let t = e.toLowerCase();
  return t in iG
    ? {
        kind: "reg",
        reg: (iG as any)[t],
        size: "r64",
      }
    : t in iq
      ? {
          kind: "reg",
          reg: (iq as any)[t],
          size: "r32",
        }
      : t in iZ
        ? {
            kind: "reg",
            reg: (iZ as any)[t],
            size: "r16",
          }
        : t in iY
          ? {
              kind: "reg",
              reg: (iY as any)[t],
              size: "r8",
            }
          : null;
}

function iQ(e: any) {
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

function i0(e: any) {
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

function i1(e: any, t: any, n: any, r: any) {
  let i,
    { size: s, rest: a } = (i = e.toLowerCase().trim()).startsWith("qword ")
      ? {
          size: "r64",
          rest: e.slice(6).trim(),
        }
      : i.startsWith("dword ")
        ? {
            size: "r32",
            rest: e.slice(6).trim(),
          }
        : i.startsWith("word ")
          ? {
              size: "r16",
              rest: e.slice(5).trim(),
            }
          : i.startsWith("byte ")
            ? {
                size: "r8",
                rest: e.slice(5).trim(),
              }
            : i.startsWith("qword ptr ")
              ? {
                  size: "r64",
                  rest: e.slice(10).trim(),
                }
              : i.startsWith("dword ptr ")
                ? {
                    size: "r32",
                    rest: e.slice(10).trim(),
                  }
                : i.startsWith("word ptr ")
                  ? {
                      size: "r16",
                      rest: e.slice(9).trim(),
                    }
                  : i.startsWith("byte ptr ")
                    ? {
                        size: "r8",
                        rest: e.slice(9).trim(),
                      }
                    : {
                        size: null,
                        rest: e,
                      };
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
        ("+" === t || "-" === t) && e > 0 ? (f.trim() && c.push(f.trim()), (f = "-" === t ? "-" : "")) : (f += t);
      }
      for (let e of (f.trim() && c.push(f.trim()), c)) {
        let i = /^(-?)(\w+)\s*\*\s*(\d+)$/.exec(e);
        if (i) {
          let e = i[2].toLowerCase(),
            t = (iG as any)[e] ?? (iq as any)[e];
          if (undefined !== t) {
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
      return {
        kind: "mem",
        base: a,
        index: o,
        scale: l,
        disp: u,
        size: "r64",
        baseLabel: r,
      };
    })(a, n, r);
    if (e && "mem" === e.kind) return (s && (e.size = s), e);
  }
  let o = iJ(a);
  if (o) return o;
  if (r.has(a))
    return {
      kind: "imm",
      value: r.get(a),
    };
  let l = iQ(a);
  if (null !== l)
    return {
      kind: "imm",
      value: l,
    };
  if (/^[a-zA-Z_]\w*$/.test(a))
    return {
      kind: "label",
      name: a,
    };
  throw Error(`Line ${t}: Invalid operand: ${e}`);
}

class i2 {
  regs = new BigInt64Array(16);
  rip = 0;
  cf = false;
  zf = false;
  sf = false;
  of = false;
  constructor() {
    this.regs[4] = BigInt(6291200);
  }
  reset() {
    (this.regs.fill(0n),
      (this.regs[4] = BigInt(6291200)),
      (this.rip = 0),
      (this.cf = false),
      (this.zf = false),
      (this.sf = false),
      (this.of = false));
  }
  get64(e: any) {
    return BigInt.asUintN(64, this.regs[e]);
  }
  set64(e: any, t: any) {
    this.regs[e] = BigInt.asIntN(64, t);
  }
  get32(e: any) {
    return Number(BigInt.asUintN(32, this.regs[e]));
  }
  set32(e: any, t: any) {
    this.regs[e] = BigInt(t >>> 0);
  }
  get16(e: any) {
    return Number(BigInt.asUintN(16, this.regs[e]));
  }
  set16(e: any, t: any) {
    let n = BigInt.asUintN(64, this.regs[e]);
    this.regs[e] = BigInt.asIntN(64, (n & ~65535n) | BigInt(65535 & t));
  }
  get8(e: any) {
    return e >= 16
      ? Number((BigInt.asUintN(64, this.regs[e - 16]) >> 8n) & 255n)
      : Number(BigInt.asUintN(8, this.regs[e]));
  }
  set8(e: any, t: any) {
    if (e >= 16) {
      let n = e - 16,
        r = BigInt.asUintN(64, this.regs[n]);
      this.regs[n] = BigInt.asIntN(64, (r & ~65280n) | (BigInt(255 & t) << 8n));
      return;
    }
    let n = BigInt.asUintN(64, this.regs[e]);
    this.regs[e] = BigInt.asIntN(64, (n & ~255n) | BigInt(255 & t));
  }
  setFlagsArith64(e: any, t: any, n: any, r: any) {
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
  setFlagsLogic64(e: any) {
    let t = BigInt.asUintN(64, e);
    ((this.sf = t >> 63n === 1n), (this.zf = 0n === t), (this.cf = false), (this.of = false));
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
  readU64(e: any) {
    return this.view.getBigUint64(this.offset(e), true);
  }
  writeU64(e: any, t: any) {
    this.view.setBigUint64(this.offset(e), BigInt.asUintN(64, t), true);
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

let i8 = new TextDecoder();

function i4(e: any, t: any, n: any, r: any, i: any) {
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
      if (undefined === t) throw Error(`Undefined label: ${e.name}`);
      return BigInt(t);
    }
  }
  throw Error(`Cannot read operand: ${e.kind}`);
}

function i3(e: any, t: any, n: any, r: any, i: any, s: any) {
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

function i5(e: any, t: any, n: any, r: any) {
  let i = e.disp;
  if (e.baseLabel)
    if (r.has(e.baseLabel)) i += Number(r.get(e.baseLabel));
    else {
      let t = n.get(e.baseLabel);
      if (undefined === t) throw Error(`Undefined label: ${e.baseLabel}`);
      i += t;
    }
  return (
    e.base >= 0 && (i += Number(BigInt.asUintN(64, t.get64(e.base)))),
    e.index >= 0 && (i += Number(BigInt.asUintN(64, t.get64(e.index))) * e.scale),
    i
  );
}

function i9(e: any, t: any) {
  "mem" === e.kind && "reg" === t.kind ? (e.size = t.size) : "mem" === t.kind && "reg" === e.kind && (t.size = e.size);
}

function i7(e: any, t: any, n: any) {
  if ("label" === e.kind) {
    let n = t.get(e.name);
    if (undefined === n) throw Error(`Undefined label: ${e.name}`);
    return n;
  }
  if ("imm" === e.kind) return Number(e.value);
  if ("reg" === e.kind) throw Error("Indirect jumps via register not yet supported");
  throw Error(`Invalid jump target: ${e.kind}`);
}

let se = false;

function st(e: any) {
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
          let r = {
              lineNum: e + 1,
            },
            s = /^(\w+)\s+equ\s+(.+)$/i.exec(n);
          if (s) {
            let e = iQ(s[2].trim());
            if (null !== e) {
              (((r as any).equ = {
                name: s[1],
                value: e,
              }),
                i.set(s[1], e),
                u.add(s[1]),
                l.push(r));
              continue;
            }
          }
          let a = /^(\w+):(.*)$/.exec(n);
          if (a && (((r as any).label = a[1]), !(n = a[2].trim()))) {
            l.push(r);
            continue;
          }
          let o = /^section\s+\.(\w+)/i.exec(n);
          if (o) {
            let e = o[1].toLowerCase();
            ("text" === e
              ? ((r as any).section = "text")
              : "data" === e
                ? ((r as any).section = "data")
                : "bss" === e && ((r as any).section = "bss"),
              l.push(r));
            continue;
          }
          if (/^global\s+/i.test(n)) {
            l.push(r);
            continue;
          }
          if (!(r as any).label) {
            let e = /^(\w+)\s+(db|dw|dd|dq)\s+(.+)$/i.exec(n);
            if (e) {
              (((r as any).label = e[1]),
                ((r as any).directive = {
                  name: e[2].toLowerCase(),
                  args: e[3],
                }),
                l.push(r));
              continue;
            }
          }
          let c = /^(db|dw|dd|dq)\s+(.+)$/i.exec(n);
          if (c) {
            (((r as any).directive = {
              name: c[1].toLowerCase(),
              args: c[2],
            }),
              l.push(r));
            continue;
          }
          let f = n.indexOf(" ");
          (-1 === f
            ? ((r as any).instruction = {
                mnemonic: n,
                operandsRaw: "",
              })
            : ((r as any).instruction = {
                mnemonic: n.slice(0, f),
                operandsRaw: n.slice(f + 1).trim(),
              }),
            l.push(r));
        }
        o = "text";
        let c = 0,
          f = 0;
        for (let e of l)
          if (((e as any).section && (o = (e as any).section), !(e as any).equ)) {
            if (
              ((e as any).label &&
                ("text" === o
                  ? r.set((e as any).label, c)
                  : (s.set((e as any).label, 5242880 + f), r.set((e as any).label, 5242880 + f))),
              ("data" === o || "bss" === o) && (e as any).directive)
            )
              switch ((e as any).directive.name) {
                case "db":
                  f += i0((e as any).directive.args).length;
                  break;
                case "dw":
                  f += 2 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
                  break;
                case "dd":
                  f += 4 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
                  break;
                case "dq":
                  f += 8 * (e as any).directive.args.split(",").map((e: any) => e.trim()).length;
              }
            "text" === o && (e as any).instruction && c++;
          }
        for (let e of ((o = "text"), l)) {
          if (((e as any).section && (o = (e as any).section), ("data" === o || "bss" === o) && (e as any).directive))
            switch ((e as any).directive.name) {
              case "db":
                for (let t of i0((e as any).directive.args)) a.push(t);
                break;
              case "dw":
                for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
                  let e = parseInt(t);
                  a.push(255 & e, (e >> 8) & 255);
                }
                break;
              case "dd":
                for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
                  let e = parseInt(t);
                  a.push(255 & e, (e >> 8) & 255, (e >> 16) & 255, (e >> 24) & 255);
                }
                break;
              case "dq":
                for (let t of (e as any).directive.args.split(",").map((e: any) => e.trim())) {
                  let e = BigInt(t.startsWith("0x") ? t : parseInt(t));
                  for (let t = 0; t < 8; t++) a.push(Number((e >> BigInt(8 * t)) & 255n));
                }
            }
          if ("text" === o && (e as any).instruction) {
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
                return {
                  op: s,
                  operands: [],
                  line: n,
                };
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
                return (
                  o.push(i1(a[0], n, r, i)),
                  {
                    op: s,
                    operands: o,
                    line: n,
                  }
                );
              if ("imul" === s && a.length >= 2) {
                for (let e of a) o.push(i1(e, n, r, i));
                return {
                  op: s,
                  operands: o,
                  line: n,
                };
              }
              if (2 === a.length)
                return (
                  o.push(i1(a[0], n, r, i)),
                  o.push(i1(a[1], n, r, i)),
                  {
                    op: s,
                    operands: o,
                    line: n,
                  }
                );
              if (3 === a.length) {
                for (let e of a) o.push(i1(e, n, r, i));
                return {
                  op: s,
                  operands: o,
                  line: n,
                };
              }
              if (0 === a.length)
                return {
                  op: s,
                  operands: [],
                  line: n,
                };
              if (1 === a.length)
                return (
                  o.push(i1(a[0], n, r, i)),
                  {
                    op: s,
                    operands: o,
                    line: n,
                  }
                );
              throw Error(`Line ${n}: Cannot parse instruction: ${e} ${t}`);
            })((e as any).instruction.mnemonic, (e as any).instruction.operandsRaw, e.lineNum, u, i);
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
        (e.dataSegment.length > 0 && n.writeBytes(e.dataBase, e.dataSegment), (t.rip = e.labels.get("_start") ?? 0));
        let i = 0;
        for (; t.rip >= 0 && t.rip < e.instructions.length;) {
          if (i++ > 5e6)
            return {
              stdout: r,
              error: "Execution limit exceeded (infinite loop?)",
              exitCode: 1,
            };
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
                  let r = e.labels.get((a[1] as any).name);
                  if (undefined === r) throw Error(`Line ${s.line}: Undefined label: ${(a[1] as any).name}`);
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
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsArith64(s, r, i, false));
                break;
              }
              case "sub": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, (r - i) as any);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsArith64(s, r, i, true));
                break;
              }
              case "inc": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, r + 1n);
                i3(a[0], t, n, e.labels, e.equLabels, i);
                let s = t.cf;
                (t.setFlagsArith64(i, r, 1n, false), (t.cf = s));
                break;
              }
              case "dec": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, r - 1n);
                i3(a[0], t, n, e.labels, e.equLabels, i);
                let s = t.cf;
                (t.setFlagsArith64(i, r, 1n, true), (t.cf = s));
                break;
              }
              case "neg": {
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = BigInt.asUintN(64, -r as any);
                (i3(a[0], t, n, e.labels, e.equLabels, i), t.setFlagsArith64(i, 0n, r, true));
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
                let i = BigInt.asIntN(128, (BigInt.asIntN(64, t.get64(2)) << 64n) | BigInt.asUintN(64, t.get64(0))),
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
                  s = BigInt.asUintN(64, (r & i) as any);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "or": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, (r | i) as any);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "xor": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, (r ^ i) as any);
                (i3(a[0], t, n, e.labels, e.equLabels, s), t.setFlagsLogic64(s));
                break;
              }
              case "not": {
                let r = i4(a[0], t, n, e.labels, e.equLabels);
                i3(a[0], t, n, e.labels, e.equLabels, BigInt.asUintN(64, ~r as any));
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
                let r = BigInt.asUintN(64, i4(a[0], t, n, e.labels, e.equLabels) as any),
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
                  s = BigInt.asUintN(64, (r - i) as any);
                t.setFlagsArith64(s, r, i, true);
                break;
              }
              case "test": {
                i9(a[0], a[1]);
                let r = i4(a[0], t, n, e.labels, e.equLabels),
                  i = i4(a[1], t, n, e.labels, e.equLabels),
                  s = BigInt.asUintN(64, (r & i) as any);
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
                    r = {
                      exit: false,
                      exitCode: 0,
                      stdout: "",
                    };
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
                      ((r.exit = true), (r.exitCode = Number(BigInt.asIntN(64, e.get64(7)))));
                      break;
                    default:
                      throw Error(`Unsupported syscall: ${n}`);
                  }
                  return r;
                })(t, n);
                if ((e.stdout && (r += e.stdout), e.exit))
                  return {
                    stdout: r,
                    error: "",
                    exitCode: e.exitCode,
                  };
                break;
              }
              case "nop":
                break;
              default:
                throw Error(`Line ${s.line}: Unimplemented instruction: ${s.op}`);
            }
          } catch (e) {
            return {
              stdout: r,
              error: e instanceof Error ? e.message : String(e),
              exitCode: 1,
            };
          }
          t.rip = o;
        }
        return {
          stdout: r,
          error: "",
          exitCode: 0,
        };
      })(t);
    return {
      stdout: n.stdout,
      error: n.error,
    };
  } catch (e) {
    return {
      stdout: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function sn(e: any) {
  let t = st(e);
  return {
    stdout: t.stdout,
    stderr: "",
    error: t.error,
  };
}

async function sr(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = st(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({
      name: r.name,
      passed: !i && t.stdout === r.expected,
      actual: s,
      expected: r.expected,
    });
  }
  return n;
}

export const x86Runner: Runner = {
  init: function () {
    return ((se = true), Promise.resolve());
  },
  isReady: function () {
    return se;
  },
  run: sn,
  runTests: sr,
};
