"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { plans, TRIAL_DAYS, type Billing } from "@/lib/plans";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BillingToggle({ billing, onChange }: { billing: Billing; onChange: (b: Billing) => void }) {
  return (
    <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border bg-card p-1 text-sm">
      {(["monthly", "yearly"] as const).map((b) => (
        <button
          key={b}
          type="button"
          role="radio"
          aria-checked={billing === b}
          onClick={() => onChange(b)}
          className={cn(
            "rounded-full px-4 py-1.5 transition-colors",
            billing === b ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {b === "monthly" ? "Monthly" : "Yearly"}
          {b === "yearly" && (
            <span className={cn("ml-1.5 text-xs", billing === b ? "opacity-80" : "text-primary")}>save 20%</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function PricingTable() {
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <div className="space-y-8">
      <div className="flex justify-center">
        <BillingToggle billing={billing} onChange={setBilling} />
      </div>
      <ul className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const price = plan.price[billing];
          return (
            <li
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-[1.5rem] border bg-card p-7",
                plan.highlight && "border-primary shadow-[0_20px_60px_-30px_oklch(0.3_0.07_158/0.5)] lg:-my-3 lg:py-10",
              )}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-3xl">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-5xl tabular-nums">{formatPrice(price).replace(/[.,]00$/, "")}</span>
                <span className="text-sm text-muted-foreground">/ month{plan.seats > 1 ? `, ${plan.seats} seats` : ""}</span>
              </p>
              <p className="mt-1 h-5 text-xs text-muted-foreground">
                {billing === "yearly" ? `Billed ${formatPrice(price * 12).replace(/[.,]00$/, "")} per year` : "Billed monthly, cancel any time"}
              </p>
              <Link
                href={`/subscribe?plan=${plan.id}&billing=${billing}`}
                className={cn(
                  "mt-6 inline-flex h-11 items-center justify-center rounded-full text-sm font-medium transition-colors",
                  plan.highlight
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border hover:bg-muted",
                )}
              >
                Start {TRIAL_DAYS}-day free trial
              </Link>
              <ul className="mt-7 space-y-3 border-t pt-6 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {f}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-sm text-muted-foreground">
        Prices include VAT. NGOs get 40% off.{" "}
        <a href={`mailto:${site.supportEmail}`} className="font-medium text-foreground underline-offset-4 hover:underline">
          Need more seats or custom data?
        </a>
      </p>
    </div>
  );
}
