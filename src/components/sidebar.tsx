"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { loadProgress } from "@/lib/progress";
import type { Chapter, LessonSummary } from "@/lib/types";

const SidebarCtx = createContext<{ open: boolean; toggle: () => void }>({ open: true, toggle: () => {} });

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setOpen(false);
  }, []);
  return (
    <SidebarCtx.Provider value={{ open, toggle: () => setOpen((o) => !o) }}>
      <div className="flex h-screen w-full overflow-hidden">{children}</div>
    </SidebarCtx.Provider>
  );
}

export function SidebarTrigger() {
  const { toggle } = useContext(SidebarCtx);
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-7 items-center justify-center rounded-md hover:bg-muted text-foreground shrink-0"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18" />
      </svg>
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  );
}

type Active = "introduction" | "whats-next" | string;

function Dot({ state }: { state: "done" | "active" | "idle" }) {
  if (state === "done")
    return (
      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-primary text-primary-foreground">
        <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </span>
    );
  return (
    <span
      className={`w-5 h-5 rounded-full shrink-0 border ${state === "active" ? "border-primary/50 bg-primary/10" : "border-border"}`}
    />
  );
}

export function AppSidebar({
  courseId,
  chapters,
  lessons,
  pdfPath,
  active,
  completed: completedProp,
}: {
  courseId: string;
  chapters: Chapter[];
  lessons: LessonSummary[];
  pdfPath: string | null;
  active: Active;
  completed?: string[];
}) {
  const { open, toggle } = useContext(SidebarCtx);
  const [stored, setStored] = useState<string[]>([]);
  useEffect(() => setStored(loadProgress(courseId).completedLessons), [courseId, active]);
  const completed = completedProp ?? stored;
  const done = lessons.filter((l) => completed.includes(l.id)).length;

  const item = (href: string, label: string, isActive: boolean, state: "done" | "active" | "idle") => (
    <li key={href}>
      <Link
        href={href}
        className={`flex h-8 items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent ${
          isActive ? "bg-primary/10 text-primary font-medium" : "text-foreground/70"
        }`}
      >
        <Dot state={state} />
        <span className="truncate">{label}</span>
      </Link>
    </li>
  );

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={toggle} />}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[margin] duration-200 ${
          open ? "ml-0" : "-ml-64"
        }`}
      >
        <div className="flex flex-col gap-2 px-4 pt-3 pb-2">
          <Link href="/">
            <Image src="/logo.png" alt="Hypercode" width={163} height={36} priority className="dark:invert-0" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground shrink-0">Progress:</span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-muted-foreground shrink-0">
              {done}/{lessons.length}
            </span>
          </div>
        </div>
        <nav className="no-scrollbar flex-1 overflow-auto p-2">
          <ul className="flex flex-col">
            {item(`/${courseId}/introduction`, "Introduction", active === "introduction", active === "introduction" ? "active" : "idle")}
          </ul>
          {chapters.map((ch) => {
            const items = lessons.filter((l) => l.chapterId === ch.id);
            if (!items.length) return null;
            return (
              <div key={ch.id} className="mt-3">
                <div className="flex h-8 items-center px-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/70">
                  {ch.title}
                </div>
                <ul className="flex flex-col">
                  {items.map((l) =>
                    item(
                      `/${courseId}/lessons/${l.id}`,
                      l.title,
                      active === l.id,
                      completed.includes(l.id) ? "done" : active === l.id ? "active" : "idle",
                    ),
                  )}
                </ul>
              </div>
            );
          })}
          <ul className="mt-3 flex flex-col">
            {item(`/${courseId}/whats-next`, "What's Next?", active === "whats-next", active === "whats-next" ? "active" : "idle")}
          </ul>
        </nav>
        {pdfPath && (
          <div className="border-t border-sidebar-border p-3">
            <a
              href={pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/70 hover:bg-sidebar-accent"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3" />
              </svg>
              Download the book (PDF)
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
