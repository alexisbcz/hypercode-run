"use client";

import Editor, { DiffEditor, type OnMount } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useCallback, useRef } from "react";
import { registerLanguages } from "./languages";

const MONACO_IDS: Record<string, string> = {
  bash: "shell",
  sqlite: "sql",
  redis: "redis",
  x86: "mips", // closest bundled assembly highlighter
  lean: "plaintext",
  haskell: "plaintext",
  ocaml: "fsharp",
};

const OPTIONS = {
  fontSize: 14,
  fontFamily: "var(--font-geist-mono), 'Fira Code', 'Cascadia Code', Menlo, monospace",
  fontLigatures: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 16, bottom: 16 },
  lineNumbers: "on" as const,
  renderLineHighlight: "line" as const,
  tabSize: 4,
  insertSpaces: false,
  automaticLayout: true,
  wordWrap: "on" as const,
  bracketPairColorization: { enabled: true },
  guides: { indentation: true },
  suggest: { showKeywords: true },
  smoothScrolling: true,
  cursorBlinking: "smooth" as const,
  cursorSmoothCaretAnimation: "on" as const,
};

export function CodeEditor({
  value,
  onChange,
  language,
  solution,
  onRun,
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  language: string;
  /** When set, shows a side-by-side diff of the learner's code against the solution. */
  solution?: string;
  onRun: () => void;
  readOnly?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "vs-dark" : "light";
  const runRef = useRef(onRun);
  runRef.current = onRun;
  const lang = MONACO_IDS[language] ?? language;

  const onMount = useCallback<OnMount>((editor, monaco) => {
    registerLanguages(monaco);
    editor.focus();
    editor.addAction({
      id: "run-code",
      label: "Run Code",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => runRef.current?.(),
    });
  }, []);

  if (solution !== undefined) {
    return (
      <div className="h-full flex flex-col">
        <div className="grid grid-cols-2 text-xs text-muted-foreground border-b border-border shrink-0">
          <div className="px-4 py-1.5">Your Code</div>
          <div className="px-4 py-1.5">Solution</div>
        </div>
        <div className="flex-1 min-h-0">
          <DiffEditor
            height="100%"
            language={lang}
            theme={theme}
            original={value}
            modified={solution}
            beforeMount={registerLanguages}
            options={{ ...OPTIONS, readOnly: true, originalEditable: false, renderSideBySide: true }}
          />
        </div>
      </div>
    );
  }

  return (
    <Editor
      height="100%"
      language={lang}
      theme={theme}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      beforeMount={registerLanguages}
      onMount={onMount}
      options={{ ...OPTIONS, readOnly }}
    />
  );
}
