/**
 * zig runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let d = false;

let h: any = null;

let p: any = null;

let m: any = null;

async function g(t: any) {
  if (!p || !m) throw Error("Zig compiler not initialized");
  let {
      WASI: n,
      PreopenDirectory: r,
      OpenFile: i,
      File: s,
    } = await import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
    a = new r(".", new Map([["main.zig", new s(new TextEncoder().encode(t))]])),
    o = "",
    l = new TextDecoder("utf-8", {
      fatal: false,
    }),
    u = [new i(new s([])), new i(new s([])), new i(new s([])), a, new r("/lib", m), new r("/cache", new Map())],
    c = u[1].fd_write;
  u[1].fd_write = function (e) {
    return (
      (o += l.decode(e, {
        stream: true,
      })),
      c.call(this, e)
    );
  };
  let f = u[2].fd_write;
  u[2].fd_write = function (e) {
    return (
      (o += l.decode(e, {
        stream: true,
      })),
      f.call(this, e)
    );
  };
  let d = new n(["zig.wasm", "build-exe", "main.zig", "-fno-llvm", "-fno-lld", "-fno-ubsan-rt", "-fno-entry"], [], u, {
      debug: false,
    }),
    h = await WebAssembly.instantiate(p, {
      wasi_snapshot_preview1: d.wasiImport,
    }),
    g = d.start(h as any);
  if (0 !== g) throw Error(o || `Compilation failed with exit code ${g}`);
  let b = a.dir.contents.get("main.wasm");
  if (!b) throw Error(o || "Compilation produced no output");
  return (b as any).data;
}

async function b(t: any) {
  let {
      WASI: n,
      PreopenDirectory: r,
      OpenFile: i,
      File: s,
    } = await import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
    a = "",
    o = "",
    l = new TextDecoder("utf-8", {
      fatal: false,
    }),
    u = new i(new s([])),
    c = new i(new s([])),
    f = u.fd_write;
  u.fd_write = function (e) {
    return (
      (a += l.decode(e, {
        stream: true,
      })),
      f.call(this, e)
    );
  };
  let d = c.fd_write;
  c.fd_write = function (e) {
    return (
      (o += l.decode(e, {
        stream: true,
      })),
      d.call(this, e)
    );
  };
  let h = new n(["main.wasm"], [], [new i(new s([])), u, c, new r(".", new Map())], {
      debug: false,
    }),
    p = await WebAssembly.compile(t),
    m = await WebAssembly.instantiate(p, {
      wasi_snapshot_preview1: h.wasiImport,
    });
  try {
    h.start(m as any);
  } catch {}
  return {
    stdout: a,
    stderr: o,
  };
}

async function y(e: any) {
  if (!d)
    return {
      stdout: "",
      stderr: "",
      error: "Zig runtime is not loaded. Please wait for it to initialize.",
    };
  try {
    let t = await g(e),
      n = await b(t);
    return {
      stdout: n.stdout || n.stderr,
      stderr: "",
      error: "",
    };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function w(e: any, t: any) {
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
            s = false;
          for (let n = e; n < t.length; n++)
            if ("{" === t[n]) (r++, (s = true));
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
    n.push({
      name: r.name,
      passed: !s && i.stdout === r.expected,
      actual: a,
      expected: r.expected,
    });
  }
  return n;
}

export const zigRunner: Runner = {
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
                  t = new Response(new Response(a).body!.pipeThrough(e));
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
              ((m = (function e(r): any {
                return new t(
                  [...r.entries()].map(([t, r]): any => (r instanceof Uint8Array ? [t, new n(r)] : [t, e(r)])),
                );
              })(u).contents),
                (d = true));
            } catch (e) {
              throw ((d = false), (h = null), e);
            } finally {
            }
          })());
  },
  isReady: function () {
    return d;
  },
  run: y,
  runTests: w,
};
