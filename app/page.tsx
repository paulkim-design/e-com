import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileSpreadsheet,
  Layers,
  Mail,
  RefreshCw,
  Scale,
  Search,
  Download,
  UserPlus,
} from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { topicLabels, type Topic } from "@/lib/topics";
import { site } from "@/lib/site";
import { fromPrice, TRIAL_DAYS } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { PricingTable } from "@/components/pricing-table";
import { NewsletterForm } from "@/components/newsletter-form";
import { AskAssistant } from "@/components/chat/ask-assistant";

export const revalidate = 3600;

const topicBlurbs: Record<Topic, string> = {
  climate: "CO₂ per fabric, process step and brand.",
  water: "Water footprint, dyeing and chemical pollution.",
  labour: "Wages, hours and employment in garment hubs.",
  circularity: "Textile waste, recycling and resale markets.",
};

const values = [
  {
    icon: Layers,
    title: "Everything in one place",
    text: "Carbon, water, labour and waste data side by side, in one consistent format. No more digging through 40 PDFs.",
  },
  {
    icon: RefreshCw,
    title: "Always up to date",
    text: "Every dataset is reviewed twice a year. Your library updates automatically, and you hear about it first.",
  },
  {
    icon: BadgeCheck,
    title: "Sourced and documented",
    text: "Every figure links to its original source, with a methodology note you can cite in a thesis or audit.",
  },
  {
    icon: Scale,
    title: "Licensed for your work",
    text: "Use the data in coursework, client reports, articles or internal dashboards, depending on your plan.",
  },
];

const prompts = [
  { label: "Which plan is right for me?", payload: "PLANS" },
  { label: "Which dataset fits my thesis?", payload: "RECOMMEND" },
  { label: "Can I use the data commercially?", payload: "LICENSE" },
];

