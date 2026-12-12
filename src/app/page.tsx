import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCatalog, getCourse } from "@/lib/content";

export default function Home() {
  const sections = getCatalog();
  return (
    <div className="min-h-screen">
      <header className="bg-background sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-6 flex items-center justify-between">
          <Image src="/logo.png" alt="Hypercode" width={200} height={44} priority />
          <ThemeToggle />
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 pt-20 pb-32">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground font-display mb-3">
          Learn by doing.
        </h1>
        <p className="text-muted-foreground text-lg mb-16 max-w-lg">
          Interactive courses that run in your browser.
          <br />
          Write code, get instant feedback.
        </p>
        {sections.map((section) => (
          <section key={section.title} className="mb-14">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{section.title}</h2>
              <div className="flex-1 h-px bg-border" />
            </div>
            {section.description && (
              <p className="text-sm text-muted-foreground mb-5 max-w-xl">{section.description}</p>
            )}
            <div className="flex flex-col -space-y-px">
              {section.courses.map((id, i) => {
                const course = getCourse(id);
                if (!course) return null;
                return (
                  <Link
                    key={id}
                    href={`/${id}`}
                    className="group flex items-center gap-4 border border-border px-5 py-4 transition-colors hover:bg-accent/50"
                  >
                    {section.ordered && (
                      <div className="shrink-0 w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground font-mono">
                        {i + 1}
                      </div>
                    )}
                    <div className="shrink-0 [&_svg]:w-8 [&_svg]:h-8" dangerouslySetInnerHTML={{ __html: course.icon }} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-foreground font-display mb-0.5">{course.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-1">{course.description}</p>
                    </div>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="shrink-0 text-muted-foreground/40 transition-all group-hover:text-foreground group-hover:translate-x-0.5"
                    >
                      <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </main>
      <footer className="border-t border-border">
        <div className="max-w-3xl mx-auto px-6 py-8 text-sm text-muted-foreground flex items-center justify-between">
          <span>Hypercode · MIT licensed</span>
          <a href="https://github.com/alexisbcz/hypercode-run" className="hover:text-foreground">
            Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
