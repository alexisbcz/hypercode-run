"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import * as progress from "@/lib/progress";
import type { Chapter, Lesson, LessonSummary, TestResult } from "@/lib/types";
import { getRunner, POSTGRES_SCHEMA } from "@/runtimes";
import { OutputPanel } from "./output-panel";
import { AppSidebar, SidebarProvider, SidebarTrigger } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

const CodeEditor = dynamic(() => import("./editor/code-editor").then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => <div className="h-full p-4 font-mono text-sm text-muted-foreground">Loading editor...</div>,
});

function useIsMac() {
  const [mac, setMac] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    setMac((nav.userAgentData?.platform ?? navigator.userAgent).includes("Mac"));
  }, []);
  return mac;
}

const btn =
  "inline-flex items-center justify-center gap-1 rounded-md h-7 px-2.5 text-[0.8rem] font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";
const variants = {
  primary: `${btn} bg-primary text-primary-foreground hover:bg-primary/90`,
  outline: `${btn} border border-border bg-background hover:bg-muted`,
  secondary: `${btn} bg-secondary text-secondary-foreground hover:bg-secondary/80`,
  ghost: `${btn} hover:bg-muted`,
};

function Handle({ direction }: { direction: "horizontal" | "vertical" }) {
  return (
    <PanelResizeHandle
      className={`relative flex items-center justify-center bg-border ${direction === "horizontal" ? "w-px" : "h-px"}`}
    >
      <div
        className={`z-10 rounded-sm border border-border bg-border ${direction === "horizontal" ? "h-6 w-1" : "h-1 w-6"}`}
      />
    </PanelResizeHandle>
  );
}

function SchemaOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-background">
      <div className="px-4 py-2 border-b border-border flex items-center gap-2 shrink-0">
        <span className="text-sm font-semibold text-foreground">Database Schema</span>
        <div className="flex-1" />
        <button
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted transition-colors"
        >
          Close
        </button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <pre className="text-sm font-mono text-foreground/80 p-4">{POSTGRES_SCHEMA.trim()}</pre>
      </div>
    </div>
  );
}

