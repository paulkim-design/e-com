import type { Metadata } from "next";
import { Check, Minus, Plus } from "lucide-react";
import { comparison, faqs, plans, TRIAL_DAYS } from "@/lib/plans";
import { site } from "@/lib/site";
import { PricingTable } from "@/components/pricing-table";
import { AskAssistant } from "@/components/chat/ask-assistant";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 md:pt-16">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm font-medium text-primary">Pricing</p>
        <h1 className="mt-1 font-display text-5xl tracking-tight text-balance sm:text-6xl">
          Every dataset, one simple subscription
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Start with {TRIAL_DAYS} days free on any plan. Switch or cancel whenever you like.
        </p>
      </header>

      <PricingTable />

      <section id="compare" className="scroll-mt-24 pt-24">
        <h2 className="font-display text-4xl tracking-tight">Compare plans</h2>
        <div className="mt-8 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="p-4 text-left font-medium text-muted-foreground">
                  Feature
                </th>
                {plans.map((p) => (
                  <th key={p.id} scope="col" className="p-4 text-center font-medium">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {comparison.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="p-4 text-left font-normal">
                    {row.label}
                  </th>
                  {plans.map((p) => {
                    const v = row.values[p.id];
                    return (
                      <td key={p.id} className="p-4 text-center">
                        {v === true ? (
                          <Check className="mx-auto size-4 text-primary" aria-label="Included" />
                        ) : v === false ? (
                          <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="Not included" />
                        ) : (
                          v
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="faq" className="grid scroll-mt-24 gap-10 pt-24 md:grid-cols-[1fr_1.6fr]">
        <div className="space-y-4">
          <h2 className="font-display text-4xl tracking-tight">Questions, answered</h2>
          <p className="text-muted-foreground">Can&apos;t find what you&apos;re looking for?</p>
          <AskAssistant payload="PLANS" label="Help me choose a plan">
            Ask {site.assistantName}
          </AskAssistant>
        </div>
        <div className="divide-y rounded-2xl border bg-card">
          {faqs.map((f) => (
            <details key={f.q} className="group px-6 py-5" name="faq">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <Plus className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
