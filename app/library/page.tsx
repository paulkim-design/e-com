import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { topicLabels } from "@/lib/topics";
import { Library } from "./library";

export const metadata: Metadata = { title: "My library" };

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const [products, { welcome }] = await Promise.all([getProducts(), searchParams]);
  const datasets = products.map((p) => ({
    id: p.id,
    name: p.name,
    image: p.image,
    topic: topicLabels[p.topic],
    formats: p.formats,
    coverage: p.coverage,
    regions: p.regions,
    updated: p.updated,
    highlights: p.highlights,
    sample: p.sample,
  }));
  return <Library datasets={datasets} welcome={welcome === "1"} />;
}
