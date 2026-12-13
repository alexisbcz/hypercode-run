/**
 * java runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { RunResult, Runner } from "./types";

let nJ = false;

let nQ: any = null;

let n0: any = null;

// FIX(java): some programs (e.g. the generics lesson) make the in-browser javac hang forever,
// which left the tab waiting indefinitely. Give each run a deadline, then restart the worker.
const RUN_TIMEOUT_MS = 30_000;

async function n1(e: any): Promise<RunResult> {
  if (!nQ || !nJ)
    return {
      stdout: "",
      stderr: "",
      error: "Java runner not initialized",
    };
  const worker = nQ;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let listener: any;
  const result = new Promise<RunResult>((t) => {
    listener = (e: any) => {
      (e.data?.stdout !== undefined || e.data?.error !== undefined) &&
        t({
          stdout: e.data.stdout ?? "",
          stderr: e.data.stderr ?? "",
          error: e.data.error ?? "",
        });
    };
    (worker.addEventListener("message", listener),
      worker.postMessage({
        code: e,
      }));
  });
  const timeout = new Promise<RunResult>((t) => {
    timer = setTimeout(
      () =>
        t({
          stdout: "",
          stderr: "",
          error: `Timed out after ${RUN_TIMEOUT_MS / 1000}s: the Java compiler or your program did not finish.`,
        }),
      RUN_TIMEOUT_MS,
    );
  });
  const outcome = await Promise.race([result, timeout]);
  clearTimeout(timer);
  worker.removeEventListener("message", listener);
  if (outcome.error.startsWith("Timed out")) {
    worker.terminate();
    ((nQ = null), (nJ = false), (n0 = null));
    await javaRunner.init().catch(() => {});
  }
  return outcome;
}

async function n2(e: any, t: any) {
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

export const javaRunner: Runner = {
  init: function () {
    return nJ
      ? Promise.resolve()
      : n0 ||
          (n0 = new Promise<void>((t, n) => {
            try {
              (((nQ = new Worker("/workers/java-worker.js", {
                type: "module",
              })).onmessage = (e) => {
                e.data?.loaded ? ((nJ = true), t()) : e.data?.error && !nJ && ((n0 = null), n(Error(e.data.error)));
              }),
                (nQ.onerror = (e: any) => {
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
};
