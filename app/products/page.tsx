import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-grid";

export const metadata: Metadata = { title: "Datasets" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const [products, { topic }] = await Promise.all([getProducts(), searchParams]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 md:pt-16">
      <header className="mb-10 max-w-2xl">
        <p className="text-sm font-medium text-primary">All datasets</p>
        <h1 className="mt-1 font-display text-5xl tracking-tight sm:text-6xl">Data for better fashion decisions</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every dataset is sourced, cleaned and documented, so you can spend your time on the analysis.
        </p>
      </header>
      <ProductGrid key={topic ?? "all"} products={products} initialTopic={topic} />
    </div>
  );
}
