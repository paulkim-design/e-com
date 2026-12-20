import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { topicLabels } from "@/lib/topics";
import { ProductImage } from "./product-image";

export const ProductCard = ({ product, priority }: { product: Product; priority?: boolean }) => (
  <Link
    href={`/products/${product.id}`}
    className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_-12px_oklch(0.3_0.05_160/0.25)] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
  >
    <div className="relative">
      <ProductImage
        src={product.image}
        alt=""
        priority={priority}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none"
      />
      <span className="absolute top-3 left-3 rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium backdrop-blur">
        {topicLabels[product.topic]}
      </span>
    </div>
    <div className="flex flex-1 flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium leading-snug text-balance">{product.name}</h3>
        <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
      </div>
      <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
        <span className="flex gap-1.5">
          {product.formats.map((f) => (
            <span key={f} className="rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">
              {f.split(" ")[0]}
            </span>
          ))}
        </span>
        <span className="text-xs text-muted-foreground">Updated {product.updated}</span>
      </div>
    </div>
  </Link>
);
