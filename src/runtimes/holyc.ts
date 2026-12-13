/**
 * holyc runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

// Served from public/ and loaded at run time, so the bundler must not resolve it.
const AIWNIOS_URL: string = "/holyc/aiwnios.js";

let eD: any = null;

let eX = ["Unresolved Reference:", "WARNING:", "ERROR:"];

function ej(e: any) {
  let t = e.split("\n").filter((e: any) => e.trim() && !eX.some((t) => e.includes(t)));
  return ("1" === t[0] && t.shift(), t.length > 0 ? t.join("\n") + "\n" : "");
}

function eO() {
  return (eD || (eD = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ AIWNIOS_URL)), eD);
}

// FIX(holyc): this Aiwnios build silently runs nothing when a variable is declared in a for-loop
// initializer (`for (I64 i = 0; ...)`), and it rejects redeclarations inside a function. Hoist those
// declarations to the top of the enclosing function / #exe block (or of the file for top-level
// code), once per name, keeping them on the same line so error line numbers don't shift.
const FOR_DECLARATION = /\bfor\s*\(\s*((?:I8|I16|I32|I64|U8|U16|U32|U64|F64|Bool)\s*\**)\s*([A-Za-z_]\w*)\s*=/g;

export function hoistForDeclarations(source: string): string {
  // Map every character to the offset of the depth-0 "{" that encloses it (-1 for top level).
  const scopeOf = new Int32Array(source.length).fill(-1);
  let depth = 0;
  let scopeStart = -1;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "/" && source[i + 1] === "/") {
      const end = source.indexOf("\n", i);
      const stop = end === -1 ? source.length : end;
      scopeOf.fill(scopeStart, i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      const stop = end === -1 ? source.length : end + 2;
      scopeOf.fill(scopeStart, i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < source.length && source[j] !== ch) j += source[j] === "\\" ? 2 : 1;
      scopeOf.fill(scopeStart, i, j + 1);
      i = j;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) scopeStart = i;
      depth++;
    }
    scopeOf[i] = scopeStart;
    if (ch === "}" && depth > 0 && --depth === 0) scopeStart = -1;
  }

  const hoisted = new Map<number, Map<string, string>>(); // scope "{" offset -> name -> type
  const edits: { at: number; remove: number; text: string }[] = [];
  for (const match of source.matchAll(FOR_DECLARATION)) {
    const [text, type, name] = match;
    const scope = scopeOf[match.index] ?? -1;
    const names = hoisted.get(scope) ?? new Map<string, string>();
    hoisted.set(scope, names);
    const declaredType = type.replace(/\s+/g, "");
    if ((names.get(name) ?? declaredType) !== declaredType) continue; // conflicting types: leave as is
    names.set(name, declaredType);
    edits.push({ at: match.index, remove: text.length, text: `for (${name} =` });
  }
  if (!edits.length) return source;

  const declarations = (names: Map<string, string>) =>
    [...names].map(([name, type]) => `${type} ${name};`).join(" ") + " ";
  for (const [scope, names] of hoisted) {
    edits.push(
      scope < 0
        ? { at: 0, remove: 0, text: declarations(names) }
        : { at: scope + 1, remove: 0, text: " " + declarations(names) },
    );
  }
  let result = source;
  for (const edit of edits.sort((x, y) => y.at - x.at))
    result = result.slice(0, edit.at) + edit.text + result.slice(edit.at + edit.remove);
  return result;
}

// FIX(holyc): Aiwnios doesn't implement `auto` declarations (the program silently printed nothing).
// Infer the type when the initializer is a literal, which is how the lessons use it.
export function inferAutoDeclarations(source: string): string {
  return source.replace(
    /\bauto\s+([A-Za-z_]\w*)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|TRUE\b|FALSE\b|-?\d+\.\d*(?:[eE][-+]?\d+)?|-?\d+)/g,
    (match: string, name: string, value: string) => {
      const type = value.startsWith('"')
        ? "U8 *"
        : value.startsWith("'")
          ? "U8 "
          : value === "TRUE" || value === "FALSE"
            ? "Bool "
            : value.includes(".")
              ? "F64 "
              : "I64 ";
      return `${type}${name} = ${value}`;
    },
  );
}

async function eB(e: any) {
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
      print: (e: any) => {
        r += e + "\n";
      },
      printErr: (e: any) => {
        i += e + "\n";
      },
      noInitialRun: true,
    });
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: `Failed to initialize HolyC runtime: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
  n.FS.writeFile("/main.hc", inferAutoDeclarations(hoistForDeclarations(e)));
  let s = n.stringToNewUTF8("/main.hc");
  (n._holyc_set_file(s), n._emscripten_builtin_free(s));
  try {
    n.callMain([]);
  } catch (e) {
    if (e instanceof Error && !e.message.includes("ExitStatus") && ((e as any).status, 1))
      return {
        stdout: ej(r),
        stderr: i,
        error: e.message,
      };
  }
  return (
    await new Promise<void>((e, t) => {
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
    {
      stdout: ej(r),
      stderr: i,
      error: "",
    }
  );
}

async function eP(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false,
          s = /^(I8|I16|I32|I64|U8|U16|U32|U64|F64|Bool|U0)\s+\w+\s*\(/,
          a = /^class\s+\w+/;
        for (let e of t) {
          let t = e.trim();
          if (i) {
            for (let i of (n.push(e), t)) "{" === i ? r++ : "}" === i && r--;
            r <= 0 && ((i = false), (r = 0));
          } else if (s.test(t) || a.test(t)) {
            for (let i of (n.push(e), t)) "{" === i ? r++ : "}" === i && r--;
            r > 0 && (i = true);
          } else (t.startsWith("//") || "" === t) && n.push(e);
        }
        return n.join("\n").trim();
      })(e);
      t = r.code.replace("{{FUNC}}", n);
    }
    let i = await eB(t),
      s = "" !== i.error,
      a = s ? i.error : i.stdout;
    n.push({
      name: r.name,
      passed: !s && i.stdout === r.expected,
      actual: a,
      expected: r.expected,
    });
  }
  return n;
}

export const holycRunner: Runner = {
  init: function () {
    return eO().then(() => {});
  },
  isReady: function () {
    return null !== eD;
  },
  run: eB,
  runTests: eP,
};
