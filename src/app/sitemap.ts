import type { MetadataRoute } from "next";
import { getCourse, getCourseIds } from "@/lib/content";
import { SITE_URL as BASE } from "@/lib/metadata";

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

export const dynamic = "force-static";
