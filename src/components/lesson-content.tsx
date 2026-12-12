import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { repairMath } from "@/lib/math";
import { CodeBlock } from "./code-block";


export function LessonContent({ content }: { content: string }) {
  return (
    <div className="lesson-prose">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: "ignore" }]]}
        components={{
          h2: ({ children }) => (
            <h2 className="text-xl font-bold text-foreground mt-8 mb-4 first:mt-0 tracking-tight">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-semibold text-foreground mt-6 mb-3 tracking-tight">{children}</h3>
          ),
          p: ({ children }) => <p className="text-[15px] leading-relaxed text-foreground/85 mb-4">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc list-outside pl-5 mb-4 space-y-1.5 text-[15px] leading-relaxed text-foreground/85">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside pl-5 mb-4 space-y-1.5 text-[15px] leading-relaxed text-foreground/85">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
          pre: ({ node }) => {
            const codeEl = node?.children?.[0];
            if (!codeEl || codeEl.type !== "element") return null;
            const cls = (codeEl.properties?.className as string[] | undefined)?.find((c) => c.startsWith("language-"));
            const text = codeEl.children.map((c) => (c.type === "text" ? c.value : "")).join("");
            return <CodeBlock code={text.replace(/\n$/, "")} language={cls ? cls.slice(9) : "text"} />;
          },
          code: ({ className, children }) =>
            className?.includes("language-") ? (
              <code className={className}>{children}</code>
            ) : (
              <code className="bg-muted px-1.5 py-0.5 rounded text-[13px] font-mono text-foreground">{children}</code>
            ),
          table: ({ children }) => (
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm border-collapse">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="text-left p-2 border-b border-border font-semibold text-foreground">{children}</th>
          ),
          td: ({ children }) => <td className="p-2 border-b border-border text-foreground/85">{children}</td>,
          hr: () => <hr className="my-6 border-border" />,
          a: ({ children, href }) => (
            <a
              href={href}
              className="text-primary underline underline-offset-2 hover:text-primary/80"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-primary/50 pl-4 my-4 text-foreground/75 italic">{children}</blockquote>
          ),
        }}
      >
        {repairMath(content)}
      </Markdown>
    </div>
  );
}
