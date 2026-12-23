import type { MetadataRoute } from "next";

/** Live site: crawl the public pages only. Staging and previews: nothing at all. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/portal", "/partner", "/auth", "/status", "/api"] } };
}
