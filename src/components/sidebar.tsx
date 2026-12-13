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

const BADGE = "w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0";

/** Lesson badge: a check when completed, otherwise the lesson number (or an icon). */
function Badge({ state, children }: { state: "done" | "active" | "idle"; children: React.ReactNode }) {
  if (state === "done")
    return (
      <span className={`${BADGE} bg-primary text-primary-foreground`}>
        <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </span>
    );
  return (
    <span
      className={`${BADGE} border ${state === "active" ? "border-primary/50 text-primary" : "border-border text-muted-foreground"}`}
    >
      {children}
    </span>
  );
}

const ICON = {
  viewBox: "0 0 24 24",
  className: "size-2.5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const BookIcon = () => (
  <svg {...ICON}>
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
  </svg>
);

const FlagIcon = () => (
  <svg {...ICON}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);

const REPO_URL = "https://github.com/alexisbcz/hypercode-run";
// The original site also linked a Discord server; its invite (discord.gg/Fft3TE3UkY) has expired.
// const DISCORD_URL = "https://discord.gg/Fft3TE3UkY";

const FOOTER_BUTTON =
  "inline-flex h-7 w-full items-center justify-center gap-1 whitespace-nowrap rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium transition-all hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50";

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

  const item = (
    href: string,
    label: string,
    isActive: boolean,
    state: "done" | "active" | "idle",
    badge: React.ReactNode,
  ) => (
    <li key={href}>
      <Link
        href={href}
        className={`flex h-8 items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent ${
          isActive ? "bg-primary/10 text-primary font-medium" : "text-foreground/70"
        }`}
      >
        <Badge state={state}>{badge}</Badge>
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
            {item(
              `/${courseId}/introduction`,
              "Introduction",
              active === "introduction",
              active === "introduction" ? "active" : "idle",
              <BookIcon />,
            )}
          </ul>
          {chapters.map((ch) => {
            const items = lessons.filter((l) => l.chapterId === ch.id);
            if (!items.length) return null;
            return (
              <div key={ch.id} className="mt-4">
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
                      lessons.indexOf(l) + 1,
                    ),
                  )}
                </ul>
              </div>
            );
          })}
          <ul className="mt-4 flex flex-col">
            {item(
              `/${courseId}/whats-next`,
              "What's Next?",
              active === "whats-next",
              active === "whats-next" ? "active" : "idle",
              <FlagIcon />,
            )}
          </ul>
        </nav>
        <div className="grid grid-cols-2 gap-2 p-4">
          {pdfPath && (
            <a href={pdfPath} download className={`${FOOTER_BUTTON} col-span-2`}>
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 2h14v2H5v-2z" />
              </svg>
              Download PDF
            </a>
          )}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={`${FOOTER_BUTTON} col-span-2`}>
            <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
            GitHub
          </a>
          {/* Discord link removed: the invite has expired (see DISCORD_URL above).
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_BUTTON}>Discord</a> */}
        </div>
      </aside>
    </>
  );
}
