// Shared contract between /api/chat and the chat widget.
// The bot answers with an ordered list of rich payloads, the same shape most
// conversational platforms (Dialogflow, Rasa, Messenger) use.

import type { Billing, PlanId } from "@/lib/plans";

export interface ProductSummary {
  id: string;
  name: string;
  image: string | null;
  topic: string;
  formats: string[];
  updated: string;
}

export interface PlanSummary {
  id: PlanId;
  name: string;
  tagline: string;
  pricePerMonth: number;
  highlight: boolean;
}

export interface QuickReply {
  label: string;
  payload: string;
}

export type BotPayload =
  | { type: "text"; text: string }
  | { type: "product_cards"; products: ProductSummary[] }
  | { type: "product_facts"; product: ProductSummary; facts: { label: string; value: string }[] }
  | { type: "plan_cards"; billing: Billing; plans: PlanSummary[] }
  | { type: "account_status"; plan: string; status: string; facts: { label: string; value: string }[] }
  | { type: "handoff"; email: string; responseTime: string }
  | { type: "link"; label: string; href: string };

export interface ChatContext {
  awaiting?: "email";
  lastProductId?: string;
  lastTopic?: string;
  fallbackCount: number;
}

// What the widget knows about the signed-in member, sent with every message.
export interface AccountSnapshot {
  name: string;
  plan: PlanId;
  billing: Billing;
  status: "trialing" | "active" | "canceled";
  trialEndsAt: string;
  periodEndsAt: string;
  downloadsThisMonth: number;
}

export interface ChatRequest {
  text?: string;
  payload?: string;
  context: ChatContext;
  account: AccountSnapshot | null;
}

export interface ChatResponse {
  intent: string;
  confidence: number;
  entities: Record<string, string>;
  messages: BotPayload[];
  quickReplies: QuickReply[];
  context: ChatContext;
}
