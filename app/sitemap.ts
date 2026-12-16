import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { SITE_ORIGIN, SITE_PATHS } from "@/lib/locales";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        ...SITE_PATHS.map(path => ({
            url: SITE_ORIGIN + (path === "/" ? "" : path),
            changeFrequency: (["/", "/es", "/guides", "/tools", "/es/guias", "/es/herramientas"].includes(path) ? "weekly" : "yearly") as "weekly" | "yearly",
        })),
        ...guides.filter(guide => guide.published).map(guide => ({
            url: SITE_ORIGIN + guide.href,
            lastModified: new Date(guide.lastModified),
            changeFrequency: "monthly" as const,
            priority: 0.8,
        })),
    ];
}
