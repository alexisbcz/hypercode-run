import Link from "next/link";
import type { Course } from "@/lib/types";
import { summarize } from "@/lib/content";
import { LessonContent } from "./lesson-content";
import { AppSidebar, SidebarProvider, SidebarTrigger } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

const NAV_BUTTON =
  "inline-flex h-7 items-center justify-center gap-1 whitespace-nowrap rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] font-medium transition-all hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 disabled:pointer-events-none";

/** Introduction / What's Next pages: sidebar + prose, no editor. */
export function CoursePage({ course, page }: { course: Course; page: "introduction" | "whats-next" }) {
  const data = page === "introduction" ? course.introduction : course.whatsNext;
  const first = course.lessons[0];
  const last = course.lessons[course.lessons.length - 1];
  return (
    <SidebarProvider>
      <AppSidebar
        courseId={course.id}
        chapters={course.chapters}
        lessons={summarize(course)}
        pdfPath={course.pdfPath}
        active={page}
      />
      <main className="relative flex-1 min-w-0 h-full overflow-hidden bg-background">
        <div className="h-full flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-border flex items-center gap-2 shrink-0">
            <SidebarTrigger />
            <div className="flex-1" />
            <ThemeToggle />
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="max-w-3xl mx-auto w-full">
              <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-display">{data.title}</h1>
              </div>
              <LessonContent content={data.content} />
            </div>
          </div>
          <div className="px-6 py-3 border-t border-border flex items-center justify-between shrink-0">
            {page === "introduction" ? (
              <button type="button" disabled className={`${NAV_BUTTON} disabled:opacity-50`}>
                ← Previous
              </button>
            ) : (
              <Link href={`/${course.id}/lessons/${last.id}`} className={NAV_BUTTON}>
                ← Previous
              </Link>
            )}
            {page === "introduction" ? (
              <Link href={`/${course.id}/lessons/${first.id}`} className={NAV_BUTTON}>
                Next →
              </Link>
            ) : (
              <button type="button" disabled className={`${NAV_BUTTON} disabled:opacity-50`}>
                Next →
              </button>
            )}
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
}
