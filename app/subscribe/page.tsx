import type { Metadata } from "next";
import { getPlan, type Billing } from "@/lib/plans";
import { SubscribeForm } from "./subscribe-form";

export const metadata: Metadata = { title: "Start your free trial" };

export default async function SubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; billing?: string }>;
}) {
  const { plan, billing } = await searchParams;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 md:pt-16">
      <SubscribeForm
        initialPlan={getPlan(plan)?.id ?? "professional"}
        initialBilling={(billing === "monthly" ? "monthly" : "yearly") as Billing}
      />
    </div>
  );
}
