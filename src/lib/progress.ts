// Progress is stored per course in localStorage (same keys as the original site,
// so existing learners keep their progress).
interface Progress {
  completedLessons: string[];
  currentLessonId: string | null;
  savedCode: Record<string, string>;
}

const empty = (): Progress => ({ completedLessons: [], currentLessonId: null, savedCode: {} });
const key = (courseId: string) => `hypercode-progress-${courseId}`;

let migrated = false;
export function loadProgress(courseId: string): Progress {
  if (!migrated) {
    // Legacy single-course key from when Hypercode only had the Go course.
    try {
      const legacy = localStorage.getItem("hypercode-progress");
      if (legacy && !localStorage.getItem(key("go"))) {
        localStorage.setItem(key("go"), legacy);
        localStorage.removeItem("hypercode-progress");
      }
    } catch {}
    migrated = true;
  }
  try {
    const raw = localStorage.getItem(key(courseId));
    return raw ? (JSON.parse(raw) as Progress) : empty();
  } catch {
    return empty();
  }
}

function save(courseId: string, p: Progress) {
  localStorage.setItem(key(courseId), JSON.stringify(p));
}

export function markCompleted(courseId: string, lessonId: string) {
  const p = loadProgress(courseId);
  if (!p.completedLessons.includes(lessonId)) p.completedLessons.push(lessonId);
  save(courseId, p);
}

export function unmarkCompleted(courseId: string, lessonId: string) {
  const p = loadProgress(courseId);
  p.completedLessons = p.completedLessons.filter((id) => id !== lessonId);
  save(courseId, p);
}

export function setCurrentLesson(courseId: string, lessonId: string) {
  const p = loadProgress(courseId);
  p.currentLessonId = lessonId;
  save(courseId, p);
}

export function saveCode(courseId: string, lessonId: string, code: string) {
  const p = loadProgress(courseId);
  p.savedCode[lessonId] = code;
  save(courseId, p);
}

export function getSavedCode(courseId: string, lessonId: string): string | null {
  return loadProgress(courseId).savedCode[lessonId] ?? null;
}