export default async function Home() {
  const products = await getProducts();
  const featured = products.find((p) => p.topic === "water" && p.image) ?? products[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="grid items-center gap-12 pt-12 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-20">
        <div className="space-y-7">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">New</span>
            Try every dataset free for {TRIAL_DAYS} days
            <ArrowRight className="size-3" />
          </Link>
          <h1 className="font-display text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            All the data behind <em className="text-primary">sustainable fashion.</em>
          </h1>
          <p className="max-w-md text-lg text-muted-foreground text-pretty">
            One subscription gives you every dataset on fashion&apos;s carbon, water, labour and waste footprint. Always
            current, fully sourced and ready for your thesis, report or pitch deck.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link href="/subscribe?plan=professional">
                Start free trial <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7 text-base">
              <Link href="/pricing">See plans</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">From {fromPrice} per month · No card needed for the trial · Cancel any time</p>
        </div>

        {featured && (
          <div className="relative">
            <ProductImage
              src={featured.image}
              alt={featured.name}
              priority
              sizes="(min-width: 768px) 480px, 100vw"
              className="aspect-[4/5] rounded-[2rem] shadow-[0_30px_80px_-30px_oklch(0.3_0.05_160/0.45)]"
            />
            <div className="absolute -bottom-6 -left-4 w-56 rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:-left-8">
              <p className="text-xs text-muted-foreground">Water to make one cotton T-shirt</p>
              <p className="mt-1 font-display text-4xl">≈ 2,700 L</p>
            </div>
            <div className="absolute top-6 -right-3 rounded-2xl border bg-card/95 px-4 py-3 shadow-xl backdrop-blur sm:-right-6">
              <p className="text-xs text-muted-foreground">Textiles recycled into new clothes</p>
              <p className="mt-0.5 font-display text-3xl">&lt; 1%</p>
            </div>
          </div>
        )}
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-4">
        {[
          [String(products.length), "datasets, and growing"],
          ["42", "countries covered"],
          ["2×", "updates per year"],
          [fromPrice, "per month, for students"],
        ].map(([value, label]) => (
          <div key={label} className="bg-card p-6">
            <p className="font-display text-4xl">{value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </section>

      {/* Value proposition */}
      <section className="pt-24">
        <SectionHeading eyebrow="Why subscribe" title="Stop hunting for numbers. Start using them." />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border bg-card p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 font-medium">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Topics */}
      <section className="pt-24">
        <SectionHeading eyebrow="The library" title="Four topics, one subscription" />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(topicLabels) as Topic[]).map((t) => {
            const count = products.filter((p) => p.topic === t).length;
            return (
              <li key={t}>
                <Link
                  href={`/products?topic=${t}`}
                  className="group flex h-full flex-col justify-between gap-8 rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40 hover:bg-accent/30"
                >
                  <span className="text-sm text-muted-foreground">
                    {count} {count === 1 ? "dataset" : "datasets"}
                  </span>
                  <span>
                    <span className="flex items-center justify-between font-display text-2xl">
                      {topicLabels[t]}
                      <ArrowRight className="size-5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{topicBlurbs[t]}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Featured */}
      <section className="pt-24">
        <div className="flex items-end justify-between gap-4">
          <SectionHeading eyebrow="Inside the library" title="Most downloaded" />
          <Link href="/products" className="hidden items-center gap-1 text-sm font-medium hover:underline sm:inline-flex">
            Browse all <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 3).map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section className="pt-24">
        <SectionHeading eyebrow="How it works" title="From question to chart in minutes" />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: UserPlus, title: "Start your free trial", text: `Pick a plan and get full access for ${TRIAL_DAYS} days. No card needed.` },
            { icon: Search, title: "Explore the library", text: "Filter by topic, preview coverage and sample figures, compare datasets." },
            { icon: Download, title: "Download and cite", text: "CSV and XLSX files with methodology notes and a ready-made citation." },
          ].map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-2xl border bg-card p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <span className="font-display text-3xl text-muted-foreground/50">0{i + 1}</span>
              </div>
              <h3 className="mt-6 font-medium">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section className="pt-24">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <p className="text-sm font-medium text-primary">Pricing</p>
          <h2 className="mt-1 font-display text-4xl tracking-tight sm:text-5xl">Simple plans, every dataset included</h2>
        </div>
        <PricingTable />
        <p className="mt-6 text-center">
          <Link href="/pricing#compare" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
            Compare all features <ArrowRight className="size-4" />
          </Link>
        </p>
      </section>

      {/* Newsletter */}
      <section id="newsletter" className="scroll-mt-24 pt-24">
        <div className="grid items-center gap-10 rounded-[2rem] border bg-card p-8 sm:p-12 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Mail className="size-5" />
            </span>
            <h2 className="font-display text-4xl leading-tight sm:text-5xl">{site.newsletterName}</h2>
            <p className="max-w-md text-muted-foreground">
              Not ready to subscribe? Get one chart, three numbers and the month&apos;s most important change in fashion&apos;s
              footprint. Free, once a month, in under five minutes.
            </p>
          </div>
          <div className="space-y-3">
            <NewsletterForm source="home" />
            <p className="px-5 text-xs text-muted-foreground">
              No spam, and we never share your email. Unsubscribe with one click.
            </p>
          </div>
        </div>
      </section>

      {/* Assistant CTA */}
      <section className="pt-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:px-12">
          <FileSpreadsheet className="absolute -right-6 -bottom-6 size-48 opacity-10" aria-hidden />
          <div className="relative max-w-xl space-y-4">
            <h2 className="font-display text-4xl leading-tight sm:text-5xl">Questions? {site.assistantName} has answers.</h2>
            <p className="opacity-80">
              Our assistant helps you choose a plan, find the right dataset and understand licensing. Try one of these:
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {prompts.map((p) => (
                <AskAssistant
                  key={p.payload}
                  payload={p.payload}
                  label={p.label}
                  className="rounded-full bg-primary-foreground/10 px-4 py-2 text-primary-foreground no-underline ring-1 ring-primary-foreground/20 hover:bg-primary-foreground/20 hover:no-underline"
                >
                  {p.label}
                </AskAssistant>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-primary">{eyebrow}</p>
      <h2 className="mt-1 max-w-2xl font-display text-4xl tracking-tight text-balance sm:text-5xl">{title}</h2>
    </div>
  );
}
