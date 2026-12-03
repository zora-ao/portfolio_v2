import type { MetadataRoute } from "next";

import { certificates } from "@/data/certificates";
import { profile } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: profile.url, changeFrequency: "monthly", priority: 1 },
    ...certificates.map((certificate) => ({
      url: `${profile.url}/certificates/${certificate.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
