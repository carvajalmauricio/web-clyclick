import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: [
      "https://clyclick.online/sitemap.xml",
      "https://clyclick.online/mishkitap/sitemap.xml",
    ],
  };
}
