import Link from "next/link";
import type { Course } from "@/lib/types";
import { summarize } from "@/lib/content";
import { LessonContent } from "./lesson-content";
import { AppSidebar, SidebarProvider, SidebarTrigger } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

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
              <div className="mt-10 flex justify-between">
                {page === "introduction" ? (
                  <>
                    <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                      ← All courses
                    </Link>
                    <Link
                      href={`/${course.id}/lessons/${first.id}`}
                      className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      Start the course →
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href={`/${course.id}/lessons/${last.id}`} className="text-sm text-muted-foreground hover:text-foreground">
                      ← Previous
                    </Link>
                    <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                      All courses →
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
}
