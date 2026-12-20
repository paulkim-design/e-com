"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { topicLabels, type Topic } from "@/lib/topics";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

interface Props {
  products: Product[];
  initialTopic?: string;
}

export const ProductGrid = ({ products, initialTopic }: Props) => {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | "all">(
    initialTopic && initialTopic in topicLabels ? (initialTopic as Topic) : "all",
  );

  const topics = useMemo(
    () => (Object.keys(topicLabels) as Topic[]).filter((t) => products.some((p) => p.topic === t)),
    [products],
  );

  const filtered = products.filter((p) => {
    const term = query.trim().toLowerCase();
    const matchesText =
      !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
    return matchesText && (topic === "all" || p.topic === topic);
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {(["all", ...topics] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={cn(
                "rounded-full border px-4 py-2 text-sm transition-colors",
                topic === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t === "all" ? "All" : topicLabels[t]}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search datasets</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search datasets"
            className="h-11 w-full rounded-full border bg-card pr-4 pl-10 text-sm placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
          />
        </label>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "dataset" : "datasets"}
      </p>

      {filtered.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, i) => (
            <li key={product.id}>
              <ProductCard product={product} priority={i < 3} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
          No datasets match “{query}”. Try another word, or ask the assistant in the corner.
        </div>
      )}
    </div>
  );
};
