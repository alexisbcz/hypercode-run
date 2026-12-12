import { notFound } from "next/navigation";
import { getCourse, getCourseIds } from "@/lib/content";

const THEMED = new Set(["go", "zig", "postgresql"]);

export function generateStaticParams() {
  return getCourseIds().map((courseId) => ({ courseId }));
}

export const dynamicParams = false;

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  if (!getCourse(courseId)) notFound();
  return THEMED.has(courseId) ? <div className={`theme-${courseId} contents`}>{children}</div> : children;
}
