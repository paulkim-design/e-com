"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail } from "lucide-react";
import type { BotPayload } from "@/lib/chat/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/store/chat-store";

const bubble = "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed";

export function Message({ message, showPayloads }: { message: ChatMessage; showPayloads: boolean }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className={cn(bubble, "rounded-br-md bg-primary text-primary-foreground")}>{message.text}</p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
      {showPayloads && message.meta && (
        <p className="font-mono text-[10.5px] text-muted-foreground">
          <span className="rounded bg-accent px-1.5 py-0.5 text-accent-foreground">{message.meta.intent}</span>{" "}
          confidence {message.meta.confidence.toFixed(2)}
          {Object.entries(message.meta.entities).map(([k, v]) => (
            <span key={k}> · {k}={v}</span>
          ))}
        </p>
      )}
      <Payload payload={message.payload} />
      {showPayloads && (
        <details className="group max-w-[85%]">
          <summary className="cursor-pointer list-none font-mono text-[10.5px] text-muted-foreground hover:text-foreground">
            <span className="group-open:hidden">▸</span>
            <span className="hidden group-open:inline">▾</span> payload: {message.payload.type}
          </summary>
          <pre className="mt-1 max-h-48 overflow-auto rounded-lg bg-muted p-2 font-mono text-[10.5px] leading-snug">
            {JSON.stringify(message.payload, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

function FactList({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="divide-y">
      {facts.map((f) => (
        <div key={f.label} className="flex justify-between gap-4 px-3.5 py-2">
          <dt className="text-muted-foreground">{f.label}</dt>
          <dd className="text-right font-medium">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Payload({ payload }: { payload: BotPayload }) {
  switch (payload.type) {
    case "text":
      return <p className={cn(bubble, "rounded-bl-md bg-muted")}>{payload.text}</p>;

    case "product_cards":
      return (
        <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:thin]">
          {payload.products.map((p) => (
            <li key={p.id} className="w-56 shrink-0 snap-start overflow-hidden rounded-xl border bg-card">
              <div className="relative aspect-[16/9] bg-muted">
                {p.image && (
                  <Image src={p.image} alt="" fill sizes="224px" className="object-cover object-[50%_62%]" />
                )}
              </div>
              <div className="space-y-2 p-3">
                <p className="text-[11px] text-muted-foreground">
                  {p.topic} · {p.formats.join(", ")}
                </p>
                <p className="line-clamp-2 text-sm font-medium leading-snug">{p.name}</p>
                <Link
                  href={`/products/${p.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View dataset <ArrowRight className="size-3" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      );

    case "product_facts":
      return (
        <div className="max-w-[85%] overflow-hidden rounded-xl border bg-card text-sm">
          <FactList facts={payload.facts} />
          <div className="flex items-center justify-between gap-2 border-t bg-muted/50 px-3.5 py-2.5">
            <span className="text-xs text-muted-foreground">Included in every plan</span>
            <Link
              href={`/products/${payload.product.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open <ArrowRight className="size-3" />
            </Link>
          </div>
        </div>
      );

    case "plan_cards":
      return (
        <ul className="max-w-[85%] space-y-2">
          {payload.plans.map((p) => (
            <li key={p.id}>
              <Link
                href={`/subscribe?plan=${p.id}&billing=${payload.billing}`}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-3 transition-colors hover:border-primary/50",
                  p.highlight && "border-primary",
                )}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {p.name}
                    {p.highlight && (
                      <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] text-accent-foreground">Popular</span>
                    )}
                  </span>
                  <span className="block text-xs text-muted-foreground">{p.tagline}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-semibold tabular-nums">
                    {formatPrice(p.pricePerMonth).replace(/[.,]00$/, "")}
                  </span>
                  <span className="block text-[10px] text-muted-foreground">/ month</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="px-1 text-[11px] text-muted-foreground">Billed yearly. Monthly billing costs a bit more.</li>
        </ul>
      );

    case "account_status": {
      const tone = {
        trialing: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
        active: "bg-accent text-accent-foreground",
        canceled: "bg-muted text-muted-foreground",
      }[payload.status] ?? "bg-muted";
      const label = { trialing: "Free trial", active: "Active", canceled: "Canceled" }[payload.status] ?? payload.status;
      return (
        <div className="max-w-[85%] overflow-hidden rounded-xl border bg-card text-sm">
          <div className="flex items-center justify-between border-b px-3.5 py-2.5">
            <span className="font-medium">{payload.plan}</span>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", tone)}>{label}</span>
          </div>
          <FactList facts={payload.facts.filter((f) => f.label !== "Plan")} />
        </div>
      );
    }

    case "handoff":
      return (
        <div className="max-w-[85%] rounded-xl border bg-card p-3.5 text-sm">
          <p className="font-medium">Contact our team</p>
          <p className="mt-1 text-muted-foreground">Replies {payload.responseTime}, Monday to Friday.</p>
          <a
            href={`mailto:${payload.email}`}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Mail className="size-3.5" /> {payload.email}
          </a>
        </div>
      );

    case "link":
      return (
        <Link
          href={payload.href}
          className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted"
        >
          {payload.label} <ArrowRight className="size-4" />
        </Link>
      );
  }
}

export function TypingIndicator() {
  return (
    <div className={cn(bubble, "inline-flex w-auto gap-1 rounded-bl-md bg-muted py-3.5")} aria-label="Assistant is typing">
      <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
      <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
      <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
    </div>
  );
}
