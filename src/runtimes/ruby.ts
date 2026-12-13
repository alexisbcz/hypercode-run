/**
 * ruby runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let e5: any = null;

let e9 = false;

let e7 = false;

async function te() {
  if (!e9 && !e7) {
    e7 = true;
    try {
      let [{ WASI: t, OpenFile: n, File: r, ConsoleStdout: i }, { RubyVM: s }] = await Promise.all([
          import(/* webpackChunkName: "rt-bjorn3browser_wasi_shim" */ "@bjorn3/browser_wasi_shim"),
          import(/* webpackChunkName: "rt-rubywasm-wasi" */ "@ruby/wasm-wasi"),
        ]),
        // FIX(deploy): ruby.wasm is over Cloudflare's 25 MiB asset limit, so it ships gzipped.
        gz = await fetch("/ruby/ruby.wasm.gz");
      if (!gz.ok || !gz.body) throw Error(`Failed to fetch ruby.wasm.gz: ${gz.status}`);
      const a = new Response(gz.body.pipeThrough(new DecompressionStream("gzip")), {
        headers: { "Content-Type": "application/wasm" },
      });
      let o = await WebAssembly.compileStreaming(a),
        l = new n(new r(new Uint8Array())),
        u = i.lineBuffered((e) => console.log(e)),
        c = i.lineBuffered((e) => console.error(e)),
        f = new t([], [], [l, u, c]),
        { vm: d } = await s.instantiateModule({
          module: o,
          wasip1: f,
        });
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
        (e9 = true));
    } finally {
      e7 = false;
    }
  }
}

async function tt(e: any) {
  if (!e5)
    return {
      stdout: "",
      stderr: "",
      error: "Ruby not initialized",
    };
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
    return (
      t && !r && (r = t),
      {
        stdout: n,
        stderr: r,
        error: "",
      }
    );
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function tn(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = e;
    if (r.code) {
      let n = (function (e) {
        let t = e.split("\n"),
          n = [],
          r = 0,
          i = false;
        for (let e of t) {
          let t = e.trim();
          i
            ? (n.push(e),
              /^(def|class|module|begin|case)\b/.test(t) ||
              (/^(if|unless|while|until|for)\b/.test(t) && !t.includes(";"))
                ? r++
                : /\bdo\s*(\|[^|]*\|)?\s*$/.test(t) && r++,
              /^end\b/.test(t) && --r <= 0 && ((i = false), (r = 0)))
            : /^def\s/.test(t) && ((i = true), (r = 1), n.push(e));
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
export const rubyRunner: Runner = {
  init: te,
  isReady: function () {
    return e9;
  },
  run: tt,
  runTests: tn,
};
