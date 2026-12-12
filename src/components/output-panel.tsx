"use client";

import { useEffect, useState } from "react";
import type { TestResult } from "@/lib/types";

type Tab = "output" | "assembly" | "preview";

export function OutputPanel({
  output,
  error,
  testResults,
  isRunning,
  generatedCode,
  previewHtml,
}: {
  output: string;
  error: string;
  testResults: TestResult[];
  isRunning: boolean;
  generatedCode?: string;
  previewHtml?: string;
}) {
  const [tab, setTab] = useState<Tab>("output");
  useEffect(() => {
    if (previewHtml) setTab("preview");
  }, [previewHtml]);

  if (isRunning) return <div className="font-mono text-sm p-4 text-muted-foreground">Running...</div>;

  const hasTests = testResults.length > 0;
  if (!output && !error && !hasTests && !generatedCode && !previewHtml)
    return <div className="font-mono text-sm p-4 text-muted-foreground">Click &quot;Run&quot; to execute your code.</div>;

  const allPassed = hasTests && testResults.every((t) => t.passed);
  const results = (
    <div className="space-y-3">
      {error && <div className="text-destructive whitespace-pre-wrap">{error}</div>}
      {output && !error && (
        <div>
          <div className="text-muted-foreground text-xs mb-1">Output</div>
          <div className="text-foreground whitespace-pre-wrap">{output}</div>
        </div>
      )}
      {hasTests && (
        <div>
          <div className="text-muted-foreground text-xs mb-2">
            Tests: {testResults.filter((t) => t.passed).length}/{testResults.length} passed
          </div>
          <div className="space-y-1.5">
            {testResults.map((t, i) => (
              <div key={i} className="flex items-start gap-2" data-testid="test-result" data-passed={t.passed}>
                <span className={t.passed ? "text-emerald-500" : "text-destructive"}>{t.passed ? "[PASS]" : "[FAIL]"}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-foreground">{t.name}</span>
                  {!t.passed && (
                    <div className="mt-1 text-xs text-muted-foreground whitespace-pre-wrap">
                      <div>expected: {JSON.stringify(t.expected)}</div>
                      <div>{"     got: "}{JSON.stringify(t.actual)}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {allPassed && (
            <div className="mt-3 text-emerald-500 font-semibold" data-testid="all-passed">
              All tests passed!
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!generatedCode && !previewHtml) return <div className="font-mono text-sm p-4 overflow-auto">{results}</div>;

  const tabBtn = (id: Tab, label: string) => (
    <button
      onClick={() => setTab(id)}
      className={`px-3 py-1.5 text-xs transition-colors ${
        tab === id ? "text-foreground border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="font-mono text-sm flex flex-col h-full">
      <div className="flex border-b border-border sticky top-0 bg-muted z-10 shrink-0">
        {tabBtn("output", "Output")}
        {generatedCode && tabBtn("assembly", "Assembly")}
        {previewHtml && tabBtn("preview", "Preview")}
      </div>
      {tab === "preview" ? (
        <div className="flex-1 min-h-0">
          <iframe
            srcDoc={previewHtml}
            className="w-full h-full border-0 rounded bg-white"
            title="Preview"
            allow="accelerometer; autoplay"
          />
        </div>
      ) : (
        <div className="p-4 overflow-auto">
          {tab === "output" ? (
            results
          ) : (
            <div>
              <div className="text-muted-foreground text-xs mb-1">Generated ARM64 Assembly</div>
              <pre className="text-foreground whitespace-pre-wrap text-xs leading-relaxed">{generatedCode}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
