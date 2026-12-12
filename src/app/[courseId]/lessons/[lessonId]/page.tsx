import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonContent } from "@/components/lesson-content";
import { LessonShell } from "@/components/lesson-shell";
import { getCourse, getCourseIds, summarize } from "@/lib/content";

type Params = { params: Promise<{ courseId: string; lessonId: string }> };

export function generateStaticParams() {
  return getCourseIds().flatMap((courseId) =>
    getCourse(courseId)!.lessons.map((l) => ({ courseId, lessonId: l.id })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { courseId, lessonId } = await params;
  const course = getCourse(courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  return course && lesson ? { title: `${lesson.title} - ${course.title} - Hypercode`, description: course.description } : {};
}

export default async function LessonPage({ params }: Params) {
  const { courseId, lessonId } = await params;
  const course = getCourse(courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  if (!course || !lesson) notFound();
  return (
    <LessonShell
      courseId={course.id}
      language={course.language}
      runtimeLabel={course.runtimeLabel}
      pdfPath={course.pdfPath}
      lesson={lesson}
      lessons={summarize(course)}
      chapters={course.chapters}
    >
      <LessonContent content={lesson.content} />
    </LessonShell>
  );
}
