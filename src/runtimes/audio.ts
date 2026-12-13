/**
 * audio runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let t3 = false;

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
  loop = false;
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

function na(e: any) {
  let t = "",
    n = "",
    r = window,
    i = r.AudioContext,
    s = (r as any).webkitAudioContext;
  (((r as any).AudioContext = ns), ((r as any).webkitAudioContext = ns));
  let a = console.log;
  console.log = (...e) => {
    t += e.map((e) => ("object" == typeof e && null !== e ? JSON.stringify(e) : String(e))).join(" ") + "\n";
  };
  try {
    Function(e)();
  } catch (t: any) {
    let e = t.message ?? String(t);
    /audiocontext|audioparam|oscillator|gainnode|biquad|webaudio/i.test(e) || (n = e);
  } finally {
    ((console.log = a), (r.AudioContext = i), ((r as any).webkitAudioContext = s));
  }
  return {
    stdout: t,
    errorMsg: n,
  };
}

async function no(e: any) {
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

async function nl(e: any, t: any) {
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
    let { stdout: r, errorMsg: i } = na(t.code ? t.code.replace("{{FUNC}}", n) : e);
    return {
      name: t.name,
      passed: !i && r === t.expected,
      actual: i || r,
      expected: t.expected,
    };
  });
}

let cz = {
  init: function () {
    return ((t3 = true), Promise.resolve());
  },
  isReady: function () {
    return t3;
  },
  run: no,
  runTests: nl,
};

export const audioRunner: Runner = cz;
