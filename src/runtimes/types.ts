import type { RunResult, TestCase, TestResult } from "@/lib/types";

export type { RunResult, TestCase, TestResult };

/** A client-side language runtime. */
export interface Runner {
  /** Load the toolchain (WASM module, CDN script, worker...). Idempotent. */
  init(): Promise<void>;
  isReady(): boolean;
  run(code: string): Promise<RunResult>;
  runTests(code: string, tests: TestCase[]): Promise<TestResult[]>;
}
