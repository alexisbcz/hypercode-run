import { bundledLanguages, codeToHtml } from "shiki";

const ALIASES: Record<string, string> = { holyc: "c", arm64: "asm", x86: "asm", sh: "bash", shell: "bash" };

/** Server-side highlighted code block with light/dark themes switched via CSS. */
export async function CodeBlock({ code, language }: { code: string; language: string }) {
  const lang = ALIASES[language] ?? language;
  const supported = lang in bundledLanguages;
  try {
    const html = await codeToHtml(code, {
      lang: supported ? lang : "text",
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
    });
    return (
      <div
        className="shiki-block mb-4 overflow-x-auto text-sm leading-relaxed border-l-2 border-primary [&_pre]:p-4 [&_pre]:min-w-fit [&_code]:font-mono"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return (
      <pre className="bg-muted text-foreground p-4 mb-4 overflow-x-auto text-sm font-mono leading-relaxed border-l-2 border-primary min-w-fit">
        <code>{code}</code>
      </pre>
    );
  }
}
