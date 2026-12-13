/**
 * swift runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 *
 * This is a line-based Swift -> JavaScript transpiler (not a real parser): each
 * Swift line is rewritten with regexes and small bracket-aware scanners, then
 * the resulting JS runs via Function().
 */
import type { Runner } from "./types";

let ru = false;

async function rc() {
  ru = true;
}

// JS prelude shared by every program. User code runs inside a nested function
// (see transpileSwift) so its declarations may shadow these helpers.
let rf = `
const __output = [];
// FIX(swift): print(separator:terminator:) labels become these marker arguments.
const __SEPARATOR = Symbol("separator");
const __TERMINATOR = Symbol("terminator");
// FIX(swift): Swift-style formatting (quoted strings inside collections, dictionaries, description).
function __describe(v, nested) {
  if (v === true) return 'true';
  if (v === false) return 'false';
  if (v === null || v === undefined) return 'nil';
  if (typeof v === 'string') return nested ? JSON.stringify(v) : v;
  if (Array.isArray(v)) return '[' + v.map(x => __describe(x, true)).join(', ') + ']';
  if (typeof v === 'object') {
    if (typeof v.description === 'string') return v.description;
    if (Object.getPrototypeOf(v) === Object.prototype) {
      const entries = Object.entries(v);
      if (!entries.length) return '[:]';
      return '[' + entries.map(([k, x]) => JSON.stringify(k) + ': ' + __describe(x, true)).join(', ') + ']';
    }
  }
  return String(v);
}
function print(...args) {
  let separator = ' ', terminator = '\\n';
  const parts = [];
  for (let k = 0; k < args.length; k++) {
    if (args[k] === __SEPARATOR) { separator = String(args[++k]); continue; }
    if (args[k] === __TERMINATOR) { terminator = String(args[++k]); continue; }
    parts.push(__describe(args[k], false));
  }
  __output.push(parts.join(separator) + terminator);
}
// FIX(swift): common Swift standard-library functions and conversions.
function Int(v) {
  if (typeof v === 'string') { const t = v.trim(); return /^[+-]?\\d+$/.test(t) ? parseInt(t, 10) : null; }
  return Math.trunc(Number(v));
}
function Double(v) {
  if (typeof v === 'string') { const n = Number(v.trim()); return v.trim() === '' || Number.isNaN(n) ? null : n; }
  return Number(v);
}
function Float(v) { return Double(v); }
function Character(v) { return String(v); }
function abs(x) { return Math.abs(x); }
function min(...a) { return Math.min(...a); }
function max(...a) { return Math.max(...a); }
function sqrt(x) { return Math.sqrt(x); }
function pow(a, b) { return Math.pow(a, b); }
function floor(x) { return Math.floor(x); }
function ceil(x) { return Math.ceil(x); }
function round(x) { return Math.round(x); }
function readLine() { return null; }
function __toArray(v) { return v === undefined ? [] : Array.from(v); }
function __toString(v) { return Array.isArray(v) ? v.join('') : __describe(v, false); }
function __range(lo, hi, inclusive) { const out = []; for (let k = lo; inclusive ? k <= hi : k < hi; k++) out.push(k); return out; }
function __iterate(v) { if (v == null) return []; return typeof v[Symbol.iterator] === 'function' ? v : Object.entries(v); }
function __isPlainObject(v) { return v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype; }
function __count(v) {
  if (Array.isArray(v) || typeof v === 'string') return v.length;
  if (v instanceof Map || v instanceof Set) return v.size;
  if (__isPlainObject(v)) return Object.keys(v).length;
  return v.count;
}
function __isEmpty(v) {
  if (Array.isArray(v) || typeof v === 'string' || v instanceof Map || v instanceof Set || __isPlainObject(v)) return __count(v) === 0;
  return v.isEmpty;
}
function __first(v) { return Array.isArray(v) || typeof v === 'string' ? v[0] : v.first; }
function __last(v) { return Array.isArray(v) || typeof v === 'string' ? v[v.length - 1] : v.last; }
function __keys(v) { return __isPlainObject(v) ? Object.keys(v) : v instanceof Map ? [...v.keys()] : v.keys; }
function __values(v) { return __isPlainObject(v) ? Object.values(v) : v instanceof Map ? [...v.values()] : v.values; }
function __contains(c, x) { if (typeof c.includes === 'function') return c.includes(x); if (c instanceof Set || c instanceof Map) return c.has(x); return x in c; }
function __comparator(less) { return (a, b) => (less(a, b) ? -1 : less(b, a) ? 1 : 0); }
function __sorted(v, less) { return Array.from(v).sort(__comparator(less || ((a, b) => a < b))); }
function __reversed(v) { return Array.from(v).reverse(); }
function __min(v) { const a = Array.from(v); return a.length ? a.reduce((m, x) => (x < m ? x : m)) : null; }
function __max(v) { const a = Array.from(v); return a.length ? a.reduce((m, x) => (x > m ? x : m)) : null; }
function __optionalIndex(i) { return i < 0 ? null : i; }
function __enumerated(v) { return Array.from(v).map((x, i) => [i, x]); }
function __extend(target, source) {
  for (const key of Object.getOwnPropertyNames(source.prototype)) {
    if (key !== 'constructor') Object.defineProperty(target.prototype, key, Object.getOwnPropertyDescriptor(source.prototype, key));
  }
  for (const key of Object.getOwnPropertyNames(source)) {
    if (!['length', 'name', 'prototype'].includes(key)) Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
  }
}
`;

function rd(e: any) {
  let t = "",
    n = 0;
  for (; n < e.length;)
    if ('"' === e[n]) {
      let r = "",
        i = false;
      for (n++; n < e.length && '"' !== e[n];)
        if ("\\" === e[n] && "(" === e[n + 1]) {
          ((i = true), (n += 2));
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

// ---------------------------------------------------------------------------
// Bracket- and string-aware scanning helpers.
// Strings are either "..." literals or `...` templates produced by rd().
// ---------------------------------------------------------------------------

const OPEN_BRACKETS = "([{";
const CLOSE_BRACKETS = ")]}";

/** Index just past the string literal (`"` or backtick) starting at `start`. */
function skipStringLiteral(text: string, start: number): number {
  const quote = text[start];
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    if (quote === "`" && ch === "$" && text[i + 1] === "{") {
      const close = findClosingBracket(text, i + 1);
      if (close < 0) return text.length;
      i = close + 1;
      continue;
    }
    i++;
  }
  return text.length;
}

/** Index of the bracket that closes the one at `openIndex` (strings skipped), or -1. */
function findClosingBracket(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      i = skipStringLiteral(text, i);
      continue;
    }
    if (OPEN_BRACKETS.includes(ch)) depth++;
    else if (CLOSE_BRACKETS.includes(ch) && --depth === 0) return i;
    i++;
  }
  return -1;
}

/** Index of the first occurrence of `target` outside strings and brackets, or -1. */
function indexOfTopLevel(text: string, target: string, from = 0): number {
  let depth = 0;
  for (let i = from; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      i = skipStringLiteral(text, i);
      continue;
    }
    if (depth === 0 && text.startsWith(target, i)) return i;
    if (OPEN_BRACKETS.includes(ch)) depth++;
    else if (CLOSE_BRACKETS.includes(ch)) depth--;
    i++;
  }
  return -1;
}

/** Splits `text` at top-level `separator`s (outside strings and brackets). */
function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let at = indexOfTopLevel(text, separator); at >= 0; at = indexOfTopLevel(text, separator, start)) {
    parts.push(text.slice(start, at));
    start = at + separator.length;
  }
  parts.push(text.slice(start));
  return parts;
}

/** Applies `transform` to a backtick template literal's `${...}` expressions. */
function mapTemplate(literal: string, transform: (code: string) => string): string {
  let out = "`";
  let i = 1;
  while (i < literal.length) {
    if (literal[i] === "\\") {
      out += literal.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (literal[i] === "$" && literal[i + 1] === "{") {
      const close = findClosingBracket(literal, i + 1);
      if (close < 0) return out + literal.slice(i);
      out += "${" + transform(literal.slice(i + 2, close)) + "}";
      i = close + 1;
      continue;
    }
    out += literal[i++];
  }
  return out;
}

/** Applies `transform` to the code parts of `text`; string literals are left untouched. */
function mapCode(text: string, transform: (code: string) => string): string {
  let out = "";
  let code = "";
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch !== '"' && ch !== "`") {
      code += ch;
      i++;
      continue;
    }
    out += transform(code);
    code = "";
    const end = skipStringLiteral(text, i);
    const literal = text.slice(i, end);
    out += ch === "`" ? mapTemplate(literal, (inner) => mapCode(inner, transform)) : literal;
    i = end;
  }
  return out + transform(code);
}

