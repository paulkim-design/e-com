"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, Lock, LogOut, PartyPopper, Search, X } from "lucide-react";
import type { DownloadableDataset } from "@/lib/download";
import { getPlan, plans, type PlanId } from "@/lib/plans";
import { formatPrice } from "@/lib/format";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import {
  daysUntil,
  downloadsThisMonth,
  formatDate,
  hasAccess,
  useAccountStore,
  type Account,
} from "@/store/account-store";
import { DownloadButton } from "@/components/download-button";
import { ProductImage } from "@/components/product-image";

export interface LibraryDataset extends DownloadableDataset {
  image: string | null;
  topic: string;
  formats: string[];
}

export function Library({ datasets, welcome }: { datasets: LibraryDataset[]; welcome: boolean }) {
  const mounted = useMounted();
  const { account, signedIn } = useAccountStore();
  const [showWelcome, setShowWelcome] = useState(welcome);
  const [query, setQuery] = useState("");

  if (!mounted) return <div className="mx-auto min-h-[60vh] max-w-6xl px-4 pt-12 sm:px-6" aria-busy="true" />;

  if (!account || !signedIn) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 pt-24 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Lock className="size-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl">Your library is for members</h1>
        <p className="mt-2 text-muted-foreground">Sign in, or start a free trial to unlock every dataset.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/login" className="inline-flex h-11 items-center rounded-full border px-6 text-sm font-medium hover:bg-muted">
            Sign in
          </Link>
          <Link
            href="/subscribe?plan=professional"
            className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Start free trial
          </Link>
        </div>
      </div>
    );
  }

  const plan = getPlan(account.plan)!;
  const access = hasAccess(account, signedIn);
  const used = downloadsThisMonth(account);
  const term = query.trim().toLowerCase();
  const visible = datasets.filter((d) => !term || d.name.toLowerCase().includes(term) || d.topic.toLowerCase().includes(term));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      {showWelcome && account.status === "trialing" && (
        <div role="status" className="mb-8 flex items-start gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
          <PartyPopper className="mt-0.5 size-5 shrink-0" />
          <p className="flex-1 text-sm">
            <strong className="font-medium">Your {plan.name} trial has started.</strong> Every dataset below is yours to
            download until {formatDate(account.trialEndsAt)}.
          </p>
          <button type="button" onClick={() => setShowWelcome(false)} aria-label="Dismiss" className="rounded-full p-1 hover:bg-black/5">
            <X className="size-4" />
          </button>
        </div>
      )}

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">My library</p>
          <h1 className="mt-1 font-display text-5xl tracking-tight">Hi, {account.name.split(" ")[0]}</h1>
        </div>
        <StatusBadge account={account} />
      </header>

      <section className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
        <Stat value={String(datasets.length)} label="datasets in your plan" />
        <Stat
          value={plan.downloadLimit ? `${used} / ${plan.downloadLimit}` : String(used)}
          label={plan.downloadLimit ? "downloads this month" : "downloads this month, unlimited"}
        />
        {account.status === "trialing" ? (
          <Stat value={`${daysUntil(account.trialEndsAt)} days`} label={`left in your trial, ends ${formatDate(account.trialEndsAt)}`} />
        ) : account.status === "active" ? (
          <Stat value={formatDate(account.periodEndsAt)} label="next payment" />
        ) : (
          <Stat value={formatDate(account.periodEndsAt)} label={access ? "access ends" : "access ended"} />
        )}
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="datasets-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="datasets-title" className="font-display text-3xl">Datasets</h2>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search your library</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="h-10 w-full rounded-full border bg-card pr-4 pl-10 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
              />
            </label>
          </div>
          <ul className="mt-5 divide-y rounded-2xl border bg-card">
            {visible.map((d) => (
              <li key={d.id} className="flex items-center gap-4 p-4">
                <ProductImage src={d.image} alt="" sizes="64px" className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${d.id}`} className="line-clamp-1 font-medium hover:underline">
                    {d.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {d.topic} · {d.formats.join(", ")} · Updated {d.updated}
                  </p>
                </div>
                {access ? (
                  <DownloadButton dataset={d} />
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Lock className="size-3.5" /> Locked
                  </span>
                )}
              </li>
            ))}
            {visible.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">No datasets match “{query}”.</li>}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Downloads are demo extracts in CSV. Licence: {plan.licence}.
          </p>
        </section>

        <div className="space-y-6">
          <PlanCard account={account} />
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="font-medium">Recent downloads</h2>
            {account.downloads.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Nothing yet. Your downloads will show up here.</p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {account.downloads.slice(0, 5).map((d) => (
                  <li key={d.at} className="flex justify-between gap-3">
                    <span className="line-clamp-1">{d.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDate(d.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-card p-6">
      <p className="font-display text-3xl tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function StatusBadge({ account }: { account: Account }) {
  const plan = getPlan(account.plan)!;
  const status = {
    trialing: { label: "Free trial", className: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200" },
    active: { label: "Active", className: "bg-accent text-accent-foreground" },
    canceled: { label: "Canceled", className: "bg-muted text-muted-foreground" },
  }[account.status];
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="rounded-full border bg-card px-3 py-1 font-medium">{plan.name}</span>
      <span className={cn("rounded-full px-3 py-1 font-medium", status.className)}>{status.label}</span>
    </div>
  );
}

function PlanCard({ account }: { account: Account }) {
  const router = useRouter();
  const { changePlan, cancel, resume, signOut } = useAccountStore();
  const confirmRef = useRef<HTMLDialogElement>(null);
  const plan = getPlan(account.plan)!;
  const price = plan.price[account.billing];

  const switchTo = (id: PlanId) => changePlan(id, account.billing);

  return (
    <section className="space-y-5 rounded-2xl border bg-card p-6">
      <div>
        <h2 className="font-medium">Plan and billing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {plan.name} ·{" "}
          {account.billing === "yearly" ? `${formatPrice(price * 12)} per year` : `${formatPrice(price)} per month`}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Change plan</p>
        <div className="grid grid-cols-3 gap-2">
          {plans.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchTo(p.id)}
              aria-pressed={p.id === account.plan}
              className={cn(
                "rounded-xl border px-2 py-2 text-xs font-medium transition-colors",
                p.id === account.plan ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {account.billing === "monthly" && account.status !== "canceled" && (
        <button
          type="button"
          onClick={() => changePlan(account.plan, "yearly")}
          className="flex w-full items-center justify-between rounded-xl bg-accent px-4 py-3 text-left text-sm text-accent-foreground"
        >
          Switch to yearly and save 20% <ArrowRight className="size-4" />
        </button>
      )}

      <div className="flex flex-wrap gap-2 border-t pt-5">
        {account.status === "canceled" ? (
          <button
            type="button"
            onClick={resume}
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Reactivate
          </button>
        ) : (
          <button
            type="button"
            onClick={() => confirmRef.current?.showModal()}
            className="inline-flex h-9 items-center rounded-full border px-4 text-sm hover:bg-muted"
          >
            Cancel subscription
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </div>

      <dialog
        ref={confirmRef}
        aria-labelledby="cancel-title"
        onClose={() => {
          if (confirmRef.current?.returnValue === "confirm") cancel();
          if (confirmRef.current) confirmRef.current.returnValue = "";
        }}
        className="m-auto w-[min(420px,calc(100vw-2rem))] rounded-2xl border bg-card p-6 text-card-foreground backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        <h1 id="cancel-title" className="font-display text-3xl">
          Cancel your subscription?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {account.status === "trialing"
            ? `Your trial stays active until ${formatDate(account.trialEndsAt)}, and you won't be charged.`
            : `You keep access until ${formatDate(account.periodEndsAt)}. Files you already downloaded stay yours.`}
        </p>
        <form method="dialog" className="mt-6 flex justify-end gap-2">
          <button value="confirm" className="inline-flex h-10 items-center rounded-full border px-4 text-sm hover:bg-muted">
            Yes, cancel
          </button>
          <button
            value="keep"
            autoFocus
            className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Keep my plan
          </button>
        </form>
      </dialog>
    </section>
  );
}
