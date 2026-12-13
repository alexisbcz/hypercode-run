import type { Metadata } from "next";
import type { Course, Lesson } from "./types";

/** Canonical origin. The original deployment was served from hypercode.alexisbouchez.com. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://hypercode.alexisbouchez.com").replace(/\/$/, "");

export const SITE_TITLE = "Hypercode - Learn Programming Interactively";
export const SITE_DESCRIPTION =
  "Learn Go, Zig, C, ARM64, PostgreSQL, Gleam, R, and HolyC interactively in your browser. No account needed.";

const KEYWORDS = [
  "Go",
  "Golang",
  "Zig",
  "C",
  "ARM64",
  "assembly",
  "PostgreSQL",
  "SQL",
  "Gleam",
  "R",
  "HolyC",
  "TempleOS",
  "learn programming",
  "programming tutorial",
  "interactive coding",
  "Hypercode",
];

const OG_IMAGE = { url: "/nabla-hypercode.png", width: 1200, height: 630 };

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: KEYWORDS,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Hypercode",
    images: [{ ...OG_IMAGE, alt: "Hypercode" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

/** Introduction and What's Next pages share the course's social card. */
export function coursePageMetadata(course: Course, page: "introduction" | "whats-next"): Metadata {
  const title = `${page === "introduction" ? "Introduction" : "What's Next?"} - ${course.title} - Hypercode`;
  const description =
    page === "introduction"
      ? `Learn why ${course.title} is worth learning and what this interactive course covers.`
      : `You have completed the ${course.title} course. Here are next steps and resources.`;
  const social = `Learn ${course.title}`;
  return {
    title,
    description,
    openGraph: {
      title: social,
      description: course.description,
      url: `${SITE_URL}/${course.id}`,
      siteName: "Hypercode",
      images: [{ ...OG_IMAGE, alt: `Learn ${course.title} on Hypercode` }],
      type: "website",
    },
    twitter: { card: "summary_large_image", title: social, description: course.description, images: [OG_IMAGE.url] },
  };
}

export function lessonMetadata(course: Course, lesson: Lesson): Metadata {
  const index = course.lessons.indexOf(lesson) + 1;
  const title = `${lesson.title} - ${course.title} - Hypercode`;
  const description = `Lesson ${index} of ${course.lessons.length}: ${lesson.title}. Learn ${course.title} interactively - no account needed.`;
  const url = `${SITE_URL}/${course.id}/lessons/${lesson.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article" },
    twitter: { card: "summary", title, description },
  };
}
