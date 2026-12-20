"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { plans, TRIAL_DAYS, getPlan, type Billing, type PlanId } from "@/lib/plans";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatDate, useAccountStore } from "@/store/account-store";
import { BillingToggle } from "@/components/pricing-table";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


interface Props {
  initialPlan: PlanId;
  initialBilling: Billing;
}

export function SubscribeForm({ initialPlan, initialBilling }: Props) {
  const router = useRouter();
  const subscribe = useAccountStore((s) => s.subscribe);
  const [planId, setPlanId] = useState<PlanId>(initialPlan);
  const [billing, setBilling] = useState<Billing>(initialBilling);
  const [form, setForm] = useState({ name: "", email: "", organisation: "", newsletter: true });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const plan = getPlan(planId)!;
  const perMonth = plan.price[billing];
  const trialEnd = formatDate(new Date(Date.now() + TRIAL_DAYS * 86_400_000).toISOString());

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name.";
    if (!EMAIL.test(form.email.trim())) e.email = "Please enter a valid email address.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    if (form.newsletter) {
      fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, source: "signup" }),
      }).catch(() => {});
    }
    await new Promise((r) => setTimeout(r, 900)); // Simulated account creation.
    subscribe({
      name: form.name.trim(),
      email: form.email.trim(),
      organisation: form.organisation.trim() || undefined,
      plan: planId,
      billing,
    });
    router.push("/library?welcome=1");
  };

  const field = (key: "name" | "email" | "organisation") => ({
    id: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
    className:
      "h-11 w-full rounded-xl border bg-card px-4 text-sm placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none aria-invalid:border-destructive",
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div className="space-y-10">
        <header>
          <p className="text-sm font-medium text-primary">Step 1 of 1</p>
          <h1 className="mt-1 font-display text-5xl tracking-tight">Start your free trial</h1>
          <p className="mt-3 text-muted-foreground">
            Full access for {TRIAL_DAYS} days. No card needed, cancel any time.
          </p>
        </header>

        <fieldset className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <legend className="font-medium">Choose a plan</legend>
            <BillingToggle billing={billing} onChange={setBilling} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {plans.map((p) => (
              <label
                key={p.id}
                className={cn(
                  "relative cursor-pointer rounded-2xl border bg-card p-4 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
                  planId === p.id ? "border-primary ring-1 ring-primary" : "hover:border-foreground/20",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={planId === p.id}
                  onChange={() => setPlanId(p.id)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between">
                  <span className="font-medium">{p.name}</span>
                  {planId === p.id && <Check className="size-4 text-primary" />}
                </span>
                <span className="mt-2 block font-display text-3xl tabular-nums">
                  {formatPrice(p.price[billing]).replace(/[.,]00$/, "")}
                  <span className="font-sans text-xs text-muted-foreground"> / month</span>
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">{p.tagline}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-medium">Your details</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-sm">
                Full name
              </label>
              <input {...field("name")} autoComplete="name" placeholder="Jamie Rivera" />
              {errors.name && <p id="name-error" className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm">
                {planId === "student" ? "University email" : "Work email"}
              </label>
              <input {...field("email")} type="email" autoComplete="email" placeholder="you@example.com" />
              {errors.email ? (
                <p id="email-error" className="text-xs text-destructive">{errors.email}</p>
              ) : (
                planId === "student" && (
                  <p className="text-xs text-muted-foreground">We use it to verify your student status.</p>
                )
              )}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="organisation" className="text-sm">
                {planId === "student" ? "University" : "Company or organisation"}{" "}
                <span className="text-muted-foreground">(optional)</span>
              </label>
              <input {...field("organisation")} autoComplete="organization" />
            </div>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.newsletter}
              onChange={(e) => setForm({ ...form, newsletter: e.target.checked })}
              className="mt-0.5 size-4 accent-[var(--color-primary)]"
            />
            <span>
              Also send me <strong className="font-medium">The Monthly Thread</strong>, our free newsletter. Unsubscribe any
              time.
            </span>
          </label>
        </fieldset>
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
        <h2 className="font-medium">Summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Plan</dt>
            <dd>
              {plan.name}, {billing}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">After trial</dt>
            <dd className="tabular-nums">
              {billing === "yearly" ? `${formatPrice(perMonth * 12)} / year` : `${formatPrice(perMonth)} / month`}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Trial ends</dt>
            <dd>{trialEnd}</dd>
          </div>
          <div className="flex justify-between border-t pt-3 text-base font-semibold">
            <dt>Due today</dt>
            <dd className="tabular-nums">{formatPrice(0)}</dd>
          </div>
        </dl>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-base font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
        >
          {submitting && <Loader2 className="size-4 animate-spin" />}
          {submitting ? "Setting up your library…" : "Start free trial"}
        </button>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0" />
          We&apos;ll remind you 3 days before your trial ends. Demo: no payment details are collected.
        </p>
        <p className="border-t pt-4 text-xs text-muted-foreground">
          Already a member?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </aside>
    </form>
  );
}