export function LessonShell({
  courseId,
  language,
  runtimeLabel,
  pdfPath,
  lesson,
  lessons,
  chapters,
  children,
}: {
  courseId: string;
  language: string;
  runtimeLabel: string;
  pdfPath: string | null;
  lesson: Lesson;
  lessons: LessonSummary[];
  chapters: Chapter[];
  /** Server-rendered lesson body. */
  children: React.ReactNode;
}) {
  const runner = useMemo(() => getRunner(courseId, language), [courseId, language]);
  const isMac = useIsMac();
  const index = lessons.findIndex((l) => l.id === lesson.id);

  const [code, setCode] = useState(lesson.starterCode);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [generatedCode, setGeneratedCode] = useState<string>();
  const [previewHtml, setPreviewHtml] = useState<string>();
  const [running, setRunning] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showSchema, setShowSchema] = useState(false);
  const [readMode, setReadMode] = useState(false);

  useEffect(() => setReadMode(localStorage.getItem("hypercode-read-mode") === "true"), []);

  useEffect(() => {
    // Hooks for end-to-end tests (scripts/verify-solutions.mjs).
    const w = window as unknown as { __e2eSetCode?: unknown; __hypercodeRunner?: unknown };
    w.__e2eSetCode = setCode;
    w.__hypercodeRunner = runner;
    return () => {
      delete w.__e2eSetCode;
      delete w.__hypercodeRunner;
    };
  }, [runner]);

  useEffect(() => {
    setCompleted(progress.loadProgress(courseId).completedLessons);
    progress.setCurrentLesson(courseId, lesson.id);
    setCode(progress.getSavedCode(courseId, lesson.id) ?? lesson.starterCode);
    setOutput("");
    setError("");
    setTestResults([]);
    setShowDiff(false);
  }, [courseId, lesson.id, lesson.starterCode]);

  useEffect(() => {
    if (readMode) return;
    setLoadError(null);
    runner
      .init()
      .then(() => setReady(runner.isReady()))
      .catch((e: unknown) => {
        setReady(false);
        setLoadError(e instanceof Error ? e.message : String(e));
      });
  }, [readMode, runner]);

  const toggleReadMode = useCallback(() => {
    setReadMode((m) => {
      localStorage.setItem("hypercode-read-mode", String(!m));
      return !m;
    });
  }, []);

  const run = useCallback(async () => {
    setRunning(true);
    setShowDiff(false);
    progress.saveCode(courseId, lesson.id, code);
    try {
      const r = await runner.run(code);
      setOutput(r.stdout);
      setError(r.error || r.stderr);
      setGeneratedCode(r.generatedCode);
      setPreviewHtml(r.previewHtml);
      const results = await runner.runTests(code, lesson.tests);
      setTestResults(results);
      if (results.every((t) => t.passed)) {
        progress.markCompleted(courseId, lesson.id);
        setCompleted((c) => (c.includes(lesson.id) ? c : [...c, lesson.id]));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }, [courseId, code, lesson.id, lesson.tests, runner]);

  const reset = useCallback(() => {
    setCode(lesson.starterCode);
    setOutput("");
    setError("");
    setTestResults([]);
    setShowDiff(false);
  }, [lesson.starterCode]);

  const persist = useCallback(() => progress.saveCode(courseId, lesson.id, code), [courseId, lesson.id, code]);

  const isCompleted = completed.includes(lesson.id);
  const toggleCompleted = () => {
    if (isCompleted) {
      progress.unmarkCompleted(courseId, lesson.id);
      setCompleted((c) => c.filter((id) => id !== lesson.id));
    } else {
      progress.markCompleted(courseId, lesson.id);
      setCompleted((c) => [...c, lesson.id]);
    }
  };

  const prevHref = index > 0 ? `/${courseId}/lessons/${lessons[index - 1].id}` : `/${courseId}/introduction`;
  const nextHref = index < lessons.length - 1 ? `/${courseId}/lessons/${lessons[index + 1].id}` : `/${courseId}/whats-next`;

  const reading = (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 py-2 border-b border-border flex items-center gap-2 shrink-0">
        <SidebarTrigger />
        <div className="text-xs font-medium text-muted-foreground">
          Lesson {index + 1} of {lessons.length}
        </div>
        <div className="flex-1" />
        {readMode && (
          <button className={isCompleted ? variants.ghost : variants.outline} onClick={toggleCompleted}>
            {isCompleted ? "Completed" : "Mark as complete"}
          </button>
        )}
        {readMode && <ThemeToggle />}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-xs text-muted-foreground">Interactive</span>
          <button
            role="switch"
            aria-checked={readMode}
            onClick={toggleReadMode}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border transition-colors ${
              readMode ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`pointer-events-none block h-4 w-4 rounded-full bg-background shadow-sm transition-transform ${
                readMode ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
          <span className="text-xs text-muted-foreground">Read-only</span>
        </label>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className={readMode ? "max-w-3xl mx-auto w-full" : undefined}>
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-display">{lesson.title}</h1>
          </div>
          {children}
        </div>
      </div>
      <div className="px-6 py-3 border-t border-border flex items-center justify-between shrink-0">
        <Link href={prevHref} onClick={persist} className={variants.ghost}>
          ← Previous
        </Link>
        <Link href={nextHref} onClick={persist} className={variants.ghost}>
          Next →
        </Link>
      </div>
    </div>
  );

  const workspace = (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 py-2 border-b border-border flex items-center gap-2 bg-card shrink-0">
        <button className={variants.primary} onClick={run} disabled={running} data-testid="run-button">
          {running ? "Running..." : "Run"}
          <kbd className="ml-1.5 text-[10px] opacity-60 font-sans">{isMac ? "⌘" : "Ctrl+"}↵</kbd>
        </button>
        <button className={showDiff ? variants.secondary : variants.outline} onClick={() => setShowDiff((d) => !d)}>
          {showDiff ? "Hide Diff" : "Compare Solution"}
        </button>
        {courseId === "postgresql" && (
          <button className={showSchema ? variants.secondary : variants.outline} onClick={() => setShowSchema((s) => !s)}>
            {showSchema ? "Hide Tables" : "Show Tables"}
          </button>
        )}
        <button className={variants.ghost} onClick={reset}>
          Reset
        </button>
        <div className="flex-1" />
        <span
          data-testid="runtime-status"
          data-ready={ready}
          title={loadError ?? undefined}
          className={`text-xs ${loadError ? "text-destructive" : ready ? "text-primary" : "text-muted-foreground"}`}
        >
          {runtimeLabel} {loadError ? "failed to load" : ready ? "ready" : "loading..."}
        </span>
        <ThemeToggle />
      </div>
      <div className="flex-1 min-h-0 relative">
        {showSchema && <SchemaOverlay onClose={() => setShowSchema(false)} />}
        <PanelGroup direction="vertical">
          <Panel defaultSize={70} minSize={20}>
            <div className="h-full overflow-hidden">
              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                solution={showDiff ? lesson.solution : undefined}
                onRun={run}
              />
            </div>
          </Panel>
          <Handle direction="vertical" />
          <Panel defaultSize={30} minSize={10}>
            <div className="h-full bg-muted overflow-auto">
              <OutputPanel
                output={output}
                error={error}
                testResults={testResults}
                isRunning={running}
                generatedCode={generatedCode}
                previewHtml={previewHtml}
              />
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );

  return (
    <SidebarProvider>
      <AppSidebar
        courseId={courseId}
        chapters={chapters}
        lessons={lessons}
        pdfPath={pdfPath}
        active={lesson.id}
        completed={completed}
      />
      <main className="relative flex-1 min-w-0 h-full overflow-hidden bg-background">
        {readMode ? (
          reading
        ) : (
          <PanelGroup direction="horizontal">
            <Panel defaultSize={35} minSize={20} maxSize={50}>
              {reading}
            </Panel>
            <Handle direction="horizontal" />
            <Panel defaultSize={65} minSize={30}>
              {workspace}
            </Panel>
          </PanelGroup>
        )}
      </main>
    </SidebarProvider>
  );
}
