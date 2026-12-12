export interface TestCase {
  name: string;
  expected: string;
  /** Test harness; `{{FUNC}}` is replaced with the learner's code. */
  code?: string;
}

export interface Lesson {
  id: string;
  title: string;
  chapterId: string;
  content: string;
  starterCode: string;
  solution: string;
  tests: TestCase[];
}

export type LessonSummary = Pick<Lesson, "id" | "title" | "chapterId">;

export interface Chapter {
  id: string;
  title: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  /** Inline SVG markup for the course icon. */
  icon: string;
  /** Monaco language id used by the editor. */
  language: string;
  runtimeLabel: string;
  pdfPath: string | null;
  chapters: Chapter[];
  introduction: { title: string; content: string };
  whatsNext: { title: string; content: string };
  lessons: Lesson[];
}

export interface CatalogSection {
  title: string;
  description: string | null;
  /** Curriculum tracks are meant to be followed in order. */
  ordered: boolean;
  courses: string[];
}

export interface RunResult {
  stdout: string;
  stderr: string;
  error: string;
  generatedCode?: string;
  previewHtml?: string;
}

export interface TestResult {
  name: string;
  passed: boolean;
  actual: string;
  expected: string;
}
