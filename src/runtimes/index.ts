import type { RunResult, TestCase, TestResult } from "@/lib/types";
// Recovered runtime implementations (see src/runtimes/README.md).
import { runners, defaultRunner, postgresSchema } from "./recovered/runners.js";

export interface Runner {
  init(): Promise<void>;
  isReady(): boolean;
  run(code: string): Promise<RunResult>;
  runTests(code: string, tests: TestCase[]): Promise<TestResult[]>;
}

const registry = runners as Record<string, Runner>;

// Courses that have no dedicated registry entry fall back to the runner of the
// flagship course for their language. (In the original deployment they fell
// back to Go, which broke e.g. the Python-based quantitative finance courses.)
const BY_LANGUAGE: Record<string, string> = {
  python: "python",
  javascript: "javascript",
  typescript: "typescript",
  c: "c",
  cpp: "cpp",
  sql: "postgresql",
  sqlite: "sqlite",
  html: "html",
  css: "css",
};

export function getRunner(courseId: string, language?: string): Runner {
  const fallback = language ? BY_LANGUAGE[language] : undefined;
  return registry[courseId] ?? (fallback && registry[fallback]) ?? (defaultRunner as Runner);
}

export const POSTGRES_SCHEMA: string = postgresSchema;
