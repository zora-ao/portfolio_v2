import type { MetadataRoute } from "next";

import { certificates } from "@/data/certificates";
import { AI_PAGE_PATH } from "@/data/ai-assistants";
import { profile } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: profile.url, changeFrequency: "monthly", priority: 1 },
    { url: `${profile.url}${AI_PAGE_PATH}`, changeFrequency: "monthly", priority: 0.8 },
    ...certificates.map((certificate) => ({
      url: `${profile.url}/certificates/${certificate.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
