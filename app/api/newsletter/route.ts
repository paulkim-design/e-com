import { NextResponse } from "next/server";
import { EMAIL, subscribeToNewsletter } from "@/lib/newsletter";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const source = typeof body?.source === "string" ? body.source.slice(0, 40) : "site";

  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  await subscribeToNewsletter(email, source);
  return NextResponse.json({ ok: true });
}
