import type { Runner } from "./types";
import { runners } from "./registry";
import { goRunner } from "./go";
export { postgresSchema as POSTGRES_SCHEMA } from "./postgresql";
export type { Runner } from "./types";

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
  return runners[courseId] ?? (fallback ? runners[fallback] : undefined) ?? goRunner;
}
