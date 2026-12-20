import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";
import { getPlan } from "@/lib/plans";
import { respond } from "@/lib/chat/engine";
import type { AccountSnapshot, ChatRequest } from "@/lib/chat/types";

function readAccount(input: unknown): AccountSnapshot | null {
  if (!input || typeof input !== "object") return null;
  const a = input as Partial<AccountSnapshot>;
  if (typeof a.name !== "string" || !getPlan(a.plan)) return null;
  return {
    name: a.name.slice(0, 80),
    plan: a.plan!,
    billing: a.billing === "monthly" ? "monthly" : "yearly",
    status: a.status === "active" || a.status === "canceled" ? a.status : "trialing",
    trialEndsAt: String(a.trialEndsAt ?? new Date().toISOString()),
    periodEndsAt: String(a.periodEndsAt ?? new Date().toISOString()),
    downloadsThisMonth: Number(a.downloadsThisMonth) || 0,
  };
}

export async function POST(request: Request) {
  let body: ChatRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.slice(0, 500) : undefined;
  const payload = typeof body.payload === "string" ? body.payload.slice(0, 100) : undefined;
  if (!text?.trim() && !payload) {
    return NextResponse.json({ error: "Send text or payload" }, { status: 400 });
  }

  const products = await getProducts();
  const response = await respond(
    { text, payload, context: body.context ?? { fallbackCount: 0 }, account: readAccount(body.account) },
    products,
  );
  return NextResponse.json(response);
}
