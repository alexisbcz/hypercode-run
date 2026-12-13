/**
 * threejs runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

// FIX(threejs): three.min.js is no longer published (removed in r160); 0.159.0 is the last UMD build.
let tr = "https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js";

let ti: any = null;

let ts = false;

let ta: any = null;

async function to(e: any) {
  let t,
    n =
      ((t = e
        .split("\n")
        .map((e: any) => "    " + e)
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
  } catch (t: any) {
    let e = t.message ?? String(t);
    /webgl|canvas|document|window|requestanimationframe|getcontext/i.test(e) || (i = e);
  } finally {
    console.log = s;
  }
  return {
    stdout: r,
    stderr: "",
    error: i,
    previewHtml: n,
  };
}

async function tl(e: any, t: any) {
  let n = (function (e) {
    let t = e.split("\n"),
      n = [],
      r = 0,
      i = false,
      s = [];
    for (let e of t) {
      let t = e.trim(),
        a = /^function\s+\w+/.test(t),
        o = /^(const|let|var)\s+\w+\s*=\s*(async\s+)?(function|\()/.test(t);
      if (!i && (a || o)) {
        for (let t of ((i = true), (s = [e]), (r = 0), e)) "{" === t ? r++ : "}" === t && r--;
        0 !== r || t.endsWith("{") || (n.push(e), (s = []), (i = false));
      } else if (i) {
        for (let t of (s.push(e), e)) "{" === t ? r++ : "}" === t && r--;
        r <= 0 && (n.push(s.join("\n")), (s = []), (i = false), (r = 0));
      }
    }
    return n.join("\n\n");
  })(e);
  return t.map((t: any) => {
    let r = t.code ? t.code.replace("{{FUNC}}", n) : e,
      i = "",
      s = console.log;
    console.log = (...e) => {
      i += e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
    };
    try {
      Function("THREE", r)(ti);
    } catch (e) {
    } finally {
      console.log = s;
    }
    return {
      name: t.name,
      passed: i === t.expected,
      actual: i,
      expected: t.expected,
    };
  });
}

export const threejsRunner: Runner = {
  init: function () {
    return (
      ta ||
      (ta = new Promise<void>((e, t) => {
        if (window.THREE) {
          ((ti = window.THREE), (ts = true), e());
          return;
        }
        let n = document.createElement("script");
        ((n.src = tr),
          (n.crossOrigin = "anonymous"),
          (n.onload = () => {
            ((ti = window.THREE), (ts = true), e());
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
};
