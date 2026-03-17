import { CANCELLATION_GUIDES } from "@/data/cancellation-guides";

type SitemapEntry = {
  url: string;
  lastModified: string | Date;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never" | string;
  priority?: number;
};

export default function sitemap(): SitemapEntry[] {
  const guides: SitemapEntry[] = CANCELLATION_GUIDES.map((guide) => ({
    url: `https://leechdetector.com/guides/${guide.serviceId}`,
    lastModified: guide.lastVerified ?? new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: "https://leechdetector.com",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://leechdetector.com/guides",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://leechdetector.com/wall-of-shame",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://leechdetector.com/privacy",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...guides,
  ];
}
