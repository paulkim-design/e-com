"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import type { DownloadableDataset } from "@/lib/download";
import { fromPrice, getPlan, TRIAL_DAYS } from "@/lib/plans";
import { useMounted } from "@/lib/use-mounted";
import { downloadsLeft, formatDate, hasAccess, useAccountStore } from "@/store/account-store";
import { DownloadButton } from "./download-button";

// The access box on a dataset page: download for members, a trial offer for everyone else.
export function DatasetAccess({ dataset, formats }: { dataset: DownloadableDataset; formats: string[] }) {
  const mounted = useMounted();
  const { account, signedIn, resume } = useAccountStore();

  if (!mounted) return <div className="h-[152px] rounded-2xl border bg-card" aria-busy="true" />;

  if (account && signedIn && !hasAccess(account, signedIn)) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-6">
        <p className="font-medium">Your subscription has ended</p>
        <p className="text-sm text-muted-foreground">Reactivate it to download this dataset and get the latest updates.</p>
        <button
          type="button"
          onClick={resume}
          className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Reactivate subscription
        </button>
      </div>
    );
  }

  if (account && hasAccess(account, signedIn)) {
    const plan = getPlan(account.plan);
    const left = downloadsLeft(account);
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium">Included in your {plan?.name} plan</p>
            <p className="text-sm text-muted-foreground">
              {formats.join(", ")} · {plan?.licence}
            </p>
          </div>
          <DownloadButton dataset={dataset} size="lg" />
        </div>
        <p className="border-t pt-3 text-xs text-muted-foreground">
          {left === null ? "Unlimited downloads" : `${left} downloads left this month`}
          {account.status === "canceled" && ` · Access ends ${formatDate(account.periodEndsAt)}`}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Lock className="size-4" />
        </span>
        <div>
          <p className="font-medium">Included in every plan</p>
          <p className="text-sm text-muted-foreground">
            Subscribe to download this and every other dataset. Plans start at {fromPrice} per month.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/subscribe?plan=professional"
          className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Start {TRIAL_DAYS}-day free trial
        </Link>
        <Link href="/pricing" className="inline-flex h-11 items-center rounded-full border px-6 text-sm font-medium hover:bg-muted">
          Compare plans
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">
        Already a member?{" "}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
