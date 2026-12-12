import type { MetadataRoute } from "next";
import { getCourse, getCourseIds } from "@/lib/content";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hypercode.run";

export default function sitemap(): MetadataRoute.Sitemap {
  const urls: MetadataRoute.Sitemap = [{ url: BASE, changeFrequency: "monthly", priority: 1 }];
  for (const id of getCourseIds()) {
    const course = getCourse(id)!;
    urls.push({ url: `${BASE}/${id}/introduction`, changeFrequency: "monthly", priority: 0.8 });
    for (const l of course.lessons) urls.push({ url: `${BASE}/${id}/lessons/${l.id}`, changeFrequency: "monthly", priority: 0.6 });
    urls.push({ url: `${BASE}/${id}/whats-next`, changeFrequency: "monthly", priority: 0.4 });
  }
  return urls;
}