/** Map from each closing bracket / string-end index to its opening index. */
function matchingOpeners(text: string): Map<number, number> {
  const partners = new Map<number, number>();
  const opens: number[] = [];
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(text, i);
      partners.set(end - 1, i);
      i = end;
      continue;
    }
    if (OPEN_BRACKETS.includes(ch)) opens.push(i);
    else if (CLOSE_BRACKETS.includes(ch) && opens.length) partners.set(i, opens.pop()!);
    i++;
  }
  return partners;
}

/** Splits off the receiver expression at the end of `text` (e.g. `foo(x).bar` in `y = foo(x).bar`). */
function splitTrailingReceiver(text: string): [string, string] {
  const partners = matchingOpeners(text);
  let i = text.length;
  while (i > 0) {
    const ch = text[i - 1];
    if (/[\w$.]/.test(ch)) {
      i--;
      continue;
    }
    const opener = partners.get(i - 1);
    if (opener === undefined) break;
    i = opener;
  }
  return [text.slice(0, i), text.slice(i)];
}

// ---------------------------------------------------------------------------
// Declarations
// ---------------------------------------------------------------------------

interface SwiftParameter {
  name: string;
  defaultValue: string | null;
  variadic: boolean;
}

/** Parses a Swift parameter list (`_ a: Int, b label: (Int) -> Int = f`) into JS parameter names. */
function parseParameterList(text: string): SwiftParameter[] {
  if (!text.trim()) return [];
  const params: SwiftParameter[] = [];
  for (const raw of splitTopLevel(text, ",")) {
    const eq = indexOfTopLevel(raw, "=");
    const declaration = eq >= 0 ? raw.slice(0, eq) : raw;
    const colon = declaration.indexOf(":");
    const names = (colon >= 0 ? declaration.slice(0, colon) : declaration).trim().split(/\s+/).filter(Boolean);
    const name = names[names.length - 1];
    if (!name) continue;
    params.push({
      name,
      defaultValue: eq >= 0 ? raw.slice(eq + 1).trim() : null,
      variadic: colon >= 0 && /\.\.\.\s*$/.test(declaration.slice(colon + 1)),
    });
  }
  return params;
}

const DECLARATION_MODIFIERS =
  /^(?:(?:public|private|fileprivate|internal|open|final|private\(set\)|fileprivate\(set\)|internal\(set\)|@discardableResult|@objc|@MainActor)\s+)+/;

/** Removes access-control / attribute prefixes that have no JS meaning. */
function stripDeclarationModifiers(line: string): string {
  const indent = line.match(/^(\s*)/)?.[1] ?? "";
  return indent + line.trim().replace(DECLARATION_MODIFIERS, "");
}

interface StoredProperty {
  name: string;
  defaultValue: string | null;
  isLet: boolean;
}

interface TypeInfo {
  name: string;
  kind: string;
  inherits: string[];
  superclass: string | null;
  stored: StoredProperty[];
  instanceMembers: Set<string>;
  staticMembers: Set<string>;
  hasInit: boolean;
}

interface SwiftContext {
  typeNames: Set<string>;
  enumCases: Map<string, string>;
  /** Names known (from declarations anywhere in the program) to hold Int values. */
  intNames: Set<string>;
}

/**
 * FIX(swift): names that hold Ints: declared `: Int`, initialized with an integer literal,
 * or range loop variables. Names also declared as Double/Float anywhere are excluded.
 */
function collectIntegerNames(lines: string[]): Set<string> {
  const ints = new Set<string>();
  const doubles = new Set<string>();
  for (const line of lines) {
    for (const m of line.matchAll(/\b(\w+)\s*:\s*(?:inout\s+)?(Int|Double|Float|CGFloat)\b(?!\s*[\]>.])/g)) {
      (m[2] === "Int" ? ints : doubles).add(m[1]);
    }
    for (const m of line.matchAll(/\b(?:let|var)\s+(\w+)\s*=\s*-?\d+(\.\d+)?\s*(?=$|[,;}])/g)) {
      (m[2] ? doubles : ints).add(m[1]);
    }
    for (const m of line.matchAll(/\bfor\s+(\w+)\s+in\s+[^{]*(?:\.\.\.|\.\.<|stride\s*\()/g)) ints.add(m[1]);
  }
  for (const name of doubles) ints.delete(name);
  return ints;
}

