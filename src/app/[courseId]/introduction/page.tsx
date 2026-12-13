import type { Metadata } from "next";
import { coursePageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { CoursePage } from "@/components/course-page";
import { getCourse } from "@/lib/content";

type Params = { params: Promise<{ courseId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const course = getCourse((await params).courseId);
  return course ? coursePageMetadata(course, "introduction") : {};
}

export default async function Page({ params }: Params) {
  const course = getCourse((await params).courseId);
  if (!course) notFound();
  return <CoursePage course={course} page="introduction" />;
}
