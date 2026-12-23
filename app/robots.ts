import type { MetadataRoute } from "next";
import { indexable } from "@/lib/indexing";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: site.url + "sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } };
}