/** Whether a division operand is (by the declarations seen) an Int expression. */
function isIntegerOperand(operand: string, ints: Set<string>): boolean {
  const op = operand.trim();
  if (/^\d+$/.test(op)) return true;
  if (/\.count$/.test(op)) return true;
  if (/^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*$/.test(op)) return ints.has(op.split(".").pop()!);
  if (op.startsWith("(") && op.endsWith(")")) {
    const inner = op.slice(1, -1);
    if (/\d\.\d/.test(inner) || !inner.trim()) return false;
    const names = inner.match(/(?<![.\w])[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/g) ?? [];
    return names.every((n) => isIntegerOperand(n, ints));
  }
  return false;
}

const DIVISION_OPERAND = String.raw`(?:[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|\d+(?:\.\d+)?|\([^()]*\))`;
const DIVISION = new RegExp(
  `(?<![\\w.$)\\]])(?<![*/%]\\s*)(${DIVISION_OPERAND})\\s*\\/(?![/=])\\s*(${DIVISION_OPERAND})(?![\\w.(\\[])`,
  "g",
);

/** FIX(swift): Int / Int truncates in Swift (was: JS floating-point division). */
function convertIntegerDivision(code: string, ints: Set<string>): string {
  const compound = code.match(/^(\s*)([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)\s*\/=\s*(.+)$/);
  if (compound && isIntegerOperand(compound[2], ints)) {
    return `${compound[1]}${compound[2]} = Math.trunc(${compound[2]} / (${compound[3]}))`;
  }
  return code.replace(DIVISION, (m: string, left: string, right: string) =>
    isIntegerOperand(left, ints) && isIntegerOperand(right, ints) ? `Math.trunc(${left} / ${right})` : m,
  );
}

/** Running state of an enum body while its `case` lines are parsed. */
interface EnumState {
  isIntEnum: boolean;
  nextInt: number;
}

/** Parses one enum `case a, b = 2` line into [name, JS value] pairs (Int raw values auto-increment). */
function parseEnumCases(text: string, state: EnumState): [string, string][] {
  const caseLine = text
    .trim()
    .replace(/\}\s*$/, "")
    .trim();
  if (!caseLine.startsWith("case ")) return [];
  const cases: [string, string][] = [];
  for (const item of splitTopLevel(caseLine.slice(5), ",")) {
    const m = item.trim().match(/^(\w+)\s*(?:=\s*(.+))?$/);
    if (!m) continue;
    let value = m[2]?.trim();
    if (value !== undefined && /^-?\d+$/.test(value)) state.nextInt = Number(value) + 1;
    else if (value === undefined) value = state.isIntEnum ? String(state.nextInt++) : JSON.stringify(m[1]);
    cases.push([m[1], value]);
  }
  return cases;
}

const ENUM_HEADER = /^enum\s+(\w+)(?:\s*:\s*([\w\s,]+?))?\s*\{(.*)$/;

const TYPE_HEADER = /^(class|struct|extension)\s+(\w+)(?:\s*<[^>]*>)?(?:\s*:\s*([^{]+?))?\s*\{(.*)$/;
const NOT_TYPE_NAMES = new Set(["func", "var", "let", "static", "init"]);
const MEMBER_HEADER =
  /^((?:(?:static|class|lazy|weak|unowned|override|mutating|nonmutating)\s+)*)(var|let|func)\s+([A-Za-z_]\w*)/;

/**
 * FIX(swift): pre-scan classes/structs/extensions for their members, so that
 * method bodies can resolve implicit `self` and structs get a memberwise init.
 * Also collects enum case values for `.caseName` shorthand.
 */
function collectTypeInfo(lines: string[]): { types: Map<string, TypeInfo>; enumCases: Map<string, string> } {
  const types = new Map<string, TypeInfo>();
  const enumCases = new Map<string, string>();
  const ambiguousCases = new Set<string>();
  const open: { info: TypeInfo | null; enumState?: EnumState; bodyDepth: number }[] = [];
  const addEnumCases = (cases: [string, string][]) => {
    for (const [name, value] of cases) {
      if (enumCases.has(name) && enumCases.get(name) !== value) ambiguousCases.add(name);
      enumCases.set(name, value);
    }
  };
  let depth = 0;
  for (const raw of lines) {
    const line = stripDeclarationModifiers(raw).trim();
    const opens = (raw.match(/\{/g) ?? []).length;
    const closes = (raw.match(/\}/g) ?? []).length;
    const top = open[open.length - 1];
    if (top && depth === top.bodyDepth && top.info) {
      const info = top.info;
      const member = line.match(MEMBER_HEADER);
      if (member) {
        const [whole, modifiers, keyword, name] = member;
        const isStatic = /\b(static|class)\b/.test(modifiers);
        (isStatic ? info.staticMembers : info.instanceMembers).add(name);
        if (keyword !== "func" && !isStatic) {
          const rest = line.slice(whole.length);
          const eq = indexOfTopLevel(rest, "=");
          const isComputed = eq < 0 && rest.includes("{");
          if (!isComputed) {
            info.stored.push({
              name,
              defaultValue: eq >= 0 ? rest.slice(eq + 1).trim() : null,
              isLet: keyword === "let",
            });
          }
        }
      } else if (/^(?:(?:override|convenience|required)\s+)*init[?!]?\s*\(/.test(line)) {
        info.hasInit = true;
      }
    } else if (top && depth === top.bodyDepth && top.enumState) {
      addEnumCases(parseEnumCases(line, top.enumState));
    }
    const header = line.match(TYPE_HEADER);
    if (header && !NOT_TYPE_NAMES.has(header[2])) {
      const [, kind, name, inherits] = header;
      let info = types.get(name);
      if (!info) {
        info = {
          name,
          kind,
          inherits: [],
          superclass: null,
          stored: [],
          instanceMembers: new Set(),
          staticMembers: new Set(),
          hasInit: false,
        };
        types.set(name, info);
      }
      if (kind !== "extension") {
        info.kind = kind;
        info.inherits = (inherits ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      open.push({ info, bodyDepth: depth + 1 });
    } else if (ENUM_HEADER.test(line)) {
      const [, , rawType, rest] = line.match(ENUM_HEADER)!;
      const enumState = { isIntEnum: /\bInt\b/.test(rawType ?? ""), nextInt: 0 };
      addEnumCases(parseEnumCases(rest, enumState));
      open.push({ info: null, enumState, bodyDepth: depth + 1 });
    }
    depth += opens - closes;
    while (open.length && depth < open[open.length - 1].bodyDepth) open.pop();
  }
  for (const info of types.values()) {
    info.superclass = info.inherits.find((n) => types.has(n) && types.get(n)!.kind === "class") ?? null;
  }
  for (const name of ambiguousCases) enumCases.delete(name);
  return { types, enumCases };
}

/** Members reachable through implicit `self` (including inherited ones). */
function implicitMemberNames(info: TypeInfo, types: Map<string, TypeInfo>, isStatic: boolean): Set<string> {
  const names = new Set<string>();
  const seen = new Set<string>();
  for (let current: TypeInfo | undefined = info; current && !seen.has(current.name);) {
    seen.add(current.name);
    for (const n of isStatic ? current.staticMembers : current.instanceMembers) names.add(n);
    current = current.superclass ? types.get(current.superclass) : undefined;
  }
  return names;
}

// ---------------------------------------------------------------------------
// Expressions
// ---------------------------------------------------------------------------

const SWIFT_KEYWORDS = new Set([
  "for",
  "in",
  "if",
  "else",
  "while",
  "let",
  "var",
  "return",
  "case",
  "switch",
  "func",
  "guard",
  "repeat",
  "do",
  "try",
  "throw",
  "break",
  "continue",
  "default",
  "where",
  "true",
  "false",
  "nil",
  "struct",
  "class",
  "enum",
  "import",
  "print",
]);

/** Parses a closure header (`n in`, `(a, b) -> Int in`, `[weak self] x in`). */
function parseClosureHeader(body: string): { params: string[]; statements: string } | null {
  const m = body.match(
    /^\s*(?:\[[^\]]*\]\s*)?(\(([^()]*)\)|[A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*(?:throws\s*)?(?:->\s*[^{}]*?)?\s+in(?=\s|$)/,
  );
  if (!m) return null;
  const names = m[2] !== undefined ? parseParameterList(m[2]).map((p) => p.name) : m[1].split(",").map((s) => s.trim());
  if (names.some((n) => SWIFT_KEYWORDS.has(n))) return null;
  let unused = 0;
  return {
    params: names.map((n) => (n === "_" ? `_unused${unused++}` : n)),
    statements: body.slice(m[0].length),
  };
}

/** Decides whether a `{` (with preceding text `before`) starts a closure, and how it attaches. */
function classifyClosure(
  before: string,
  body: string,
  hasHeader: boolean,
  isClosedOnLine: boolean,
): "argument" | "member" | "call" | null {
  const trimmed = before.trimEnd();
  // An empty `{}` on one line is an empty dictionary/object (e.g. from `[String: Int]()`).
  if (!trimmed || (isClosedOnLine && !body.trim())) return null;
  if (/(?:[(,=\[:]|\?\?|\breturn)$/.test(trimmed) && !/[=!<>]=$/.test(trimmed)) return "argument";
  if (/\.[A-Za-z_]\w*$/.test(trimmed)) return "member";
  if (hasHeader || /(?<![\w$])\$\d/.test(body)) {
    if (trimmed.endsWith(")")) return "call";
    if (/[A-Za-z_]\w*$/.test(trimmed) && !/\b(?:else|do|try|repeat|in)$/.test(trimmed)) return "member";
  }
  return null;
}

const STATEMENT_BODY = /^(?:return|let|var|const|if|for|while|guard|switch|throw)\b/;

/**
 * FIX(swift): converts closure expressions (`{ n in n * 2 }`, `{ $0 + $1 }`, trailing
 * closures `.map { ... }` / `.reduce(0) { ... }`) into JS arrow functions. A closure left
 * open at the end of the line becomes a multi-line arrow; `closeSuffix` is then the text
 * its closing `}` must be followed by.
 */
function convertClosureExpressions(line: string): { text: string; closeSuffix: string | null } {
  let out = "";
  for (let i = 0; i < line.length;) {
    const ch = line[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(line, i);
      out += line.slice(i, end);
      i = end;
      continue;
    }
    if (ch !== "{") {
      out += ch;
      i++;
      continue;
    }
    const close = findClosingBracket(line, i);
    const body = close < 0 ? line.slice(i + 1) : line.slice(i + 1, close);
    const header = parseClosureHeader(body);
    const placement = classifyClosure(out, body, header !== null, close >= 0);
    if (!placement) {
      out += ch;
      i++;
      continue;
    }
    const inner = convertClosureExpressions(header ? header.statements : body).text;
    const converted = mapCode(inner, (code) => code.replace(/(?<![\w$])\$(\d+)/g, "_$$$1"));
    let params = header?.params;
    if (!params) {
      // Shorthand arguments: `$1` used means the closure takes (at least) two parameters.
      let highest = close < 0 ? 2 : -1;
      converted.replace(
        /(?<![\w$])_\$(\d+)/g,
        (_m: string, n: string) => ((highest = Math.max(highest, Number(n))), ""),
      );
      params = Array.from({ length: highest + 1 }, (_v, k) => `_$${k}`);
    }
    const statements = converted.trim();
    let arrow = `(${params.join(", ")}) => `;
    if (close < 0) arrow += "{" + (statements ? " " + statements : "");
    else if (!statements) arrow += "{}";
    else if (STATEMENT_BODY.test(statements) || indexOfTopLevel(statements, ";") >= 0) arrow += `{ ${statements} }`;
    else arrow += `(${statements})`;

    const tail = close < 0 ? "" : ")";
    if (placement === "argument") out += close < 0 ? arrow : `(${arrow})`;
    else if (placement === "member") out = out.trimEnd() + "(" + arrow + tail;
    else {
      const withoutParen = out.trimEnd().slice(0, -1);
      out = withoutParen + (withoutParen.trimEnd().endsWith("(") ? "" : ", ") + arrow + tail;
    }
    if (close < 0) return { text: out, closeSuffix: placement === "argument" ? "" : ")" };
    i = close + 1;
  }
  return { text: out, closeSuffix: null };
}

/** `+` / `<` passed as a function (e.g. `reduce(0, +)`, `sorted(by: >)`) -> arrow function. */
function operatorFunction(arg: string): string {
  const op = arg.trim();
  return /^(?:[-+*/%<>]|<=|>=|==|!=|&&|\|\|)$/.test(op) ? `(a, b) => a ${op} b` : arg;
}

/** Whether a (converted) argument is an arrow function, e.g. `((x) => x > 1)`. */
function looksLikeFunction(arg: string): boolean {
  return /^\(*\s*(?:\([\w$\s,]*\)|[\w$]+)\s*=>/.test(arg.trim());
}

type MemberRewrite = (receiver: string, args: string[] | null) => string | null;

/**
 * FIX(swift): Swift collection/string members -> JS equivalents. `args` is null for a
 * property access (`.count`) and the argument list (labels already stripped) for a call.
 */
const MEMBER_REWRITES: Record<string, MemberRewrite> = {
  count: (r, a) => (a === null ? `__count(${r})` : null),
  isEmpty: (r, a) => (a === null ? `__isEmpty(${r})` : null),
  first: (r, a) => (a === null ? `__first(${r})` : a.length === 1 ? `${r}.find(${a[0]})` : null),
  last: (r, a) => (a === null ? `__last(${r})` : a.length === 1 ? `${r}.findLast(${a[0]})` : null),
  keys: (r, a) => (a === null ? `__keys(${r})` : null),
  values: (r, a) => (a === null ? `__values(${r})` : null),
  contains: (r, a) =>
    a?.length === 1 ? (looksLikeFunction(a[0]) ? `${r}.some(${a[0]})` : `__contains(${r}, ${a[0]})`) : null,
  allSatisfy: (r, a) => (a?.length === 1 ? `${r}.every(${a[0]})` : null),
  compactMap: (r, a) => (a?.length === 1 ? `${r}.map(${a[0]}).filter((__v) => __v != null)` : null),
  reduce: (r, a) => (a?.length === 2 ? `${r}.reduce(${operatorFunction(a[1])}, ${a[0]})` : null),
  sorted: (r, a) => (a && a.length <= 1 ? `__sorted(${r}, ${a[0] ? operatorFunction(a[0]) : "null"})` : null),
  sort: (r, a) =>
    a && a.length <= 1 ? `${r}.sort(__comparator(${a[0] ? operatorFunction(a[0]) : "(a, b) => a < b"}))` : null,
  reversed: (r, a) => (a?.length === 0 ? `__reversed(${r})` : null),
  joined: (r, a) => (a && a.length <= 1 ? `${r}.join(${a[0] ?? '""'})` : null),
  min: (r, a) => (a?.length === 0 ? `__min(${r})` : null),
  max: (r, a) => (a?.length === 0 ? `__max(${r})` : null),
  uppercased: (r, a) => (a?.length === 0 ? `${r}.toUpperCase()` : null),
  lowercased: (r, a) => (a?.length === 0 ? `${r}.toLowerCase()` : null),
  hasPrefix: (r, a) => (a?.length === 1 ? `${r}.startsWith(${a[0]})` : null),
  hasSuffix: (r, a) => (a?.length === 1 ? `${r}.endsWith(${a[0]})` : null),
  removeLast: (r, a) => (a?.length === 0 ? `${r}.pop()` : null),
  popLast: (r, a) => (a?.length === 0 ? `${r}.pop()` : null),
  removeFirst: (r, a) => (a?.length === 0 ? `${r}.shift()` : null),
  removeAll: (r, a) => (a?.length === 0 ? `${r}.splice(0)` : null),
  remove: (r, a) => (a?.length === 1 ? `${r}.splice(${a[0]}, 1)[0]` : null),
  insert: (r, a) => (a?.length === 2 ? `${r}.splice(${a[1]}, 0, ${a[0]})` : null),
  firstIndex: (r, a) =>
    a?.length === 1 ? `__optionalIndex(${r}.${looksLikeFunction(a[0]) ? "findIndex" : "indexOf"}(${a[0]}))` : null,
  squareRoot: (r, a) => (a?.length === 0 ? `Math.sqrt(${r})` : null),
  rounded: (r, a) => (a?.length === 0 ? `Math.round(${r})` : null),
  trimmingCharacters: (r, a) => (a?.length === 1 ? `${r}.trim()` : null),
  enumerated: (r, a) => (a?.length === 0 ? `__enumerated(${r})` : null),
};

/** Applies MEMBER_REWRITES to every `receiver.member` / `receiver.member(args)` in `text`. */
function rewriteMembers(text: string): string {
  let out = "";
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(text, i);
      const literal = text.slice(i, end);
      out += ch === "`" ? mapTemplate(literal, rewriteMembers) : literal;
      i = end;
      continue;
    }
    const member = ch === "." ? /^\.([A-Za-z_]\w*)/.exec(text.slice(i)) : null;
    if (member && Object.prototype.hasOwnProperty.call(MEMBER_REWRITES, member[1])) {
      const rewrite = MEMBER_REWRITES[member[1]];
      const afterName = i + member[0].length;
      const [prefix, receiver] = splitTrailingReceiver(out);
      const following = text.slice(afterName);
      let replacement: string | null = null;
      let next = afterName;
      if (!/^\d/.test(receiver)) {
        const paren = /^\s*\(/.exec(following);
        if (paren) {
          const open = afterName + paren[0].length - 1;
          const close = findClosingBracket(text, open);
          if (close >= 0) {
            const inner = text.slice(open + 1, close);
            const args = inner.trim() ? splitTopLevel(inner, ",").map((a) => rewriteMembers(a.trim())) : [];
            replacement = rewrite(receiver, args);
            next = close + 1;
          }
        } else if (!/^\s*(?:[-+*/%]?=(?!=)|\+\+|--)/.test(following)) {
          replacement = rewrite(receiver, null);
        }
      }
      // Without a receiver on this line (a `.reduce(0, +)` continuation line), only
      // rewrites that keep the `.member(...)` call form are usable.
      if (replacement !== null && (receiver || replacement.startsWith("."))) {
        out = prefix + replacement;
        i = next;
      } else {
        out += member[0];
        i = afterName;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

/**
 * FIX(swift): removes argument labels at call sites (`f(x: 1)` -> `f(1)`); JS only has
 * positional arguments. `print(..., terminator: x)` becomes a marker understood by print().
 */
function stripArgumentLabels(text: string): string {
  let out = "";
  const stack: { bracket: string; callee: string }[] = [];
  let atArgumentStart = false;
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(text, i);
      const literal = text.slice(i, end);
      out += ch === "`" ? mapTemplate(literal, stripArgumentLabels) : literal;
      i = end;
      atArgumentStart = false;
      continue;
    }
    const top = stack[stack.length - 1];
    if (atArgumentStart && top?.bracket === "(") {
      const label = /^(\s*)([A-Za-z_]\w*)\s*:(?!:)\s*/.exec(text.slice(i));
      if (label) {
        out += label[1];
        if (top.callee === "print" && (label[2] === "terminator" || label[2] === "separator")) {
          out += `__${label[2].toUpperCase()}, `;
        }
        i += label[0].length;
        atArgumentStart = false;
        continue;
      }
    }
    if (OPEN_BRACKETS.includes(ch)) {
      stack.push({ bracket: ch, callee: /(\w+)\s*$/.exec(out)?.[1] ?? "" });
      atArgumentStart = ch === "(";
    } else if (CLOSE_BRACKETS.includes(ch)) {
      stack.pop();
      atArgumentStart = false;
    } else if (ch === ",") atArgumentStart = true;
    else if (!/\s/.test(ch)) atArgumentStart = false;
    out += ch;
    i++;
  }
  return out;
}

/** FIX(swift): `["a": 1]` dictionary literals -> JS objects, `[:]` -> `{}`. */
function convertDictionaryLiterals(text: string): string {
  let out = "";
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(text, i);
      out += text.slice(i, end);
      i = end;
      continue;
    }
    if (ch === "[") {
      const before = out.trimEnd();
      const isSubscript = /[\w)\]"`?!]$/.test(before) && !/\b(?:return|in|case|where|else|throw)$/.test(before);
      const close = isSubscript ? -1 : findClosingBracket(text, i);
      if (close > 0) {
        const inner = text.slice(i + 1, close);
        if (/^\s*:\s*$/.test(inner)) {
          out += "{}";
          i = close + 1;
          continue;
        }
        const entries = splitTopLevel(inner, ",").filter((e) => e.trim());
        const pairs = entries.map((entry) => {
          const colon = indexOfTopLevel(entry, ":");
          if (colon < 0 || /\?(?![?.])/.test(mapCode(entry, (c) => c).replace(/"[^"]*"/g, ""))) return null;
          return [entry.slice(0, colon).trim(), entry.slice(colon + 1).trim()];
        });
        if (entries.length && pairs.every((p) => p !== null)) {
          const fields = (pairs as string[][]).map(([key, value]) => {
            const jsKey = /^(?:"[^"]*"|\d+)$/.test(key) ? key : `[${convertDictionaryLiterals(key)}]`;
            return `${jsKey}: ${convertDictionaryLiterals(value)}`;
          });
          out += `{ ${fields.join(", ")} }`;
          i = close + 1;
          continue;
        }
      }
    }
    out += ch;
    i++;
  }
  return out;
}

/** FIX(swift): `return (a, b)` / `let t = (a, b)` tuples -> arrays (labeled tuples -> objects). */
function convertTuples(line: string): string {
  const m = line.match(/^(\s*(?:return\s+|(?:let|var)\s+\w+\s*=\s*))\((.*)\)\s*$/);
  if (m && findClosingBracket(line, m[1].length) === line.trimEnd().length - 1) {
    const parts = splitTopLevel(m[2], ",");
    if (parts.length > 1) {
      const labeled = parts.every((p) => /^\s*[A-Za-z_]\w*\s*:(?!:)/.test(p));
      line = m[1] + (labeled ? `{ ${parts.map((p) => p.trim()).join(", ")} }` : `[${parts.join(",")}]`);
    }
  }
  return line.replace(/^(\s*)(let|var)\s+\(([\w\s,]+)\)\s*=/, "$1$2 [$3] =");
}

/** Splits a Swift condition list (`let x = a, x > 0`) into JS tests and optional-binding names. */
function parseConditionList(cond: string): { tests: string[]; bindings: [string, string][] } {
  const tests: string[] = [];
  const bindings: [string, string][] = [];
  for (const part of splitTopLevel(cond, ",")) {
    const binding = part.match(/^\s*(?:let|var)\s+(\w+)\s*(?::\s*[^=]+)?(?:=\s*([\s\S]+))?$/);
    if (binding) {
      const expr = binding[2]?.trim() ?? binding[1];
      tests.push(`(${expr}) != null`);
      if (expr !== binding[1]) bindings.push([binding[1], expr]);
    } else tests.push(splitTopLevel(cond, ",").length > 1 ? `(${part.trim()})` : part.trim());
  }
  return { tests, bindings };
}

/**
 * FIX(swift): `if cond {`, `} else if cond {`, `while cond {`, `guard cond else {`,
 * `if let x = y {` and `} while cond` (repeat-while) get JS parenthesized conditions.
 */
function convertConditions(line: string): string {
  const m = line.match(/^(\s*(?:\}\s*else\s+)?)(if|while|guard)(?:\s+|(?=\())(.*)$/);
  if (!m) {
    const repeatWhile = line.match(/^(\s*\}\s*)while\s+(.+?)\s*;?\s*$/);
    return repeatWhile ? `${repeatWhile[1]}while (${repeatWhile[2]});` : line;
  }
  const [, lead, keyword, rest] = m;
  if (keyword === "guard") {
    let elseIndex = -1;
    for (let at = indexOfTopLevel(rest, "else"); at >= 0; at = indexOfTopLevel(rest, "else", at + 4)) {
      if (/^else\s*\{/.test(rest.slice(at))) {
        elseIndex = at;
        break;
      }
    }
    if (elseIndex < 0) return line;
    const cond = rest.slice(0, elseIndex).trim();
    const after = rest.slice(rest.indexOf("{", elseIndex) + 1);
    const { tests, bindings } = parseConditionList(cond);
    // Guard bindings stay visible after the guard, so declare them (once) before it.
    const declarations = bindings.map(([name, expr]) => `const ${name} = ${expr}; `).join("");
    const guardTests = tests.map((test) => {
      const bound = bindings.find(([, expr]) => test === `(${expr}) != null`);
      return bound ? `${bound[0]} != null` : test;
    });
    return `${lead}${declarations}if (!(${guardTests.join(" && ")})) {${after}`;
  }
  const brace = indexOfTopLevel(rest, "{");
  if (brace < 0) return keyword === "while" ? `${lead}while (${rest.trim()})` : line;
  const cond = rest.slice(0, brace).trim();
  const after = rest.slice(brace + 1);
  if (keyword === "while") return `${lead}while (${cond}) {${after}`;
  const { tests, bindings } = parseConditionList(cond);
  const declarations = bindings.map(([name, expr]) => ` const ${name} = ${expr};`).join("");
  return `${lead}if (${tests.join(" && ")}) {${declarations}${after}`;
}

const RANGE_OPERAND = String.raw`-?(?:[A-Za-z_]\w*|\d+(?:\.\d+)?)(?:\.[A-Za-z_]\w*|\([^()]*\))*|\([^()]*\)`;
const RANGE_EXPRESSION = new RegExp(`(?<![\\w.$])(${RANGE_OPERAND})\\s*(\\.\\.\\.|\\.\\.<)\\s*(${RANGE_OPERAND})`, "g");

function rpDetailed(e: string, t: SwiftContext): { text: string; closeSuffix: string | null } {
  let line = e
    .replace(/\b(let|var)\s+(\w+)\s*:\s*[^=\n]+=/, "$1 $2 =")
    // FIX(swift): `var x: Int` without initializer is a plain declaration.
    .replace(/^(\s*)(let|var)\s+(\w+)\s*:\s*[^=]+$/, "$1$2 $3")
    // FIX(swift): `[String: Int]()` / `[Int]()` anywhere in an expression (was: only after `=`).
    .replace(/(?<![\w)\]])\[\s*\w[\w<>?\s]*:\s*[\w<>?\[\]\s]+\]\s*\(\)/g, "{}")
    .replace(/(?<![\w)\]])\[\s*\[?\w[\w<>?\s\[\]]*\]\s*\(\)/g, "[]")
    .replace(/\bnil\b/g, "null")
    .replace(/\bself\./g, "this.")
    // FIX(swift): append(contentsOf:) spreads its argument.
    .replace(/\.append\(\s*contentsOf:\s*/g, ".push(...")
    .replace(/\.append\(/g, ".push(")
    .replace(/\.rawValue\b/g, "")
    // FIX(swift): subclass initializers call super(...)
    .replace(/\bsuper\.init\s*\(/g, "super(")
    // FIX(swift): do/catch -> try/catch, repeat/while -> do/while.
    .replace(/^(\s*)do\s*\{/, "$1try {")
    .replace(/\}\s*catch\s*(?:let\s+(\w+)[^{]*)?\{/, (_m: string, name?: string) => `} catch (${name ?? "error"}) {`)
    .replace(/^(\s*)repeat\s*\{/, "$1do {");
  line = mapCode(line, (code) => code.replace(/\btry[!?]?\s+/g, ""));
  line = convertConditions(line);
  // FIX(swift): dictionary subscripts with a default value.
  line = line
    .replace(
      /^(\s*)(.+?)\[([^\[\]]+?),\s*default:\s*([^\[\]]+?)\]\s*([-+*/]?=)(?!=)\s*(.+)$/,
      (_m: string, indent: string, target: string, key: string, fallback: string, op: string, value: string) =>
        op === "="
          ? `${indent}${target}[${key}] = ${value}`
          : `${indent}${target}[${key}] = (${target}[${key}] ?? ${fallback}) ${op[0]} ${value}`,
    )
    .replace(/([\w.]+)\[([^\[\]]+?),\s*default:\s*([^\[\]]+?)\]/g, "($1[$2] ?? $3)");
  // Closures first: converted dictionary literals would otherwise look like `= { ... }` closures.
  const closures = convertClosureExpressions(line);
  line = convertTuples(convertDictionaryLiterals(closures.text));
  // FIX(swift): Array(repeating:count:) / String(repeating:count:)
  line = line
    .replace(
      /(?<![.\w$])(?:Array(?:<[^>]*>)?|\[[^\[\]]*\])\s*\(\s*repeating:\s*([^,()]+(?:\([^()]*\))?),\s*count:\s*([^()]+?)\)/g,
      "Array.from({ length: $2 }, () => $1)",
    )
    .replace(/(?<![.\w$])String\s*\(\s*repeating:\s*([^,()]+?),\s*count:\s*([^()]+?)\)/g, "String($1).repeat($2)");
  line = stripArgumentLabels(line);
  line = mapCode(line, (code) => convertIntegerDivision(code, t.intNames));
  line = mapCode(line, (code) =>
    code
      // FIX(swift): shorthand closure arguments on the lines of a multi-line closure.
      .replace(/(?<![\w$])\$(\d+)/g, "_$$$1")
      // FIX(swift): array slices and range expressions.
      .replace(/([\w.\])]+)\[\s*([^\[\]]+?)\s*\.\.<\s*([^\[\]]+?)\s*\]/g, "$1.slice($2, $3)")
      .replace(/([\w.\])]+)\[\s*([^\[\]]+?)\s*\.\.\.\s*([^\[\]]+?)\s*\]/g, "$1.slice($2, ($3) + 1)")
      .replace(
        RANGE_EXPRESSION,
        (_m: string, lo: string, op: string, hi: string) => `__range(${lo}, ${hi}, ${op === "..."})`,
      ),
  );
  line = rewriteMembers(line);
  line = mapCode(line, (code) =>
    code
      // FIX(swift): force unwraps, casts, bare `self`, a few standard constants.
      .replace(/([\w)\]])!(?!=)/g, "$1")
      .replace(/\s+as[!?]?\s+[\w.<>\[\]:?]+/g, "")
      .replace(/\bself\b/g, "this")
      .replace(/\b(?:Double|Float|CGFloat)\.pi\b/g, "Math.PI")
      .replace(/\bInt\.max\b/g, "Number.MAX_SAFE_INTEGER")
      .replace(/\bInt\.min\b/g, "Number.MIN_SAFE_INTEGER")
      // FIX(swift): `.caseName` enum shorthand for known enum cases.
      .replace(/(^|[(,=:\[?]\s*|\breturn\s+)\.([A-Za-z_]\w*)\b(?!\s*\()/g, (m: string, lead: string, name: string) =>
        t.enumCases.has(name) ? lead + t.enumCases.get(name) : m,
      )
      // FIX(swift): tuple element access `t.0`.
      .replace(/(?<=(?:[A-Za-z_]\w*|[)\]]))\.(\d+)\b/g, "[$1]")
      .replace(/(?<![.\w$])Array\s*\(/g, "__toArray(")
      .replace(/(?<![.\w$])String\s*\(/g, "__toString("),
  );
  // FIX(swift): `new` before constructor calls; arguments may contain nested parentheses
  // (was: a `[^)]*` regex that also stripped labels; labels are now stripped above).
  for (const name of t.typeNames) {
    const construction = new RegExp(`(?<![.\\w$])(?<!\\bnew\\s+)\\b${name}(?:<[^<>()]*>)?\\s*\\(`, "g");
    line = mapCode(line, (code) => code.replace(construction, `new ${name}(`));
  }
  return { text: line, closeSuffix: closures.closeSuffix };
}

function rp(e: string, t: SwiftContext): string {
  return rpDetailed(e, t).text;
}

// ---------------------------------------------------------------------------
// Statements (line-based)
// ---------------------------------------------------------------------------

interface BlockEntry {
  type: "class" | "method" | "function" | "closure" | "switch";
  /** Brace depth inside the block. */
  depth: number;
  /** Text inserted right after the block's closing `}`. */
  closeSuffix?: string;
  info?: TypeInfo | null;
  memberNames?: Set<string>;
  locals?: Set<string>;
  subject?: string;
  caseCount?: number;
  fallthrough?: boolean;
}

/** FIX(swift): inserts each closing block's `closeSuffix` after the `}` that closes it. */
function insertCloseSuffixes(line: string, depthBefore: number, closing: BlockEntry[]): string {
  let out = "";
  let depth = depthBefore;
  for (let i = 0; i < line.length;) {
    const ch = line[i];
    if (ch === '"' || ch === "`") {
      const end = skipStringLiteral(line, i);
      out += line.slice(i, end);
      i = end;
      continue;
    }
    out += ch;
    if (ch === "{") depth++;
    else if (ch === "}") {
      const entry = closing.find((e) => e.depth === depth);
      if (entry) out += entry.closeSuffix;
      depth--;
    }
    i++;
  }
  return out;
}

/** FIX(swift): bare member references inside methods resolve to `this.member`. */
function applyImplicitSelf(line: string, method: BlockEntry): string {
  const locals = method.locals!;
  for (const m of line.matchAll(/\b(?:let|var|const)\s+([A-Za-z_$][\w$]*)/g)) locals.add(m[1]);
  for (const m of line.matchAll(/\b(?:let|var|const)\s+\[([^\]]*)\]/g)) {
    for (const n of m[1].split(",")) if (n.trim()) locals.add(n.trim());
  }
  for (const m of line.matchAll(/\(([\w$\s,.]*)\)\s*=>/g)) {
    for (const n of m[1].split(",")) if (n.replace("...", "").trim()) locals.add(n.replace("...", "").trim());
  }
  const members = method.memberNames!;
  return mapCode(line, (code) =>
    code.replace(/(?<![.\w$])([A-Za-z_]\w*)\b/g, (id: string) =>
      members.has(id) && !locals.has(id) ? `this.${id}` : id,
    ),
  );
}

const IMPLICIT_RETURN_EXCLUDED =
  /^(?:return|let|var|if|for|while|switch|guard|print|throw|break|continue|fatalError|repeat|do|defer|case|default|\}|\/\/)\b|^[\w.\[\]]+\s*[-+*/%]?=(?!=)/;

/** FIX(swift): a body consisting of a single expression line returns it implicitly. */
function isSingleExpressionBody(lines: string[], headerIndex: number): boolean {
  const body = lines[headerIndex + 1]?.trim() ?? "";
  const closing = lines[headerIndex + 2]?.trim() ?? "";
  return (
    body !== "" &&
    closing.startsWith("}") &&
    !body.includes("{") &&
    !body.includes("}") &&
    !IMPLICIT_RETURN_EXCLUDED.test(body)
  );
}

/** Condition for one Swift `case` pattern matched against the switch subject. */
function casePatternCondition(pattern: string, subject: string, t: SwiftContext): string {
  const [base, guard] = pattern.split(/\s+where\s+/).map((s) => s.trim());
  const letBinding = base.match(/^(?:let|var)\s+(\w+)$/);
  let cond: string;
  if (base === "_") cond = "true";
  else if (letBinding) cond = guard ? `((${letBinding[1]}) => (${guard}))(${subject})` : "true";
  else {
    const range = base.match(/^(.*?)\s*(\.\.\.|\.\.<)\s*(.*)$/);
    const member = base.match(/^\.(\w+)$/);
    if (range) {
      const checks = [];
      if (range[1]) checks.push(`${subject} >= ${range[1]}`);
      if (range[3]) checks.push(`${subject} ${range[2] === "..." ? "<=" : "<"} ${range[3]}`);
      cond = `(${checks.join(" && ") || "true"})`;
    } else if (member) cond = `${subject} === ${t.enumCases.get(member[1]) ?? JSON.stringify(member[1])}`;
    else cond = `${subject} === (${base})`;
  }
  return guard && !letBinding ? `(${cond} && (${guard}))` : cond;
}

function transpileSwift(source: string): string {
  const typeNames = new Set<string>();
  for (const raw of source.split("\n")) {
    const header = stripDeclarationModifiers(raw)
      .trim()
      .match(/^(?:class|struct)\s+(\w+)/);
    if (header && !NOT_TYPE_NAMES.has(header[1])) typeNames.add(header[1]);
  }
  const lines = source.split("\n").map(rd);
  const { types, enumCases } = collectTypeInfo(lines);
  const context: SwiftContext = { typeNames, enumCases, intNames: collectIntegerNames(lines) };
  const translate = (text: string) => rp(text, context);

  // FIX(swift): user code runs in its own function scope so it may shadow prelude helpers.
  const output: string[] = [rf, "(function () {"];
  const stack: BlockEntry[] = [];
  const implicitReturnLines = new Set<number>();
  const skippedLines = new Set<number>();
  let depth = 0;
  let switchCounter = 0;

  const currentMethod = (): BlockEntry | null => {
    for (let k = stack.length - 1; k >= 0; k--) {
      const entry = stack[k];
      if (entry.type === "method") return entry;
      if (entry.type === "function" || entry.type === "class") return null;
    }
    return null;
  };
  const emit = (text: string) => {
    const method = currentMethod();
    output.push(method ? applyImplicitSelf(text, method) : text);
  };
  const formatParameters = (params: SwiftParameter[]) =>
    params
      .map((p) =>
        p.variadic ? `...${p.name}` : p.defaultValue !== null ? `${p.name} = ${translate(p.defaultValue)}` : p.name,
      )
      .join(", ");

  for (let index = 0; index < lines.length; index++) {
    let line = lines[index];
    const opens = (line.match(/\{/g) ?? []).length;
    const closes = (line.match(/\}/g) ?? []).length;
    const depthAfter = depth + opens - closes;
    if (skippedLines.has(index)) {
      depth = depthAfter;
      continue;
    }
    const closing = stack.filter((entry) => entry.depth > depthAfter && entry.closeSuffix);
    if (closing.length) line = insertCloseSuffixes(line, depth, closing);
    while (stack.length && stack[stack.length - 1].depth > depthAfter) stack.pop();

    line = stripDeclarationModifiers(line);
    const trimmed = line.trim();
    const indent = line.match(/^(\s*)/)?.[1] ?? "";
    const top = stack[stack.length - 1];
    const inClassBody = top?.type === "class" && depth === top.depth;

    if (trimmed === "" || trimmed.startsWith("//")) {
      output.push(line);
      depth = depthAfter;
      continue;
    }
    // FIX(swift): `import Foundation` has no JS equivalent.
    if (/^import\s+\w+/.test(trimmed)) {
      output.push(`${indent}// ${trimmed}`);
      depth = depthAfter;
      continue;
    }

    if (/^protocol\s+\w+/.test(trimmed)) {
      output.push(`${indent}// protocol (skipped)`);
      // FIX(swift): skip the whole protocol body without disturbing the brace depth
      // (was: depth was left one level too deep after the block).
      let balance = opens - closes;
      while (balance > 0 && index + 1 < lines.length) {
        const next = lines[++index];
        balance += (next.match(/\{/g) ?? []).length - (next.match(/\}/g) ?? []).length;
      }
      continue;
    }

    const enumHeader = trimmed.match(ENUM_HEADER);
    if (enumHeader) {
      const [, name, rawType, headerRest] = enumHeader;
      // FIX(swift): Int raw values (explicit or auto-incremented) besides String ones.
      const enumState = { isIntEnum: /\bInt\b/.test(rawType ?? ""), nextInt: 0 };
      const cases = parseEnumCases(headerRest, enumState);
      let balance = opens - closes;
      while (balance > 0 && index + 1 < lines.length) {
        const next = lines[++index];
        balance += (next.match(/\{/g) ?? []).length - (next.match(/\}/g) ?? []).length;
        cases.push(...parseEnumCases(next, enumState));
      }
      output.push(`${indent}const ${name} = Object.freeze({ ${cases.map(([k, v]) => `${k}: ${v}`).join(", ")} });`);
      // FIX(swift): the enum block is balanced, so the depth is unchanged (was: one level off).
      continue;
    }

    const typeHeader = trimmed.match(TYPE_HEADER);
    if (typeHeader && !NOT_TYPE_NAMES.has(typeHeader[2]) && opens > 0) {
      const [, kind, name] = typeHeader;
      const info = types.get(name) ?? null;
      if (kind === "extension") {
        // FIX(swift): extensions of user types are copied onto the type after their block.
        const holder = `__Extension_${name}`;
        output.push(`${indent}class ${holder} {`);
        stack.push({
          type: "class",
          depth: depth + opens,
          info,
          closeSuffix: typeNames.has(name) ? `\n${indent}__extend(${name}, ${holder});` : undefined,
        });
      } else {
        const superclass = info?.superclass;
        output.push(`${indent}class ${name}${superclass ? ` extends ${superclass}` : ""} {`);
        stack.push({ type: "class", depth: depth + opens, info });
        // FIX(swift): structs without an init get Swift's memberwise initializer.
        if (kind === "struct" && info && !info.hasInit) {
          const props = info.stored.filter((p) => !(p.isLet && p.defaultValue !== null));
          if (props.length) {
            const params = props.map((p) =>
              p.defaultValue !== null ? `${p.name} = ${translate(p.defaultValue)}` : p.name,
            );
            const assigns = props.map((p) => `this.${p.name} = ${p.name};`).join(" ");
            output.push(`${indent}  constructor(${params.join(", ")}) { ${assigns} }`);
          }
        }
      }
      depth = depthAfter;
      continue;
    }

    const classEntry = inClassBody ? top : null;
    const methodEntry = (isStatic: boolean, params: string[]): BlockEntry => ({
      type: "method",
      depth: depth + Math.max(opens, 1),
      info: classEntry?.info,
      memberNames: classEntry?.info ? implicitMemberNames(classEntry.info, types, isStatic) : new Set(),
      locals: new Set(params),
    });

    const initHeader = trimmed.match(/^(?:(?:override|convenience|required)\s+)*init[?!]?\s*\(/);
    if (initHeader) {
      const open = initHeader[0].length - 1;
      const close = findClosingBracket(trimmed, open);
      const params = parseParameterList(close > 0 ? trimmed.slice(open + 1, close) : "");
      const after = close > 0 ? trimmed.slice(close + 1) : "";
      const brace = after.indexOf("{");
      const entry = methodEntry(
        false,
        params.map((p) => p.name),
      );
      const body = brace >= 0 ? after.slice(brace + 1) : "";
      output.push(`${indent}constructor(${formatParameters(params)}) {`);
      if (classEntry) stack.push(entry);
      // FIX(swift): JS requires super(...) before `this` in a subclass constructor, while Swift
      // calls super.init last; hoist it (or add an implicit super()).
      if (classEntry?.info?.superclass && brace >= 0) {
        let superLine = -1;
        let balance = depth + opens - closes;
        for (let k = index + 1; k < lines.length && balance > depth; k++) {
          if (superLine < 0 && balance === depth + 1 && /^\s*super\.init\s*\(/.test(lines[k])) superLine = k;
          balance += (lines[k].match(/\{/g) ?? []).length - (lines[k].match(/\}/g) ?? []).length;
        }
        if (superLine >= 0) {
          skippedLines.add(superLine);
          emit(`${indent}  ${translate(lines[superLine].trim())}`);
        } else emit(`${indent}  super();`);
      }
      if (body.trim()) emit(`${indent}  ${translate(body.trim())}`);
      depth = depthAfter;
      continue;
    }

    if (/^deinit\s*\{/.test(trimmed)) {
      output.push(`${indent}deinit() {`);
      if (classEntry) stack.push(methodEntry(false, []));
      depth = depthAfter;
      continue;
    }

    const funcHeader = trimmed.match(
      /^((?:(?:override|static|public|private|fileprivate|internal|mutating|nonmutating|class|final|open)\s+)*)func\s+([A-Za-z_]\w*)\s*(?:<[^>]*>)?\s*\(/,
    );
    if (funcHeader) {
      // FIX(swift): bracket-aware parameter parsing (function-typed parameters such as
      // `_ f: (Int) -> Int` used to swallow the rest of the list), default values and variadics.
      const open = funcHeader[0].length - 1;
      const close = findClosingBracket(trimmed, open);
      const params = parseParameterList(close > 0 ? trimmed.slice(open + 1, close) : "");
      const after = close > 0 ? trimmed.slice(close + 1) : "";
      const brace = after.indexOf("{");
      const body = brace >= 0 ? after.slice(brace + 1) : "";
      const name = funcHeader[2];
      // FIX(swift): static/class methods stay static.
      const isStatic = /\b(?:static|class)\b/.test(funcHeader[1]);
      const signature = `${name}(${formatParameters(params)})${brace >= 0 ? " {" : ""}`;
      output.push(classEntry ? `${indent}${isStatic ? "static " : ""}${signature}` : `${indent}function ${signature}`);
      stack.push(
        classEntry
          ? methodEntry(
              isStatic,
              params.map((p) => p.name),
            )
          : { type: "function", depth: depth + Math.max(opens, 1) },
      );
      if (
        /->/.test(after.slice(0, brace >= 0 ? brace : undefined)) &&
        !body.trim() &&
        isSingleExpressionBody(lines, index)
      ) {
        implicitReturnLines.add(index + 1);
      }
      if (body.trim()) emit(`${indent}  ${translate(body.trim())}`);
      depth = depthAfter;
      continue;
    }

    const field = inClassBody ? trimmed.match(MEMBER_HEADER) : null;
    if (field && field[2] !== "func") {
      // FIX(swift): stored properties with a default become class fields; computed
      // properties become getters (was: `var count = 0` was emitted verbatim).
      const [whole, modifiers, , name] = field;
      const isStatic = /\b(?:static|class)\b/.test(modifiers);
      const rest = trimmed.slice(whole.length);
      const eq = indexOfTopLevel(rest, "=");
      const staticPrefix = isStatic ? "static " : "";
      if (eq >= 0) {
        output.push(`${indent}${staticPrefix}${name} = ${translate(rest.slice(eq + 1).trim())};`);
      } else if (rest.includes("{")) {
        const brace = rest.indexOf("{");
        const body = rest.slice(brace + 1).trim();
        output.push(`${indent}${staticPrefix}get ${name}() {`);
        stack.push(methodEntry(isStatic, []));
        if (body) {
          const single = body.replace(/\}\s*$/, "").trim();
          const needsReturn =
            body.endsWith("}") && single && !IMPLICIT_RETURN_EXCLUDED.test(single) && !single.includes(";");
          emit(`${indent}  ${translate(needsReturn ? `return ${single} }` : body)}`);
        } else if (isSingleExpressionBody(lines, index)) implicitReturnLines.add(index + 1);
      }
      depth = depthAfter;
      continue;
    }

    // FIX(swift): Swift switch -> `switch (true)` over per-case conditions, so ranges,
    // multiple patterns, `where` guards and enum shorthand work; cases never fall through.
    const switchHeader = trimmed.match(/^switch\s+(.+?)\s*\{\s*$/);
    if (switchHeader) {
      const subject = `__switch${++switchCounter}`;
      emit(`${indent}{ const ${subject} = ${translate(switchHeader[1])}; switch (true) {`);
      stack.push({ type: "switch", depth: depth + opens, subject, caseCount: 0, closeSuffix: "}" });
      depth = depthAfter;
      continue;
    }
    if (top?.type === "switch" && depth === top.depth) {
      const caseMatch = trimmed.match(/^case\s+/);
      if (caseMatch || /^default\s*:/.test(trimmed)) {
        const breakLine = top.caseCount! > 0 && !top.fallthrough ? `${indent}  break;\n` : "";
        top.caseCount!++;
        top.fallthrough = false;
        if (caseMatch) {
          const body = trimmed.slice(caseMatch[0].length);
          const colon = indexOfTopLevel(body, ":");
          const patterns = colon >= 0 ? body.slice(0, colon) : body;
          const rest = colon >= 0 ? body.slice(colon + 1).trim() : "";
          const cond = splitTopLevel(patterns, ",")
            .map((p) => casePatternCondition(p.trim(), top.subject!, context))
            .join(" || ");
          emit(`${breakLine}${indent}case ${translate(cond)}:${rest ? " " + translate(rest) : ""}`);
        } else {
          const rest = trimmed.replace(/^default\s*:/, "").trim();
          emit(`${breakLine}${indent}default:${rest ? " " + translate(rest) : ""}`);
        }
        depth = depthAfter;
        continue;
      }
    }
    if (trimmed === "fallthrough") {
      const switchEntry = [...stack].reverse().find((e) => e.type === "switch");
      if (switchEntry) switchEntry.fallthrough = true;
      output.push(`${indent}// fallthrough`);
      depth = depthAfter;
      continue;
    }

    // FIX(swift): general for-in: ranges (with converted bounds), stride, tuple patterns,
    // `where` filters, dictionaries, and the rest of the line after `{` is kept.
    const forHeader = trimmed.match(/^for\s+(.+?)\s+in\s+(.+)$/);
    if (forHeader) {
      const afterIn = forHeader[2];
      const brace = afterIn.trimEnd().endsWith("{") ? afterIn.lastIndexOf("{") : indexOfTopLevel(afterIn, "{");
      if (brace >= 0) {
        const [sequence, filter] = afterIn
          .slice(0, brace)
          .trim()
          .split(/\s+where\s+/);
        const rest = afterIn.slice(brace + 1);
        let pattern = forHeader[1].replace(/^(?:let|var)\s+/, "").trim();
        let unused = 0;
        pattern = pattern.replace(/\b_\b/g, () => `_unused${unused++}`);
        if (pattern.startsWith("(")) pattern = `[${pattern.slice(1, -1)}]`;
        const balanced = (s: string) => (s.match(/\(/g) ?? []).length === (s.match(/\)/g) ?? []).length;
        const range = sequence.match(/^(.+?)\s*(\.\.\.|\.\.<)\s*(.+)$/);
        const stride = sequence.match(/^stride\s*\(\s*from:\s*(.+?),\s*(to|through):\s*(.+?),\s*by:\s*(.+)\)$/);
        let header: string;
        if (range && balanced(range[1]) && balanced(range[3]) && !range[1].startsWith("(")) {
          const [, lo, op, hi] = range;
          header = `for (let ${pattern} = ${translate(lo.trim())}; ${pattern} ${op === "..." ? "<=" : "<"} ${translate(hi.trim())}; ${pattern}++) {`;
        } else if (stride) {
          const [, from, kind, to, by] = stride;
          const step = translate(by.trim());
          const inclusive = kind === "through" ? "=" : "";
          header = `for (let ${pattern} = ${translate(from.trim())}; (${step}) > 0 ? ${pattern} <${inclusive} ${translate(to.trim())} : ${pattern} >${inclusive} ${translate(to.trim())}; ${pattern} += ${step}) {`;
        } else {
          header = `for (const ${pattern} of __iterate(${translate(sequence)})) {`;
        }
        if (filter) header += ` if (!(${translate(filter)})) continue;`;
        emit(`${indent}${header}${rest.trim() ? " " + translate(rest.trim()) : ""}`);
        depth = depthAfter;
        continue;
      }
    }

    if (implicitReturnLines.has(index)) line = `${indent}return ${trimmed}`;
    const converted = rpDetailed(line, context);
    emit(converted.text);
    if (converted.closeSuffix !== null) {
      stack.push({ type: "closure", depth: depthAfter, closeSuffix: converted.closeSuffix || undefined });
      if (isSingleExpressionBody(lines, index)) implicitReturnLines.add(index + 1);
    }
    depth = depthAfter;
  }
  output.push("})();");
  output.push('\nconsole.log(__output.join(""))');
  return output.join("\n");
}

async function rm(e: any) {
  try {
    let t = transpileSwift(e),
      n = console.log,
      r: any = [];
    console.log = (...e) => r.push(e.join(" "));
    try {
      Function(t)();
    } finally {
      console.log = n;
    }
    return {
      stdout: r.join("\n"),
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

async function rg(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false,
          s = false;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            n.push(e);
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), s && r <= 0 && ((i = false), (r = 0)));
          } else if (
            /^(?:(?:override|static|public|private|internal|mutating|class|final)\s+)*func\s+/.test(t) ||
            /^(?:class|struct|enum|protocol)\s+/.test(t)
          ) {
            ((i = true), (s = false), n.push(e));
            let t = (e.match(/\{/g) ?? []).length;
            ((r += t - (e.match(/\}/g) ?? []).length), t > 0 && (s = true), s && r <= 0 && ((i = false), (r = 0)));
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

export const swiftRunner: Runner = {
  init: rc,
  isReady: function () {
    return ru;
  },
  run: rm,
  runTests: rg,
};
