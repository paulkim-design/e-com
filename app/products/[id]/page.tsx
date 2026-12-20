import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Check, ChevronLeft, Download, RefreshCw } from "lucide-react";
import { getProduct, getProducts } from "@/lib/catalog";
import { topicLabels } from "@/lib/topics";
import { site } from "@/lib/site";
import { DatasetAccess } from "@/components/dataset-access";
import { ProductImage } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { AskAssistant } from "@/components/chat/ask-assistant";

export const revalidate = 3600;

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const related = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);
  const specs = [
    ["Coverage", product.coverage],
    ["Regions", product.regions],
    ["Size", product.size],
    ["Formats", product.formats.join(", ")],
    ["Last updated", product.updated],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <Link href="/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> All datasets
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="md:sticky md:top-24 md:self-start">
          <ProductImage
            src={product.image}
            alt={product.name}
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-[4/3] rounded-[1.75rem] border md:aspect-square"
          />
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              {topicLabels[product.topic]}
            </span>
            <h1 className="font-display text-4xl leading-tight tracking-tight text-balance sm:text-5xl">{product.name}</h1>
            <p className="text-lg text-muted-foreground text-pretty">{product.description}</p>
          </div>

          <DatasetAccess
            formats={product.formats}
            dataset={{
              id: product.id,
              name: product.name,
              coverage: product.coverage,
              regions: product.regions,
              updated: product.updated,
              highlights: product.highlights,
              sample: product.sample,
            }}
          />

          <ul className="grid gap-3 text-sm sm:grid-cols-3">
            {[
              { icon: Download, label: "Instant access" },
              { icon: RefreshCw, label: "Updated twice a year" },
              { icon: BadgeCheck, label: "Every figure sourced" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-muted-foreground">
                <Icon className="size-4 text-primary" /> {label}
              </li>
            ))}
          </ul>

          {product.sample.length > 0 && (
            <section>
              <h2 className="text-sm font-medium">Sample figures</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                {product.sample.map((s) => (
                  <li key={s.label} className="rounded-xl bg-muted p-4">
                    <p className="font-display text-2xl">{s.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {product.highlights.length > 0 && (
            <section>
              <h2 className="text-sm font-medium">What&apos;s inside</h2>
              <ul className="mt-3 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-sm font-medium">Specifications</h2>
            <dl className="mt-3 divide-y rounded-2xl border bg-card text-sm">
              {specs.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 px-5 py-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <AskAssistant payload={`PRODUCT:${product.id}`} label="Tell me more about this dataset">
            Questions about this dataset? Ask {site.assistantName}
          </AskAssistant>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-24">
          <h2 className="font-display text-4xl tracking-tight">You might also need</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
