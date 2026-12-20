import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getPlan, TRIAL_DAYS, type Billing, type PlanId } from "@/lib/plans";

/*
 * Mock subscription backend for the demo. The account lives in localStorage,
 * so the whole member flow works without a payment provider.
 */

export type SubscriptionStatus = "trialing" | "active" | "canceled";

export interface DownloadRecord {
  productId: string;
  name: string;
  at: string; // ISO date
}

export interface Account {
  name: string;
  email: string;
  organisation?: string;
  plan: PlanId;
  billing: Billing;
  status: SubscriptionStatus;
  startedAt: string;
  trialEndsAt: string;
  // Next charge while active, or the day access ends once canceled.
  periodEndsAt: string;
  downloads: DownloadRecord[];
}

interface SubscribeInput {
  name: string;
  email: string;
  organisation?: string;
  plan: PlanId;
  billing: Billing;
}

interface AccountStore {
  account: Account | null;
  signedIn: boolean;
  subscribe: (input: SubscribeInput) => void;
  signIn: (email: string) => boolean;
  signInDemo: () => void;
  signOut: () => void;
  changePlan: (plan: PlanId, billing: Billing) => void;
  cancel: () => void;
  resume: () => void;
  logDownload: (productId: string, name: string) => void;
}

const DAY = 86_400_000;
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY).toISOString();

export const useAccountStore = create<AccountStore>()(
  persist(
    (set, get) => ({
      account: null,
      signedIn: false,

      subscribe: ({ name, email, organisation, plan, billing }) => {
        const now = new Date();
        const trialEndsAt = addDays(now, TRIAL_DAYS);
        set({
          signedIn: true,
          account: {
            name,
            email: email.toLowerCase(),
            organisation,
            plan,
            billing,
            status: "trialing",
            startedAt: now.toISOString(),
            trialEndsAt,
            periodEndsAt: trialEndsAt,
            downloads: [],
          },
        });
      },

      signIn: (email) => {
        const account = get().account;
        if (!account || account.email !== email.trim().toLowerCase()) return false;
        set({ signedIn: true });
        return true;
      },

      signInDemo: () => {
        const now = new Date();
        set({
          signedIn: true,
          account: {
            name: "Alex Morgan",
            email: "alex@studio.example",
            organisation: "Morgan Research",
            plan: "professional",
            billing: "yearly",
            status: "active",
            startedAt: addDays(now, -120),
            trialEndsAt: addDays(now, -106),
            periodEndsAt: addDays(now, 245),
            downloads: [
              { productId: "prod_S0CYLXd5yuIdYv", name: "Water Use in Fashion – Data Report", at: addDays(now, -2) },
              { productId: "prod_S0CbdSA2WyJfOT", name: "Fashion Carbon Footprint – Emissions Data", at: addDays(now, -9) },
            ],
          },
        });
      },

      signOut: () => set({ signedIn: false }),

      changePlan: (plan, billing) =>
        set((s) => (s.account ? { account: { ...s.account, plan, billing } } : s)),

      cancel: () => set((s) => (s.account ? { account: { ...s.account, status: "canceled" } } : s)),

      resume: () =>
        set((s) => {
          if (!s.account) return s;
          const inTrial = new Date(s.account.trialEndsAt).getTime() > Date.now();
          const ended = new Date(s.account.periodEndsAt).getTime() < Date.now();
          return {
            account: {
              ...s.account,
              status: inTrial ? "trialing" : "active",
              periodEndsAt: ended ? addDays(new Date(), s.account.billing === "yearly" ? 365 : 30) : s.account.periodEndsAt,
            },
          };
        }),

      logDownload: (productId, name) =>
        set((s) =>
          s.account
            ? {
                account: {
                  ...s.account,
                  downloads: [{ productId, name, at: new Date().toISOString() }, ...s.account.downloads].slice(0, 50),
                },
              }
            : s,
        ),
    }),
    { name: "account" },
  ),
);

// Derived helpers, shared by the library, dataset pages and the chatbot.

export function hasAccess(account: Account | null, signedIn: boolean) {
  if (!account || !signedIn) return false;
  return account.status !== "canceled" || new Date(account.periodEndsAt).getTime() > Date.now();
}

export function downloadsThisMonth(account: Account) {
  const now = new Date();
  return account.downloads.filter((d) => {
    const at = new Date(d.at);
    return at.getMonth() === now.getMonth() && at.getFullYear() === now.getFullYear();
  }).length;
}

export function downloadsLeft(account: Account) {
  const limit = getPlan(account.plan)?.downloadLimit;
  return limit == null ? null : Math.max(limit - downloadsThisMonth(account), 0);
}

export function daysUntil(iso: string) {
  return Math.max(Math.ceil((new Date(iso).getTime() - Date.now()) / DAY), 0);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}
