import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/*/admin", "/app", "/*/app", "/settings", "/*/settings", "/account", "/*/account"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
