import type { MetadataRoute } from "next";
import { productHref } from "@/lib/product-url";
import { getShopData } from "@/lib/shop-data";
import { getSiteUrl } from "@/lib/site-url";
import { getPublishedSlugs } from "@/data/institutional";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  entries.push({ url: `${siteUrl}/boutique`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 });

  const published = getPublishedSlugs();
  for (const slug of published) {
    entries.push({
      url: `${siteUrl}/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  const { products } = await getShopData();
  for (const product of products) {
    if (product.kind === "real") entries.push({ url: `${siteUrl}${productHref(product)}`, changeFrequency: "weekly", priority: 0.8 });
  }

  return entries;
}
