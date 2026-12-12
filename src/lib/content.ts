import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CatalogSection, Course, LessonSummary } from "./types";

const CONTENT_DIR = join(process.cwd(), "content");
const cache = new Map<string, Course>();

export function getCourseIds(): string[] {
  return readdirSync(join(CONTENT_DIR, "courses"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -5))
    .sort();
}

export function getCourse(id: string): Course | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  const hit = cache.get(id);
  if (hit) return hit;
  try {
    const course = JSON.parse(
      readFileSync(join(CONTENT_DIR, "courses", `${id}.json`), "utf8"),
    ) as Course;
    cache.set(id, course);
    return course;
  } catch {
    return null;
  }
}

export function getCatalog(): CatalogSection[] {
  return JSON.parse(readFileSync(join(CONTENT_DIR, "catalog.json"), "utf8"));
}

export function summarize(course: Course): LessonSummary[] {
  return course.lessons.map(({ id, title, chapterId }) => ({ id, title, chapterId }));
}
